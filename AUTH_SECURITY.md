# Seguridad y Mejores Prácticas de Autenticación - Trígamo Zootécnico Universal

## Introducción

La seguridad de la autenticación es fundamental para proteger los datos de los usuarios y la integridad de la aplicación Trígamo Zootécnico Universal. Este documento describe las mejores prácticas, patrones de seguridad y medidas preventivas contra ataques comunes.

---

## Tabla de Contenidos

1. [Principios de Seguridad](#principios-de-seguridad)
2. [Protección de Contraseñas](#protección-de-contraseñas)
3. [Gestión de Tokens](#gestión-de-tokens)
4. [Prevención de Ataques](#prevención-de-ataques)
5. [Auditoría y Logging](#auditoría-y-logging)
6. [Cumplimiento Normativo](#cumplimiento-normativo)
7. [Checklist de Seguridad](#checklist-de-seguridad)

---

## Principios de Seguridad

### 1. Defensa en Profundidad

La seguridad se implementa en múltiples capas:

```
┌─────────────────────────────────────────────────────────┐
│ Capa 1: HTTPS/TLS - Encriptación en tránsito            │
├─────────────────────────────────────────────────────────┤
│ Capa 2: Validación - Verificar entrada de usuario       │
├─────────────────────────────────────────────────────────┤
│ Capa 3: Autenticación - Verificar identidad             │
├─────────────────────────────────────────────────────────┤
│ Capa 4: Autorización - Verificar permisos               │
├─────────────────────────────────────────────────────────┤
│ Capa 5: Encriptación - Proteger datos en reposo         │
├─────────────────────────────────────────────────────────┤
│ Capa 6: Auditoría - Registrar eventos                   │
└─────────────────────────────────────────────────────────┘
```

### 2. Principio del Menor Privilegio

Los usuarios solo tienen acceso a lo que necesitan:

```typescript
// ❌ Incorrecto: Exponer toda la información
profile.get: publicProcedure.query(async ({ input }) => {
  return db.getUserProfile(input.userId);
});

// ✅ Correcto: Solo el usuario puede ver su perfil
profile.get: protectedProcedure.query(async ({ ctx }) => {
  return db.getUserProfile(ctx.user.id);
});
```

### 3. Fallar Seguro

Los errores no deben revelar información sensible:

```typescript
// ❌ Incorrecto: Revela información
if (!user) {
  throw new Error("User with email 'test@example.com' not found");
}

// ✅ Correcto: Mensaje genérico
if (!user) {
  throw new Error("Email o contraseña inválidos");
}
```

---

## Protección de Contraseñas

### Requisitos de Contraseña

Las contraseñas deben cumplir con estándares NIST:

```typescript
const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  maxLength: 128,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  preventCommon: true,
  preventSimilarToUsername: true,
};

export const passwordSchema = z.string()
  .min(8, "Mínimo 8 caracteres")
  .max(128, "Máximo 128 caracteres")
  .regex(/[A-Z]/, "Debe contener mayúscula")
  .regex(/[a-z]/, "Debe contener minúscula")
  .regex(/[0-9]/, "Debe contener número")
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, "Debe contener carácter especial")
  .refine((pwd) => !COMMON_PASSWORDS.includes(pwd), "Contraseña muy común");
```

### Hashing de Contraseñas

**NUNCA** almacenes contraseñas en texto plano. Usa Manus OAuth que maneja el hashing:

```typescript
// ❌ NUNCA hagas esto
db.insert(users).values({
  email: "user@example.com",
  password: "MyPassword123!", // ¡INCORRECTO!
});

// ✅ Correcto: Usar Manus OAuth
// Manus OAuth maneja el hashing y almacenamiento seguro
const result = await manusOAuth.createUser({
  email: "user@example.com",
  password: "MyPassword123!", // Se hashea automáticamente
});
```

### Cambio de Contraseña

```typescript
profile.changePassword: protectedProcedure
  .input(changePasswordSchema)
  .mutation(async ({ ctx, input }) => {
    // 1. Validar contraseña actual
    const isValid = await manusOAuth.validatePassword(
      ctx.user.email,
      input.currentPassword
    );
    
    if (!isValid) {
      // No revelar que la contraseña es incorrecta
      throw new Error("No autorizado");
    }
    
    // 2. Actualizar contraseña
    await manusOAuth.updatePassword(
      ctx.user.email,
      input.newPassword
    );
    
    // 3. Revocar todas las sesiones excepto la actual
    await revokeAllSessionsExcept(ctx.user.id, ctx.sessionId);
    
    // 4. Registrar en auditoría
    await logSecurityEvent("PASSWORD_CHANGED", ctx.user.id);
    
    return { success: true };
  }),
```

---

## Gestión de Tokens

### Ciclo de Vida de Token

```
┌──────────────────────────────────────────────────────┐
│ Token Emitido                                        │
│ - Tiempo de vida: 24 horas                          │
│ - Almacenado en SecureStore (móvil) o Cookie (web) │
└─────────────┬──────────────────────────────────────┘
              │
              ▼
┌──────────────────────────────────────────────────────┐
│ Token Activo                                         │
│ - Usuario puede hacer solicitudes                   │
│ - Verificar en cada request                         │
└─────────────┬──────────────────────────────────────┘
              │
      ┌───────┴────────┐
      │                │
      ▼                ▼
┌──────────────┐  ┌──────────────┐
│ Renovado     │  │ Expirado     │
│ (12 horas)   │  │ (24 horas)   │
└──────────────┘  └──────────────┘
      │                │
      └────────┬───────┘
               │
               ▼
        ┌──────────────┐
        │ Terminado    │
        │ Requiere     │
        │ nuevo login  │
        └──────────────┘
```

### Validación de Token

```typescript
// Middleware para validar token
export async function validateToken(token: string): Promise<User | null> {
  try {
    // 1. Verificar que el token no está expirado
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 2. Verificar que el usuario existe
    const user = await db.getUserById(decoded.userId);
    if (!user) return null;
    
    // 3. Verificar que el usuario no está bloqueado
    if (user.isBlocked) return null;
    
    // 4. Verificar que el token no está revocado
    const isRevoked = await db.isTokenRevoked(token);
    if (isRevoked) return null;
    
    // 5. Actualizar última actividad
    await db.updateLastActivity(user.id);
    
    return user;
  } catch (err) {
    return null;
  }
}
```

### Revocación de Token

```typescript
// Revocar token en logout
export async function revokeToken(token: string) {
  const decoded = jwt.decode(token);
  await db.insert(revokedTokens).values({
    token: hashToken(token),
    userId: decoded.userId,
    revokedAt: new Date(),
    expiresAt: new Date(decoded.exp * 1000),
  });
}

// Revocar todas las sesiones de un usuario
export async function revokeAllSessions(userId: number) {
  await db.update(userSessions)
    .set({ isActive: false })
    .where(eq(userSessions.userId, userId));
}
```

---

## Prevención de Ataques

### 1. Ataques de Fuerza Bruta

**Problema**: Atacante intenta múltiples contraseñas.

**Solución**: Rate limiting y bloqueo temporal.

```typescript
const loginAttempts = new Map<string, { count: number; timestamp: number }>();

export function checkRateLimit(email: string): boolean {
  const attempt = loginAttempts.get(email);
  const now = Date.now();
  
  // Limpiar intentos antiguos (15 minutos)
  if (attempt && now - attempt.timestamp > 15 * 60 * 1000) {
    loginAttempts.delete(email);
    return true;
  }
  
  // Bloquear después de 5 intentos
  if (attempt && attempt.count >= 5) {
    return false;
  }
  
  return true;
}

export function recordFailedAttempt(email: string) {
  const attempt = loginAttempts.get(email) || { count: 0, timestamp: Date.now() };
  attempt.count++;
  loginAttempts.set(email, attempt);
}

// En endpoint de login
auth.login: publicProcedure
  .input(loginSchema)
  .mutation(async ({ input }) => {
    if (!checkRateLimit(input.email)) {
      throw new Error("Demasiados intentos. Intenta más tarde.");
    }
    
    const user = await validateCredentials(input.email, input.password);
    
    if (!user) {
      recordFailedAttempt(input.email);
      throw new Error("Email o contraseña inválidos");
    }
    
    // Limpiar intentos fallidos
    loginAttempts.delete(input.email);
    
    return { success: true };
  }),
```

### 2. Cross-Site Request Forgery (CSRF)

**Problema**: Atacante engaña al usuario para hacer solicitudes no autorizadas.

**Solución**: CSRF tokens y validación de origen.

```typescript
// Generar CSRF token
export function generateCSRFToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

// Middleware para validar CSRF
export async function validateCSRF(req: Request, token: string): Promise<boolean> {
  const sessionToken = req.cookies.get("csrf_token");
  
  if (!sessionToken) {
    return false;
  }
  
  // Usar timing-safe comparison
  return crypto.timingSafeEqual(
    Buffer.from(sessionToken),
    Buffer.from(token)
  );
}

// En mutaciones
profile.update: protectedProcedure
  .input(z.object({
    csrfToken: z.string(),
    data: profileSchema.partial(),
  }))
  .mutation(async ({ ctx, input }) => {
    // Validar CSRF token
    const isValid = await validateCSRF(ctx.req, input.csrfToken);
    if (!isValid) {
      throw new Error("Token CSRF inválido");
    }
    
    return db.updateUserProfile(ctx.user.id, input.data);
  }),
```

### 3. Cross-Site Scripting (XSS)

**Problema**: Atacante inyecta código malicioso en la aplicación.

**Solución**: Sanitización y HTTP-only cookies.

```typescript
// ❌ Incorrecto: Vulnerable a XSS
<Text>{userInput}</Text>

// ✅ Correcto: React Native sanitiza automáticamente
<Text>{userInput}</Text>

// Para web, usar bibliotecas de sanitización
import DOMPurify from "dompurify";

export function sanitizeHTML(html: string): string {
  return DOMPurify.sanitize(html);
}

// Usar HTTP-only cookies
res.setHeader("Set-Cookie", [
  `session=${token}; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`,
]);
```

### 4. Session Hijacking

**Problema**: Atacante roba el token de sesión.

**Solución**: Validación de User-Agent y IP.

```typescript
export interface SessionContext {
  userId: number;
  userAgent: string;
  ipAddress: string;
  timestamp: number;
}

export async function validateSessionContext(
  token: string,
  currentUserAgent: string,
  currentIP: string
): Promise<boolean> {
  const session = await db.getSession(token);
  
  if (!session) return false;
  
  // Validar User-Agent (con flexibilidad)
  if (session.userAgent !== currentUserAgent) {
    // Registrar como actividad sospechosa
    await logSecurityEvent("USER_AGENT_MISMATCH", session.userId);
    // Podría requerir re-autenticación
  }
  
  // Validar IP (con flexibilidad para móviles)
  if (!isSameNetwork(session.ipAddress, currentIP)) {
    // Registrar como actividad sospechosa
    await logSecurityEvent("IP_MISMATCH", session.userId);
  }
  
  return true;
}
```

### 5. SQL Injection

**Problema**: Atacante inyecta SQL malicioso.

**Solución**: Usar ORM (Drizzle) con prepared statements.

```typescript
// ❌ Incorrecto: Vulnerable a SQL injection
const user = await db.query(
  `SELECT * FROM users WHERE email = '${email}'`
);

// ✅ Correcto: Usar Drizzle ORM
const user = await db
  .select()
  .from(users)
  .where(eq(users.email, email));
```

---

## Auditoría y Logging

### Eventos de Seguridad

```typescript
export enum SecurityEvent {
  LOGIN_SUCCESS = "LOGIN_SUCCESS",
  LOGIN_FAILED = "LOGIN_FAILED",
  PASSWORD_CHANGED = "PASSWORD_CHANGED",
  PASSWORD_RESET = "PASSWORD_RESET",
  EMAIL_VERIFIED = "EMAIL_VERIFIED",
  ACCOUNT_LOCKED = "ACCOUNT_LOCKED",
  ACCOUNT_UNLOCKED = "ACCOUNT_UNLOCKED",
  UNAUTHORIZED_ACCESS = "UNAUTHORIZED_ACCESS",
  SUSPICIOUS_ACTIVITY = "SUSPICIOUS_ACTIVITY",
  SESSION_REVOKED = "SESSION_REVOKED",
}

export interface SecurityLog {
  id: number;
  userId: number;
  event: SecurityEvent;
  ipAddress: string;
  userAgent: string;
  country: string;
  city: string;
  timestamp: Date;
  details: Record<string, any>;
}
```

### Registrar Eventos

```typescript
export async function logSecurityEvent(
  event: SecurityEvent,
  userId: number,
  details?: Record<string, any>
) {
  const db = await getDb();
  
  await db.insert(securityLogs).values({
    userId,
    event,
    ipAddress: getClientIP(),
    userAgent: getUserAgent(),
    country: getCountryFromIP(),
    city: getCityFromIP(),
    timestamp: new Date(),
    details: details || {},
  });
  
  // Alertar si es evento sospechoso
  if (isSuspiciousEvent(event)) {
    await sendSecurityAlert(userId, event, details);
  }
}

// Usar en endpoints
auth.login: publicProcedure
  .input(loginSchema)
  .mutation(async ({ input, ctx }) => {
    const user = await validateCredentials(input.email, input.password);
    
    if (user) {
      await logSecurityEvent(
        SecurityEvent.LOGIN_SUCCESS,
        user.id,
        { email: input.email }
      );
    } else {
      await logSecurityEvent(
        SecurityEvent.LOGIN_FAILED,
        null,
        { email: input.email }
      );
    }
    
    return { success: !!user };
  }),
```

---

## Cumplimiento Normativo

### GDPR (Regulación General de Protección de Datos)

**Requisitos:**
- Consentimiento explícito para recopilar datos
- Derecho a acceder a datos personales
- Derecho a ser olvidado (eliminación)
- Portabilidad de datos
- Notificación de brechas

```typescript
// Implementar derecho a ser olvidado
profile.delete: protectedProcedure
  .mutation(async ({ ctx }) => {
    // 1. Anonimizar datos personales
    await db.update(userProfiles)
      .set({
        phoneNumber: null,
        bio: null,
        profilePictureUrl: null,
        deletedAt: new Date(),
      })
      .where(eq(userProfiles.userId, ctx.user.id));
    
    // 2. Eliminar datos de sesión
    await db.delete(userSessions)
      .where(eq(userSessions.userId, ctx.user.id));
    
    // 3. Guardar backup para cumplimiento
    await backupUserData(ctx.user.id);
    
    // 4. Notificar a usuario
    await sendDeletionConfirmation(ctx.user.email);
    
    // 5. Registrar en auditoría
    await logSecurityEvent(SecurityEvent.ACCOUNT_DELETED, ctx.user.id);
    
    return { success: true };
  }),
```

### CCPA (Ley de Privacidad del Consumidor de California)

**Requisitos:**
- Derecho a conocer qué datos se recopilan
- Derecho a eliminar datos
- Derecho a opt-out de venta de datos
- No discriminación por ejercer derechos

```typescript
// Implementar derecho a conocer datos
profile.exportData: protectedProcedure
  .mutation(async ({ ctx }) => {
    const profile = await db.getUserProfile(ctx.user.id);
    const sessions = await db.getUserSessions(ctx.user.id);
    const logs = await db.getUserSecurityLogs(ctx.user.id);
    
    const exportData = {
      profile,
      sessions,
      logs,
      exportDate: new Date(),
    };
    
    // Generar PDF o JSON
    const file = await generateDataExport(exportData);
    
    // Enviar al usuario
    await sendDataExport(ctx.user.email, file);
    
    return { success: true };
  }),
```

---

## Checklist de Seguridad

### Antes de Producción

- [ ] Todas las contraseñas hasheadas (Manus OAuth)
- [ ] HTTPS/TLS habilitado en todos los endpoints
- [ ] Rate limiting implementado en login
- [ ] CSRF tokens validados en mutaciones
- [ ] XSS protection activa (HTTP-only cookies)
- [ ] SQL injection prevenida (usando ORM)
- [ ] Auditoría de eventos implementada
- [ ] GDPR compliance verificado
- [ ] Secretos no en código fuente
- [ ] Dependencias actualizadas y sin vulnerabilidades
- [ ] Pruebas de seguridad realizadas
- [ ] Documentación de seguridad completa

### Monitoreo Continuo

- [ ] Revisar logs de seguridad diariamente
- [ ] Monitorear intentos de acceso fallidos
- [ ] Alertar sobre actividad sospechosa
- [ ] Actualizar dependencias regularmente
- [ ] Realizar auditorías de seguridad mensuales
- [ ] Capacitar equipo en seguridad

---

## Recursos Adicionales

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Password Guidelines](https://pages.nist.gov/800-63-3/sp800-63b.html)
- [GDPR Compliance Guide](https://gdpr-info.eu/)
- [Manus OAuth Documentation](https://docs.manus.im/oauth)

---

**Última actualización**: 2026-02-10  
**Versión**: 1.0  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

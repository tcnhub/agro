# Arquitectura de Autenticación - Trígamo Zootécnico Universal

## Introducción

Este documento describe la arquitectura completa de autenticación y gestión de perfiles para la aplicación Trígamo Zootécnico Universal. La autenticación se basa en **Manus OAuth**, un sistema de autenticación seguro y multiplataforma que funciona tanto en dispositivos móviles (iOS/Android) como en navegadores web.

---

## Tabla de Contenidos

1. [Visión General](#visión-general)
2. [Componentes del Sistema](#componentes-del-sistema)
3. [Flujos de Autenticación](#flujos-de-autenticación)
4. [Gestión de Sesiones](#gestión-de-sesiones)
5. [Estructura de Datos de Usuario](#estructura-de-datos-de-usuario)
6. [Seguridad](#seguridad)
7. [Consideraciones Multilingües](#consideraciones-multilingües)

---

## Visión General

### Objetivos Principales

La arquitectura de autenticación del Trígamo Zootécnico está diseñada para alcanzar los siguientes objetivos:

- **Seguridad**: Proteger las credenciales de usuario mediante OAuth y encriptación
- **Multiplataforma**: Soportar iOS, Android y web con una experiencia consistente
- **Escalabilidad**: Manejar usuarios en múltiples continentes y zonas horarias
- **Accesibilidad**: Permitir recuperación de contraseña y gestión de perfiles intuitiva
- **Multilingüismo**: Soportar interfaz en 5 idiomas (español, inglés, portugués, francés, mandarín)

### Principios de Diseño

| Principio | Descripción | Implementación |
|-----------|-------------|-----------------|
| **Seguridad por Defecto** | Las credenciales nunca se almacenan en el cliente | OAuth + tokens seguros |
| **Experiencia Consistente** | Mismo flujo en todas las plataformas | Abstracción de plataforma |
| **Recuperación Robusta** | Recuperación de contraseña sin fricción | Email + SMS + preguntas de seguridad |
| **Auditoría Completa** | Registro de todos los eventos de autenticación | Logs con timestamp y ubicación |
| **Cumplimiento Normativo** | Adherencia a GDPR, CCPA y regulaciones locales | Consentimiento explícito y derecho al olvido |

---

## Componentes del Sistema

### 1. Capa de Autenticación (OAuth)

**Manus OAuth** es el proveedor de identidad centralizado que maneja:

- Registro de nuevos usuarios
- Validación de credenciales
- Emisión de tokens de sesión
- Revocación de sesiones
- Recuperación de contraseña

```
┌─────────────────────────────────────────────────────────────┐
│                    Manus OAuth Server                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Register   │  │    Login     │  │  Password    │      │
│  │              │  │              │  │  Recovery    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Token Gen   │  │  Token Valid │  │  Session     │      │
│  │              │  │              │  │  Management  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### 2. Capa de Almacenamiento de Tokens

Los tokens de sesión se almacenan de manera segura según la plataforma:

| Plataforma | Almacenamiento | Mecanismo | Seguridad |
|-----------|-----------------|-----------|-----------|
| **iOS** | expo-secure-store | Keychain | Encriptado por hardware |
| **Android** | expo-secure-store | Keystore | Encriptado por hardware |
| **Web** | HTTP-only Cookie | Browser | Protegido contra XSS |

### 3. Capa de Base de Datos

La base de datos almacena información de usuario y perfil:

```sql
-- Tabla de usuarios (proporcionada por Manus OAuth)
users
├── id (PK)
├── openId (Manus OAuth ID)
├── name
├── email
├── loginMethod (oauth, email, phone)
├── role (user, admin)
├── createdAt
├── updatedAt
└── lastSignedIn

-- Tabla de perfiles (específica del Trígamo)
user_profiles
├── id (PK)
├── user_id (FK → users.id)
├── country
├── region
├── herd_size
├── primary_species
├── secondary_species
├── preferred_language
├── timezone
├── phone_number
├── profile_picture_url
├── bio
├── createdAt
├── updatedAt
└── deletedAt
```

### 4. Capa de API (tRPC)

Los endpoints tRPC proporcionan acceso seguro a funciones de autenticación:

```typescript
// Procedimientos públicos (sin autenticación)
auth.login()           // Inicia flujo de login
auth.register()        // Registra nuevo usuario
auth.resetPassword()   // Solicita reset de contraseña
auth.verifyEmail()     // Verifica email

// Procedimientos protegidos (requieren autenticación)
auth.me()              // Obtiene datos del usuario actual
auth.logout()          // Cierra sesión
profile.get()          // Obtiene perfil del usuario
profile.update()       // Actualiza perfil
profile.uploadPhoto()  // Carga foto de perfil
```

### 5. Capa de Interfaz de Usuario

Componentes React Native que implementan flujos de autenticación:

```
┌─────────────────────────────────────────────────────────┐
│                   Pantallas de Auth                      │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Welcome    │  │    Login     │  │   Register   │  │
│  │              │  │              │  │              │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Profile    │  │   Settings   │  │  Password    │  │
│  │              │  │              │  │  Change      │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## Flujos de Autenticación

### Flujo 1: Registro de Nuevo Usuario

El flujo de registro consta de dos fases: autenticación y creación de perfil.

```
┌─────────────────┐
│  Usuario Nuevo  │
└────────┬────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Pantalla de Bienvenida              │
│  "Crear Cuenta" / "Iniciar Sesión"   │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Pantalla de Registro                │
│  - Email                             │
│  - Contraseña                        │
│  - Confirmar Contraseña              │
│  - Términos y Condiciones            │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Validación de Email                 │
│  - Enviar código OTP                 │
│  - Usuario confirma código           │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Manus OAuth Server                  │
│  - Crear usuario                     │
│  - Generar token de sesión           │
│  - Almacenar en BD                   │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Pantalla de Perfil Inicial          │
│  - País / Región                     │
│  - Idioma Preferido                  │
│  - Tamaño del Lote                   │
│  - Especies Ganaderas                │
│  - Foto de Perfil (opcional)         │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Guardar Perfil en BD                │
│  - Crear registro en user_profiles   │
│  - Asociar con usuario               │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Pantalla Principal (Home)           │
│  - Dashboard                         │
│  - Acceso a módulos                  │
└──────────────────────────────────────┘
```

### Flujo 2: Login de Usuario Existente

```
┌─────────────────────────────────────┐
│  Usuario Existente                  │
└────────┬────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Pantalla de Login                   │
│  - Email                             │
│  - Contraseña                        │
│  - "Olvidé mi Contraseña"            │
│  - "Crear Cuenta"                    │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Validar Credenciales                │
│  (Manus OAuth Server)                │
└────────┬─────────────────────────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌────────┐  ┌──────────┐
│ Válido │  │ Inválido │
└───┬────┘  └────┬─────┘
    │            │
    ▼            ▼
┌────────────┐  ┌──────────────────┐
│ Generar    │  │ Mostrar Error    │
│ Token      │  │ - Email no existe│
└───┬────────┘  │ - Contraseña err │
    │           │ - Cuenta bloq.   │
    ▼           └──────────────────┘
┌────────────────────────────────────┐
│ Almacenar Token                    │
│ - iOS/Android: SecureStore         │
│ - Web: HTTP-only Cookie            │
└───┬────────────────────────────────┘
    │
    ▼
┌────────────────────────────────────┐
│ Cargar Perfil de Usuario           │
│ - Obtener datos de user_profiles   │
│ - Cachear localmente               │
└───┬────────────────────────────────┘
    │
    ▼
┌────────────────────────────────────┐
│ Pantalla Principal (Home)          │
└────────────────────────────────────┘
```

### Flujo 3: Recuperación de Contraseña

```
┌──────────────────────────────────────┐
│  Usuario Olvida Contraseña           │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Pantalla "Olvidé mi Contraseña"     │
│  - Ingresar Email                    │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Validar Email en Sistema            │
└────────┬─────────────────────────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌────────┐  ┌──────────┐
│Existe  │  │No Existe │
└───┬────┘  └────┬─────┘
    │            │
    ▼            ▼
┌────────────┐  ┌──────────────────┐
│ Enviar     │  │ Mostrar Mensaje  │
│ Email con  │  │ "Email no reg."  │
│ Link Reset │  └──────────────────┘
└───┬────────┘
    │
    ▼
┌────────────────────────────────────┐
│  Usuario Abre Link en Email        │
│  - Válido por 24 horas             │
│  - Token único generado            │
└────────┬─────────────────────────┘
         │
         ▼
┌────────────────────────────────────┐
│  Pantalla Nueva Contraseña         │
│  - Ingresar nueva contraseña       │
│  - Confirmar contraseña            │
│  - Requisitos mostrados            │
└────────┬─────────────────────────┘
         │
         ▼
┌────────────────────────────────────┐
│  Validar Nueva Contraseña          │
│  - Mínimo 8 caracteres             │
│  - Mayúsculas, minúsculas, números │
│  - No igual a anterior             │
└────────┬─────────────────────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌────────┐  ┌──────────┐
│ Válida │  │ Inválida │
└───┬────┘  └────┬─────┘
    │            │
    ▼            ▼
┌────────────┐  ┌──────────────────┐
│ Actualizar │  │ Mostrar Errores  │
│ en Manus   │  │ - Muy débil      │
│ OAuth      │  │ - Muy similar    │
└───┬────────┘  └──────────────────┘
    │
    ▼
┌────────────────────────────────────┐
│  Mostrar Mensaje de Éxito          │
│  "Contraseña actualizada"          │
│  Redirigir a Login                 │
└────────────────────────────────────┘
```

### Flujo 4: Cambio de Contraseña (Usuario Autenticado)

```
┌──────────────────────────────────────┐
│  Usuario Autenticado                 │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Acceder a Configuración             │
│  → Seguridad → Cambiar Contraseña    │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Pantalla Cambiar Contraseña         │
│  - Contraseña Actual                 │
│  - Nueva Contraseña                  │
│  - Confirmar Nueva                   │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Validar Contraseña Actual           │
└────────┬─────────────────────────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌────────┐  ┌──────────┐
│ Válida │  │ Inválida │
└───┬────┘  └────┬─────┘
    │            │
    ▼            ▼
┌────────────┐  ┌──────────────────┐
│ Validar    │  │ Mostrar Error    │
│ Nueva      │  │ "Contraseña err" │
└───┬────────┘  └──────────────────┘
    │
    ▼
┌────────────────────────────────────┐
│  Actualizar en Manus OAuth         │
│  - Revocar todas las sesiones      │
│  - Generar nueva sesión            │
└────────┬─────────────────────────┘
         │
         ▼
┌────────────────────────────────────┐
│  Mostrar Confirmación              │
│  "Contraseña actualizada"          │
│  Mantener sesión actual            │
└────────────────────────────────────┘
```

---

## Gestión de Sesiones

### Ciclo de Vida de Sesión

Una sesión de usuario tiene los siguientes estados:

```
┌──────────┐
│  NUEVA   │ ← Usuario se autentica
└────┬─────┘
     │
     ▼
┌──────────────┐
│  ACTIVA      │ ← Token válido, usuario puede acceder
└────┬─────────┘
     │
     ├─────────────────────────────────┐
     │                                 │
     ▼                                 ▼
┌──────────────┐              ┌──────────────┐
│  EXPIRADA    │              │  REVOCADA    │
│ (24-48 horas)│              │ (Logout)     │
└──────────────┘              └──────────────┘
     │                                 │
     └─────────────────────────────────┘
                    │
                    ▼
            ┌──────────────┐
            │  TERMINADA   │
            │ (Requiere    │
            │  nuevo login)│
            └──────────────┘
```

### Almacenamiento de Tokens

**iOS/Android (Secure Store):**

```typescript
// Almacenar token de forma segura
await SecureStore.setItemAsync("session_token", token);

// Recuperar token
const token = await SecureStore.getItemAsync("session_token");

// Eliminar token
await SecureStore.deleteItemAsync("session_token");
```

**Web (HTTP-only Cookie):**

```typescript
// El navegador maneja automáticamente las cookies
// No requiere código adicional para almacenar
// Set-Cookie header es manejado por el servidor

// Logout limpia la cookie automáticamente
```

### Renovación de Sesión

Los tokens tienen un tiempo de vida limitado. La renovación se realiza automáticamente:

```
┌─────────────────────────────────────────┐
│  Token Válido por 24 horas              │
├─────────────────────────────────────────┤
│  Hora 0:   Token emitido                │
│  Hora 12:  Renovación automática        │
│  Hora 24:  Expiración                   │
│  Hora 24+: Requiere nuevo login         │
└─────────────────────────────────────────┘
```

---

## Estructura de Datos de Usuario

### Tabla: users (Manus OAuth)

```typescript
interface User {
  id: number;                    // ID único en BD
  openId: string;                // ID de Manus OAuth (único)
  name: string | null;           // Nombre completo
  email: string | null;          // Email único
  loginMethod: string;           // "oauth", "email", "phone"
  role: "user" | "admin";        // Rol en sistema
  createdAt: Date;               // Fecha de creación
  updatedAt: Date;               // Última actualización
  lastSignedIn: Date;            // Último acceso
}
```

### Tabla: user_profiles (Trígamo)

```typescript
interface UserProfile {
  id: number;                    // ID único
  userId: number;                // FK → users.id
  
  // Información Geográfica
  country: string;               // País (ej: "MX", "AR", "BR")
  region: string;                // Región/Provincia
  timezone: string;              // Zona horaria (ej: "America/Mexico_City")
  
  // Información del Lote Ganadero
  herdSize: number;              // Tamaño del lote (número de animales)
  primarySpecies: string;        // Especie principal (ej: "Bos taurus")
  secondarySpecies: string[];    // Especies secundarias
  productiveCategory: string;    // Categoría (ej: "dairy", "beef", "mixed")
  
  // Preferencias del Usuario
  preferredLanguage: string;     // Idioma preferido (es, en, pt, fr, zh)
  phoneNumber: string | null;    // Teléfono de contacto
  
  // Perfil Personal
  profilePictureUrl: string | null;  // URL de foto de perfil
  bio: string | null;            // Biografía corta
  
  // Auditoría
  createdAt: Date;               // Fecha de creación
  updatedAt: Date;               // Última actualización
  deletedAt: Date | null;        // Soft delete
}
```

### Tabla: user_sessions (Auditoría)

```typescript
interface UserSession {
  id: number;                    // ID único
  userId: number;                // FK → users.id
  
  // Información de Sesión
  sessionToken: string;          // Token de sesión (hasheado)
  ipAddress: string;             // IP del cliente
  userAgent: string;             // User-Agent del navegador
  platform: string;              // "ios", "android", "web"
  
  // Ubicación
  country: string;               // País detectado
  city: string;                  // Ciudad detectada
  
  // Timestamps
  loginAt: Date;                 // Hora de login
  logoutAt: Date | null;         // Hora de logout
  lastActivityAt: Date;          // Última actividad
  
  // Estado
  isActive: boolean;             // ¿Sesión activa?
}
```

---

## Seguridad

### Principios de Seguridad

La arquitectura implementa múltiples capas de seguridad:

| Capa | Mecanismo | Descripción |
|------|-----------|-------------|
| **Transporte** | HTTPS/TLS | Encriptación en tránsito |
| **Almacenamiento** | Secure Store / HTTP-only | Tokens protegidos |
| **Validación** | Zod + Backend | Validación en cliente y servidor |
| **Autorización** | protectedProcedure | Verificación de permisos |
| **Auditoría** | Logs de sesión | Registro de accesos |
| **Rate Limiting** | Throttling | Prevención de ataques de fuerza bruta |

### Protección contra Ataques Comunes

**1. Ataques de Fuerza Bruta**

```typescript
// Implementar rate limiting en login
const loginAttempts = new Map<string, number>();

function checkRateLimit(email: string): boolean {
  const attempts = loginAttempts.get(email) || 0;
  
  if (attempts >= 5) {
    // Bloquear por 15 minutos
    return false;
  }
  
  loginAttempts.set(email, attempts + 1);
  setTimeout(() => loginAttempts.delete(email), 15 * 60 * 1000);
  
  return true;
}
```

**2. Cross-Site Request Forgery (CSRF)**

```typescript
// Usar CSRF tokens en formularios
const csrfToken = generateRandomToken();
// Almacenar en sesión
// Validar en cada mutación
```

**3. Cross-Site Scripting (XSS)**

```typescript
// Usar HTTP-only cookies
// Sanitizar entrada de usuario
// Validar con Zod
```

**4. Session Hijacking**

```typescript
// Validar User-Agent en cada solicitud
// Validar IP (con flexibilidad para móviles)
// Usar tokens de corta duración
```

### Requisitos de Contraseña

Las contraseñas deben cumplir con:

- Mínimo 8 caracteres
- Al menos una mayúscula
- Al menos una minúscula
- Al menos un número
- Al menos un carácter especial (!@#$%^&*)
- No contener nombre de usuario
- No ser contraseña común (validar contra lista)

```typescript
const passwordSchema = z.string()
  .min(8, "Mínimo 8 caracteres")
  .regex(/[A-Z]/, "Debe contener mayúscula")
  .regex(/[a-z]/, "Debe contener minúscula")
  .regex(/[0-9]/, "Debe contener número")
  .regex(/[!@#$%^&*]/, "Debe contener carácter especial");
```

---

## Consideraciones Multilingües

### Traducción de Mensajes de Autenticación

Todos los mensajes de autenticación deben estar disponibles en 5 idiomas:

| Mensaje | Español | Inglés | Portugués | Francés | Mandarín |
|---------|---------|--------|-----------|---------|----------|
| Email inválido | Email inválido | Invalid email | Email inválido | Email invalide | 邮箱无效 |
| Contraseña débil | Contraseña muy débil | Password too weak | Senha muito fraca | Mot de passe trop faible | 密码太弱 |
| Email ya existe | Email ya registrado | Email already registered | Email já registrado | Email déjà enregistré | 邮箱已注册 |
| Login exitoso | Inicio de sesión exitoso | Login successful | Login bem-sucedido | Connexion réussie | 登录成功 |

### Adaptación por Región

| Aspecto | Adaptación |
|--------|-----------|
| **Zona Horaria** | Detectar automáticamente según ubicación |
| **Formato de Fecha** | Usar formato local (DD/MM/YYYY o MM/DD/YYYY) |
| **Unidades de Medida** | Métrico vs Imperial según país |
| **Moneda** | Mostrar moneda local en transacciones |
| **Normativas** | Cumplir con regulaciones locales de privacidad |

---

## Flujo de Datos Completo

```
┌────────────────────────────────────────────────────────────────┐
│                    USUARIO FINAL                               │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                   APLICACIÓN MÓVIL                             │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Componentes de UI                                       │ │
│  │  - LoginScreen, RegisterScreen, ProfileScreen           │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  useAuth Hook                                            │ │
│  │  - Gestiona estado de autenticación                      │ │
│  │  - Maneja tokens                                         │ │
│  └──────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                   CAPA DE API (tRPC)                           │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  auth.login()                                            │ │
│  │  auth.register()                                         │ │
│  │  profile.update()                                        │ │
│  │  profile.get()                                           │ │
│  └──────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                   SERVIDOR BACKEND                             │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Validación con Zod                                      │ │
│  │  Verificación de permisos                                │ │
│  │  Lógica de negocio                                       │ │
│  └──────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│ Manus OAuth  │      │  Base de     │      │  S3 Storage  │
│              │      │  Datos       │      │  (Fotos)     │
│ - Validar    │      │              │      │              │
│ - Generar    │      │ - Guardar    │      │ - Subir      │
│   token      │      │   perfil     │      │   imágenes   │
│ - Revocar    │      │ - Auditoría  │      │              │
└──────────────┘      └──────────────┘      └──────────────┘
```

---

## Próximos Pasos

La arquitectura descrita proporciona la base para implementar:

1. **Pantallas de Autenticación** - Interfaz de usuario para login, registro y recuperación
2. **Endpoints tRPC** - APIs para operaciones de autenticación
3. **Gestión de Perfiles** - CRUD de datos de usuario
4. **Notificaciones** - Alertas de seguridad y cambios de cuenta
5. **Auditoría** - Registro de eventos de autenticación

Consulta los siguientes documentos para detalles de implementación:

- `AUTH_IMPLEMENTATION.md` - Guía paso a paso de implementación
- `PROFILE_MANAGEMENT.md` - Gestión de perfiles de usuario
- `AUTH_SECURITY.md` - Mejores prácticas de seguridad

---

**Última actualización**: 2026-02-10  
**Versión**: 1.0  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

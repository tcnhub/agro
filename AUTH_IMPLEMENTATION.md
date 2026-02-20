# Guía de Implementación de Autenticación - Trígamo Zootécnico Universal

## Introducción

Este documento proporciona instrucciones paso a paso para implementar los flujos de autenticación en la aplicación Trígamo Zootécnico Universal. Incluye código de ejemplo, configuración de endpoints tRPC, componentes de UI y manejo de errores.

---

## Tabla de Contenidos

1. [Configuración Inicial](#configuración-inicial)
2. [Implementación de Endpoints tRPC](#implementación-de-endpoints-trpc)
3. [Componentes de Interfaz](#componentes-de-interfaz)
4. [Manejo de Sesiones](#manejo-de-sesiones)
5. [Validación de Datos](#validación-de-datos)
6. [Gestión de Errores](#gestión-de-errores)
7. [Testing](#testing)

---

## Configuración Inicial

### Paso 1: Actualizar Esquema de Base de Datos

Primero, asegúrate de que la tabla `user_profiles` esté en `drizzle/schema.ts`:

```typescript
// drizzle/schema.ts
import {
  int,
  varchar,
  text,
  timestamp,
  boolean,
  mysqlTable,
  index,
  foreignKey,
} from "drizzle-orm/mysql-core";

// Tabla de usuarios (ya existe)
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

// Nueva tabla de perfiles de usuario
export const userProfiles = mysqlTable(
  "user_profiles",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull().unique(),
    country: varchar("country", { length: 2 }),
    region: varchar("region", { length: 255 }),
    herdSize: int("herd_size"),
    primarySpecies: varchar("primary_species", { length: 100 }),
    secondarySpecies: text("secondary_species"), // JSON array
    productiveCategory: varchar("productive_category", { length: 50 }),
    preferredLanguage: varchar("preferred_language", { length: 5 }).default("es"),
    timezone: varchar("timezone", { length: 50 }),
    phoneNumber: varchar("phone_number", { length: 20 }),
    profilePictureUrl: text("profile_picture_url"),
    bio: text("bio"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => ({
    userIdIdx: index("idx_user_profiles_user_id").on(table.userId),
    userIdFk: foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
    }),
  })
);

// Tipos exportados
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;
```

### Paso 2: Ejecutar Migraciones

```bash
# Generar y ejecutar migraciones
pnpm db:push

# Verificar que las tablas se crearon
mysql -u root -p trigamo_zootecnico -e "SHOW TABLES;"
```

### Paso 3: Crear Funciones de Base de Datos

Agrega funciones CRUD en `server/db.ts`:

```typescript
// server/db.ts
import { eq, and, isNull } from "drizzle-orm";
import { getDb } from "./_core/db";
import { users, userProfiles, type InsertUserProfile } from "../drizzle/schema";

// Obtener perfil de usuario
export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  return db
    .select()
    .from(userProfiles)
    .where(and(eq(userProfiles.userId, userId), isNull(userProfiles.deletedAt)))
    .limit(1)
    .then((rows) => rows[0] || null);
}

// Crear perfil de usuario
export async function createUserProfile(data: InsertUserProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(userProfiles).values(data);
  return result.insertId;
}

// Actualizar perfil de usuario
export async function updateUserProfile(userId: number, data: Partial<InsertUserProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(userProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(userProfiles.userId, userId));
}

// Obtener usuario por email
export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  
  return db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)
    .then((rows) => rows[0] || null);
}

// Soft delete de perfil
export async function softDeleteUserProfile(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(userProfiles)
    .set({ deletedAt: new Date() })
    .where(eq(userProfiles.userId, userId));
}
```

---

## Implementación de Endpoints tRPC

### Paso 1: Crear Schemas de Validación

Crea archivo `server/schemas.ts`:

```typescript
// server/schemas.ts
import { z } from "zod";

// Esquema de registro
export const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[A-Z]/, "Debe contener mayúscula")
    .regex(/[a-z]/, "Debe contener minúscula")
    .regex(/[0-9]/, "Debe contener número")
    .regex(/[!@#$%^&*]/, "Debe contener carácter especial"),
  confirmPassword: z.string(),
  name: z.string().min(2, "Nombre muy corto"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

// Esquema de login
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Contraseña requerida"),
});

// Esquema de perfil
export const profileSchema = z.object({
  country: z.string().length(2, "Código de país inválido"),
  region: z.string().min(1, "Región requerida"),
  herdSize: z.number().int().positive("Tamaño debe ser positivo"),
  primarySpecies: z.string().min(1, "Especie requerida"),
  secondarySpecies: z.array(z.string()).optional(),
  productiveCategory: z.enum(["dairy", "beef", "mixed", "other"]),
  preferredLanguage: z.enum(["es", "en", "pt", "fr", "zh"]),
  timezone: z.string().min(1, "Zona horaria requerida"),
  phoneNumber: z.string().optional(),
  bio: z.string().max(500, "Bio muy larga").optional(),
});

// Esquema de cambio de contraseña
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Contraseña actual requerida"),
  newPassword: z.string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[A-Z]/, "Debe contener mayúscula")
    .regex(/[a-z]/, "Debe contener minúscula")
    .regex(/[0-9]/, "Debe contener número"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});
```

### Paso 2: Crear Routers tRPC

Actualiza `server/routers.ts`:

```typescript
// server/routers.ts
import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import * as db from "./db";
import * as schemas from "./schemas";

export const appRouter = router({
  // Rutas de autenticación existentes
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      // Logout existente
      return { success: true };
    }),
  }),

  // Nuevas rutas de perfil
  profile: router({
    // Obtener perfil del usuario actual
    get: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getUserProfile(ctx.user.id);
      if (!profile) {
        throw new Error("Profile not found");
      }
      return profile;
    }),

    // Crear perfil inicial (después de registro)
    create: protectedProcedure
      .input(schemas.profileSchema)
      .mutation(async ({ ctx, input }) => {
        // Verificar que no existe perfil
        const existing = await db.getUserProfile(ctx.user.id);
        if (existing) {
          throw new Error("Profile already exists");
        }

        // Crear perfil
        const profileId = await db.createUserProfile({
          userId: ctx.user.id,
          country: input.country,
          region: input.region,
          herdSize: input.herdSize,
          primarySpecies: input.primarySpecies,
          secondarySpecies: input.secondarySpecies 
            ? JSON.stringify(input.secondarySpecies)
            : null,
          productiveCategory: input.productiveCategory,
          preferredLanguage: input.preferredLanguage,
          timezone: input.timezone,
          phoneNumber: input.phoneNumber || null,
          bio: input.bio || null,
          profilePictureUrl: null,
        });

        return { success: true, profileId };
      }),

    // Actualizar perfil
    update: protectedProcedure
      .input(schemas.profileSchema.partial())
      .mutation(async ({ ctx, input }) => {
        // Verificar que existe perfil
        const existing = await db.getUserProfile(ctx.user.id);
        if (!existing) {
          throw new Error("Profile not found");
        }

        // Actualizar
        await db.updateUserProfile(ctx.user.id, {
          ...input,
          secondarySpecies: input.secondarySpecies 
            ? JSON.stringify(input.secondarySpecies)
            : undefined,
        });

        return { success: true };
      }),

    // Cambiar foto de perfil
    uploadPhoto: protectedProcedure
      .input(z.object({ photoUrl: z.string().url() }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserProfile(ctx.user.id, {
          profilePictureUrl: input.photoUrl,
        });
        return { success: true };
      }),

    // Cambiar contraseña
    changePassword: protectedProcedure
      .input(schemas.changePasswordSchema)
      .mutation(async ({ ctx, input }) => {
        // Aquí iría la lógica de cambio de contraseña
        // Validar contraseña actual con Manus OAuth
        // Actualizar en Manus OAuth
        
        return { success: true };
      }),

    // Eliminar cuenta (soft delete)
    delete: protectedProcedure
      .mutation(async ({ ctx }) => {
        await db.softDeleteUserProfile(ctx.user.id);
        // También deberías notificar a Manus OAuth para eliminar usuario
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
```

---

## Componentes de Interfaz

### Paso 1: Pantalla de Login

Crea `app/auth/login.tsx`:

```typescript
// app/auth/login.tsx
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";
import { cn } from "@/lib/utils";

export default function LoginScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirigir si ya está autenticado
  if (isAuthenticated && !loading) {
    router.replace("/(tabs)");
    return null;
  }

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email y contraseña requeridos");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Aquí iría la lógica de login real
      // Por ahora, usar Manus OAuth
      console.log("Iniciando login...");
      
      // Después de login exitoso
      router.replace("/(tabs)");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-6 justify-center">
      <View className="gap-6">
        {/* Header */}
        <View className="items-center gap-2 mb-4">
          <Text className="text-4xl font-bold text-foreground">
            Trígamo
          </Text>
          <Text className="text-base text-muted">
            Gestión Ganadera Integral
          </Text>
        </View>

        {/* Error Message */}
        {error && (
          <View className="bg-error/10 border border-error rounded-lg p-4">
            <Text className="text-error text-sm">{error}</Text>
          </View>
        )}

        {/* Email Input */}
        <View className="gap-2">
          <Text className="text-sm font-semibold text-foreground">
            Email
          </Text>
          <TextInput
            className="border border-border rounded-lg p-3 text-foreground"
            placeholder="tu@email.com"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            editable={!isLoading}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Password Input */}
        <View className="gap-2">
          <Text className="text-sm font-semibold text-foreground">
            Contraseña
          </Text>
          <TextInput
            className="border border-border rounded-lg p-3 text-foreground"
            placeholder="••••••••"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            editable={!isLoading}
            secureTextEntry
          />
        </View>

        {/* Forgot Password */}
        <TouchableOpacity
          onPress={() => router.push("/auth/forgot-password")}
          disabled={isLoading}
        >
          <Text className="text-primary text-sm">
            ¿Olvidaste tu contraseña?
          </Text>
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity
          className={cn(
            "bg-primary rounded-lg p-4 items-center",
            isLoading && "opacity-50"
          )}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-semibold">
              Iniciar Sesión
            </Text>
          )}
        </TouchableOpacity>

        {/* Sign Up Link */}
        <View className="flex-row justify-center gap-2">
          <Text className="text-muted">¿No tienes cuenta?</Text>
          <TouchableOpacity
            onPress={() => router.push("/auth/register")}
            disabled={isLoading}
          >
            <Text className="text-primary font-semibold">
              Crear Cuenta
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  );
}
```

### Paso 2: Pantalla de Registro

Crea `app/auth/register.tsx`:

```typescript
// app/auth/register.tsx
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { cn } from "@/lib/utils";

export default function RegisterScreen() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Nombre requerido";
    }

    if (!formData.email.includes("@")) {
      newErrors.email = "Email inválido";
    }

    if (formData.password.length < 8) {
      newErrors.password = "Mínimo 8 caracteres";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden";
    }

    if (!agreedToTerms) {
      newErrors.terms = "Debes aceptar los términos";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Aquí iría la lógica de registro real
      console.log("Registrando usuario...");
      
      // Después de registro exitoso
      router.replace("/auth/profile-setup");
    } catch (err) {
      setErrors({
        submit: err instanceof Error ? err.message : "Error al registrar",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-6">
        <View className="gap-6">
          {/* Header */}
          <View className="items-center gap-2 mb-4">
            <Text className="text-3xl font-bold text-foreground">
              Crear Cuenta
            </Text>
            <Text className="text-sm text-muted">
              Únete a Trígamo Zootécnico
            </Text>
          </View>

          {/* Error General */}
          {errors.submit && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error text-sm">{errors.submit}</Text>
            </View>
          )}

          {/* Name Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Nombre Completo
            </Text>
            <TextInput
              className={cn(
                "border rounded-lg p-3 text-foreground",
                errors.name ? "border-error" : "border-border"
              )}
              placeholder="Tu nombre"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              editable={!isLoading}
            />
            {errors.name && (
              <Text className="text-error text-xs">{errors.name}</Text>
            )}
          </View>

          {/* Email Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Email
            </Text>
            <TextInput
              className={cn(
                "border rounded-lg p-3 text-foreground",
                errors.email ? "border-error" : "border-border"
              )}
              placeholder="tu@email.com"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              editable={!isLoading}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email && (
              <Text className="text-error text-xs">{errors.email}</Text>
            )}
          </View>

          {/* Password Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Contraseña
            </Text>
            <TextInput
              className={cn(
                "border rounded-lg p-3 text-foreground",
                errors.password ? "border-error" : "border-border"
              )}
              placeholder="••••••••"
              value={formData.password}
              onChangeText={(text) => setFormData({ ...formData, password: text })}
              editable={!isLoading}
              secureTextEntry
            />
            {errors.password && (
              <Text className="text-error text-xs">{errors.password}</Text>
            )}
          </View>

          {/* Confirm Password Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Confirmar Contraseña
            </Text>
            <TextInput
              className={cn(
                "border rounded-lg p-3 text-foreground",
                errors.confirmPassword ? "border-error" : "border-border"
              )}
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
              editable={!isLoading}
              secureTextEntry
            />
            {errors.confirmPassword && (
              <Text className="text-error text-xs">{errors.confirmPassword}</Text>
            )}
          </View>

          {/* Terms Checkbox */}
          <TouchableOpacity
            className="flex-row items-center gap-3"
            onPress={() => setAgreedToTerms(!agreedToTerms)}
            disabled={isLoading}
          >
            <View className={cn(
              "w-5 h-5 rounded border-2",
              agreedToTerms ? "bg-primary border-primary" : "border-border"
            )} />
            <Text className="text-sm text-muted flex-1">
              Acepto los términos y condiciones
            </Text>
          </TouchableOpacity>
          {errors.terms && (
            <Text className="text-error text-xs">{errors.terms}</Text>
          )}

          {/* Register Button */}
          <TouchableOpacity
            className={cn(
              "bg-primary rounded-lg p-4 items-center mt-4",
              isLoading && "opacity-50"
            )}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-semibold">
                Crear Cuenta
              </Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View className="flex-row justify-center gap-2">
            <Text className="text-muted">¿Ya tienes cuenta?</Text>
            <TouchableOpacity
              onPress={() => router.push("/auth/login")}
              disabled={isLoading}
            >
              <Text className="text-primary font-semibold">
                Inicia Sesión
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
```

### Paso 3: Pantalla de Configuración de Perfil

Crea `app/auth/profile-setup.tsx`:

```typescript
// app/auth/profile-setup.tsx
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Picker } from "react-native";
import { useRouter } from "expo-router";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";

const COUNTRIES = [
  { label: "México", value: "MX" },
  { label: "Argentina", value: "AR" },
  { label: "Brasil", value: "BR" },
  { label: "Colombia", value: "CO" },
  { label: "Perú", value: "PE" },
];

const SPECIES = [
  { label: "Bovinos (Bos taurus)", value: "Bos taurus" },
  { label: "Porcinos (Sus scrofa)", value: "Sus scrofa" },
  { label: "Aves (Gallus gallus)", value: "Gallus gallus" },
  { label: "Ovinos (Ovis aries)", value: "Ovis aries" },
];

const LANGUAGES = [
  { label: "Español", value: "es" },
  { label: "English", value: "en" },
  { label: "Português", value: "pt" },
  { label: "Français", value: "fr" },
  { label: "中文", value: "zh" },
];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const createProfileMutation = trpc.profile.create.useMutation();

  const [formData, setFormData] = useState({
    country: "MX",
    region: "",
    herdSize: "",
    primarySpecies: "Bos taurus",
    productiveCategory: "mixed",
    preferredLanguage: "es",
    timezone: "America/Mexico_City",
  });

  const handleCreateProfile = async () => {
    try {
      await createProfileMutation.mutateAsync({
        country: formData.country,
        region: formData.region,
        herdSize: parseInt(formData.herdSize),
        primarySpecies: formData.primarySpecies,
        productiveCategory: formData.productiveCategory as any,
        preferredLanguage: formData.preferredLanguage as any,
        timezone: formData.timezone,
      });

      router.replace("/(tabs)");
    } catch (err) {
      console.error("Error creating profile:", err);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-6">
        <View className="gap-6">
          <View className="items-center gap-2 mb-4">
            <Text className="text-3xl font-bold text-foreground">
              Configurar Perfil
            </Text>
            <Text className="text-sm text-muted">
              Información sobre tu operación ganadera
            </Text>
          </View>

          {/* Country Selector */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              País
            </Text>
            <Picker
              selectedValue={formData.country}
              onValueChange={(value) => setFormData({ ...formData, country: value })}
            >
              {COUNTRIES.map((c) => (
                <Picker.Item key={c.value} label={c.label} value={c.value} />
              ))}
            </Picker>
          </View>

          {/* Region Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Región/Provincia
            </Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground"
              placeholder="Ej: Jalisco, Buenos Aires"
              value={formData.region}
              onChangeText={(text) => setFormData({ ...formData, region: text })}
            />
          </View>

          {/* Herd Size Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Tamaño del Lote
            </Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground"
              placeholder="Número de animales"
              value={formData.herdSize}
              onChangeText={(text) => setFormData({ ...formData, herdSize: text })}
              keyboardType="number-pad"
            />
          </View>

          {/* Primary Species */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Especie Principal
            </Text>
            <Picker
              selectedValue={formData.primarySpecies}
              onValueChange={(value) => setFormData({ ...formData, primarySpecies: value })}
            >
              {SPECIES.map((s) => (
                <Picker.Item key={s.value} label={s.label} value={s.value} />
              ))}
            </Picker>
          </View>

          {/* Language Preference */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Idioma Preferido
            </Text>
            <Picker
              selectedValue={formData.preferredLanguage}
              onValueChange={(value) => setFormData({ ...formData, preferredLanguage: value })}
            >
              {LANGUAGES.map((l) => (
                <Picker.Item key={l.value} label={l.label} value={l.value} />
              ))}
            </Picker>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            className="bg-primary rounded-lg p-4 items-center mt-6"
            onPress={handleCreateProfile}
            disabled={createProfileMutation.isPending}
          >
            {createProfileMutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-semibold">
                Continuar
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
```

---

## Manejo de Sesiones

### Paso 1: Actualizar useAuth Hook

El hook `useAuth` ya está configurado en `hooks/use-auth.ts`. Verifica que incluya:

```typescript
// hooks/use-auth.ts
import { useAuth } from "@/hooks/use-auth";

export function MyComponent() {
  const { user, isAuthenticated, loading, logout, refresh } = useAuth();

  if (loading) {
    return <ActivityIndicator />;
  }

  if (!isAuthenticated) {
    return <LoginButton />;
  }

  return (
    <View>
      <Text>Bienvenido, {user.name}</Text>
      <Button title="Logout" onPress={logout} />
    </View>
  );
}
```

### Paso 2: Proteger Rutas

Crea componente `app/_layout.tsx` para proteger rutas:

```typescript
// app/_layout.tsx
import { useAuth } from "@/hooks/use-auth";
import { useRouter, Stack } from "expo-router";
import { useEffect } from "react";

export default function RootLayout() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/auth/login");
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return null; // Mostrar splash screen
  }

  return (
    <Stack>
      {isAuthenticated ? (
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      ) : (
        <Stack.Screen name="auth" options={{ headerShown: false }} />
      )}
    </Stack>
  );
}
```

---

## Validación de Datos

### Paso 1: Validación en Cliente

Usa Zod para validar en el cliente:

```typescript
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

type LoginInput = z.infer<typeof loginSchema>;

function validateLogin(data: unknown): LoginInput {
  return loginSchema.parse(data);
}
```

### Paso 2: Validación en Servidor

Los endpoints tRPC validan automáticamente:

```typescript
create: protectedProcedure
  .input(schemas.profileSchema)  // Validación automática
  .mutation(async ({ ctx, input }) => {
    // input está completamente tipado y validado
    return db.createUserProfile(input);
  }),
```

---

## Gestión de Errores

### Manejo de Errores de Autenticación

```typescript
try {
  await trpc.profile.create.mutate(data);
} catch (error) {
  if (error.data?.code === 'UNAUTHORIZED') {
    // Usuario no autenticado
    router.push('/auth/login');
  } else if (error.data?.code === 'BAD_REQUEST') {
    // Datos inválidos
    setError(error.message);
  } else if (error.data?.code === 'INTERNAL_SERVER_ERROR') {
    // Error del servidor
    setError('Error del servidor. Intenta más tarde.');
  } else {
    // Error desconocido
    setError('Error inesperado');
  }
}
```

---

## Testing

### Paso 1: Tests Unitarios

Crea `tests/auth.test.ts`:

```typescript
// tests/auth.test.ts
import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "@/server/schemas";

describe("Auth Schemas", () => {
  it("should validate correct email", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "SecurePass123!",
    });
    expect(result.success).toBe(true);
  });

  it("should reject invalid email", () => {
    const result = loginSchema.safeParse({
      email: "invalid-email",
      password: "SecurePass123!",
    });
    expect(result.success).toBe(false);
  });

  it("should reject weak password", () => {
    const result = registerSchema.safeParse({
      email: "user@example.com",
      password: "weak",
      confirmPassword: "weak",
      name: "John Doe",
    });
    expect(result.success).toBe(false);
  });
});
```

### Paso 2: Tests de Integración

```typescript
// tests/auth.integration.test.ts
import { describe, it, expect, beforeAll } from "vitest";
import { createCaller } from "@/server/routers";

describe("Auth Integration", () => {
  let caller: ReturnType<typeof createCaller>;

  beforeAll(() => {
    caller = createCaller({
      user: null,
      req: {},
      res: {},
    });
  });

  it("should create user profile", async () => {
    const result = await caller.profile.create({
      country: "MX",
      region: "Jalisco",
      herdSize: 100,
      primarySpecies: "Bos taurus",
      productiveCategory: "dairy",
      preferredLanguage: "es",
      timezone: "America/Mexico_City",
    });

    expect(result.success).toBe(true);
  });
});
```

---

## Próximos Pasos

Una vez implementados los flujos de autenticación:

1. **Gestión de Perfiles** - Leer `PROFILE_MANAGEMENT.md`
2. **Seguridad** - Leer `AUTH_SECURITY.md`
3. **Notificaciones** - Implementar alertas de seguridad
4. **Auditoría** - Registrar eventos de autenticación

---

**Última actualización**: 2026-02-10  
**Versión**: 1.0  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

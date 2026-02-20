# Gestión de Perfiles de Usuario - Trígamo Zootécnico Universal

## Introducción

La gestión de perfiles en Trígamo Zootécnico Universal permite a los usuarios mantener y actualizar su información personal, preferencias de idioma, datos de su operación ganadera y configuraciones de seguridad. Este documento describe la arquitectura, funcionalidades y mejores prácticas para implementar un sistema robusto de gestión de perfiles.

---

## Tabla de Contenidos

1. [Estructura de Datos de Perfil](#estructura-de-datos-de-perfil)
2. [Funcionalidades de Perfil](#funcionalidades-de-perfil)
3. [Pantallas de Gestión](#pantallas-de-gestión)
4. [Operaciones CRUD](#operaciones-crud)
5. [Validación y Seguridad](#validación-y-seguridad)
6. [Caché y Sincronización](#caché-y-sincronización)
7. [Experiencia Multilingüe](#experiencia-multilingüe)

---

## Estructura de Datos de Perfil

### Campos de Perfil

La tabla `user_profiles` contiene la siguiente información:

```typescript
interface UserProfile {
  // Identificadores
  id: number;                        // ID único del perfil
  userId: number;                    // Referencia al usuario (FK)
  
  // Información Geográfica
  country: string;                   // Código ISO del país (MX, AR, BR, etc.)
  region: string;                    // Región/Provincia/Estado
  timezone: string;                  // Zona horaria (ej: America/Mexico_City)
  
  // Información del Lote Ganadero
  herdSize: number;                  // Número total de animales
  primarySpecies: string;            // Especie principal (Bos taurus, Sus scrofa, etc.)
  secondarySpecies: string[];        // Especies adicionales (JSON array)
  productiveCategory: string;        // Categoría: "dairy", "beef", "mixed", "other"
  
  // Preferencias del Usuario
  preferredLanguage: string;         // Idioma: es, en, pt, fr, zh
  phoneNumber: string | null;        // Teléfono de contacto
  
  // Perfil Personal
  profilePictureUrl: string | null;  // URL de foto de perfil (S3)
  bio: string | null;                // Biografía o descripción
  
  // Auditoría
  createdAt: Date;                   // Fecha de creación
  updatedAt: Date;                   // Última actualización
  deletedAt: Date | null;            // Soft delete (GDPR compliance)
}
```

### Validación de Campos

| Campo | Tipo | Validación | Ejemplo |
|-------|------|-----------|---------|
| `country` | string | Código ISO 2 caracteres | "MX", "AR", "BR" |
| `region` | string | 1-255 caracteres | "Jalisco", "Buenos Aires" |
| `timezone` | string | Zona horaria válida | "America/Mexico_City" |
| `herdSize` | number | Entero positivo | 100, 500, 1000 |
| `primarySpecies` | string | Nombre científico | "Bos taurus", "Sus scrofa" |
| `productiveCategory` | enum | dairy, beef, mixed, other | "dairy" |
| `preferredLanguage` | enum | es, en, pt, fr, zh | "es" |
| `phoneNumber` | string | Formato internacional | "+52 3311234567" |
| `bio` | string | 0-500 caracteres | "Ganadería familiar..." |

---

## Funcionalidades de Perfil

### 1. Ver Perfil

Permite al usuario visualizar su información actual:

```typescript
// Endpoint tRPC
profile.get: protectedProcedure.query(async ({ ctx }) => {
  const profile = await db.getUserProfile(ctx.user.id);
  if (!profile) throw new Error("Profile not found");
  return profile;
});
```

**Datos Mostrados:**
- Información personal (nombre, email, foto)
- Datos de operación ganadera (tamaño, especies, categoría)
- Ubicación (país, región, zona horaria)
- Preferencias (idioma, notificaciones)

### 2. Actualizar Perfil

Permite cambiar información del perfil:

```typescript
// Endpoint tRPC
profile.update: protectedProcedure
  .input(profileSchema.partial())
  .mutation(async ({ ctx, input }) => {
    await db.updateUserProfile(ctx.user.id, input);
    return { success: true };
  });
```

**Campos Actualizables:**
- Información geográfica (región, zona horaria)
- Datos ganaderos (tamaño, especies, categoría)
- Preferencias (idioma)
- Información personal (teléfono, bio)

### 3. Cambiar Foto de Perfil

Permite cargar una foto de perfil:

```typescript
// Endpoint tRPC
profile.uploadPhoto: protectedProcedure
  .input(z.object({ photoUrl: z.string().url() }))
  .mutation(async ({ ctx, input }) => {
    await db.updateUserProfile(ctx.user.id, {
      profilePictureUrl: input.photoUrl,
    });
    return { success: true };
  });
```

**Requisitos de Foto:**
- Formato: JPG, PNG, WebP
- Tamaño máximo: 5MB
- Dimensiones: 400x400 a 2000x2000 px
- Se almacena en S3

### 4. Cambiar Contraseña

Permite actualizar la contraseña:

```typescript
// Endpoint tRPC
profile.changePassword: protectedProcedure
  .input(changePasswordSchema)
  .mutation(async ({ ctx, input }) => {
    // Validar contraseña actual
    // Actualizar en Manus OAuth
    // Revocar todas las sesiones excepto la actual
    return { success: true };
  });
```

**Proceso:**
1. Validar contraseña actual
2. Validar nueva contraseña (requisitos)
3. Actualizar en Manus OAuth
4. Revocar sesiones anteriores
5. Mantener sesión actual activa

### 5. Eliminar Cuenta

Permite eliminar la cuenta (soft delete):

```typescript
// Endpoint tRPC
profile.delete: protectedProcedure
  .mutation(async ({ ctx }) => {
    // Soft delete del perfil
    await db.softDeleteUserProfile(ctx.user.id);
    // Notificar a Manus OAuth
    // Logout del usuario
    return { success: true };
  });
```

**Proceso de Eliminación:**
1. Marcar perfil como eliminado (deletedAt)
2. Anónimizar datos personales
3. Revocar todas las sesiones
4. Guardar datos en archivo de backup (GDPR)
5. Logout del usuario

---

## Pantallas de Gestión

### Pantalla 1: Perfil Principal

Muestra resumen de información del usuario:

```typescript
// app/(tabs)/profile/index.tsx
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile, isLoading } = trpc.profile.get.useQuery();

  if (isLoading) return <ActivityIndicator />;

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header con Foto */}
        <View className="items-center gap-4 mb-6">
          {profile?.profilePictureUrl ? (
            <Image
              source={{ uri: profile.profilePictureUrl }}
              className="w-24 h-24 rounded-full"
            />
          ) : (
            <View className="w-24 h-24 rounded-full bg-primary items-center justify-center">
              <Text className="text-4xl text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View className="items-center">
            <Text className="text-2xl font-bold text-foreground">
              {user?.name}
            </Text>
            <Text className="text-sm text-muted">
              {user?.email}
            </Text>
          </View>
        </View>

        {/* Información Ganadera */}
        <View className="gap-4 mb-6">
          <View className="bg-surface rounded-lg p-4">
            <Text className="text-sm text-muted mb-2">Tamaño del Lote</Text>
            <Text className="text-xl font-semibold text-foreground">
              {profile?.herdSize} animales
            </Text>
          </View>
          <View className="bg-surface rounded-lg p-4">
            <Text className="text-sm text-muted mb-2">Especie Principal</Text>
            <Text className="text-xl font-semibold text-foreground">
              {profile?.primarySpecies}
            </Text>
          </View>
          <View className="bg-surface rounded-lg p-4">
            <Text className="text-sm text-muted mb-2">Ubicación</Text>
            <Text className="text-xl font-semibold text-foreground">
              {profile?.region}, {profile?.country}
            </Text>
          </View>
        </View>

        {/* Botones de Acción */}
        <View className="gap-3">
          <TouchableOpacity
            className="bg-primary rounded-lg p-4"
            onPress={() => router.push("/profile/edit")}
          >
            <Text className="text-white font-semibold text-center">
              Editar Perfil
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-surface border border-border rounded-lg p-4"
            onPress={() => router.push("/profile/settings")}
          >
            <Text className="text-foreground font-semibold text-center">
              Configuración
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
```

### Pantalla 2: Editar Perfil

Permite actualizar información:

```typescript
// app/(tabs)/profile/edit.tsx
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Picker } from "react-native";
import { useRouter } from "expo-router";
import { trpc } from "@/lib/trpc";
import { ScreenContainer } from "@/components/screen-container";

export default function EditProfileScreen() {
  const router = useRouter();
  const { data: profile } = trpc.profile.get.useQuery();
  const updateMutation = trpc.profile.update.useMutation();

  const [formData, setFormData] = useState({
    region: profile?.region || "",
    herdSize: profile?.herdSize?.toString() || "",
    primarySpecies: profile?.primarySpecies || "",
    productiveCategory: profile?.productiveCategory || "mixed",
    preferredLanguage: profile?.preferredLanguage || "es",
    phoneNumber: profile?.phoneNumber || "",
    bio: profile?.bio || "",
  });

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({
        region: formData.region,
        herdSize: parseInt(formData.herdSize),
        primarySpecies: formData.primarySpecies,
        productiveCategory: formData.productiveCategory as any,
        preferredLanguage: formData.preferredLanguage as any,
        phoneNumber: formData.phoneNumber || undefined,
        bio: formData.bio || undefined,
      });
      router.back();
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-6">
        <View className="gap-4">
          {/* Region Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Región
            </Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground"
              value={formData.region}
              onChangeText={(text) => setFormData({ ...formData, region: text })}
              placeholder="Ej: Jalisco"
            />
          </View>

          {/* Herd Size Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Tamaño del Lote
            </Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground"
              value={formData.herdSize}
              onChangeText={(text) => setFormData({ ...formData, herdSize: text })}
              keyboardType="number-pad"
              placeholder="Número de animales"
            />
          </View>

          {/* Phone Number Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Teléfono (Opcional)
            </Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground"
              value={formData.phoneNumber}
              onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
              keyboardType="phone-pad"
              placeholder="+52 3311234567"
            />
          </View>

          {/* Bio Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Biografía (Opcional)
            </Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground"
              value={formData.bio}
              onChangeText={(text) => setFormData({ ...formData, bio: text })}
              placeholder="Cuéntanos sobre tu operación..."
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Language Selector */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Idioma Preferido
            </Text>
            <Picker
              selectedValue={formData.preferredLanguage}
              onValueChange={(value) => setFormData({ ...formData, preferredLanguage: value })}
            >
              <Picker.Item label="Español" value="es" />
              <Picker.Item label="English" value="en" />
              <Picker.Item label="Português" value="pt" />
              <Picker.Item label="Français" value="fr" />
              <Picker.Item label="中文" value="zh" />
            </Picker>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            className="bg-primary rounded-lg p-4 mt-6"
            onPress={handleSave}
            disabled={updateMutation.isPending}
          >
            <Text className="text-white font-semibold text-center">
              Guardar Cambios
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
```

### Pantalla 3: Configuración de Seguridad

Permite cambiar contraseña y gestionar sesiones:

```typescript
// app/(tabs)/profile/security.tsx
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from "react-native";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";

export default function SecurityScreen() {
  const { logout } = useAuth();
  const changePasswordMutation = trpc.profile.changePassword.useMutation();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);

  const handleChangePassword = async () => {
    if (formData.newPassword !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      });

      Alert.alert("Éxito", "Contraseña actualizada correctamente");
      setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cambiar contraseña");
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-6">
        <View className="gap-6">
          <View>
            <Text className="text-2xl font-bold text-foreground mb-2">
              Seguridad
            </Text>
            <Text className="text-sm text-muted">
              Gestiona tu contraseña y sesiones
            </Text>
          </View>

          {error && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error text-sm">{error}</Text>
            </View>
          )}

          {/* Change Password Section */}
          <View className="gap-4">
            <Text className="text-lg font-semibold text-foreground">
              Cambiar Contraseña
            </Text>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Contraseña Actual
              </Text>
              <TextInput
                className="border border-border rounded-lg p-3 text-foreground"
                value={formData.currentPassword}
                onChangeText={(text) => setFormData({ ...formData, currentPassword: text })}
                secureTextEntry
                placeholder="••••••••"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Nueva Contraseña
              </Text>
              <TextInput
                className="border border-border rounded-lg p-3 text-foreground"
                value={formData.newPassword}
                onChangeText={(text) => setFormData({ ...formData, newPassword: text })}
                secureTextEntry
                placeholder="••••••••"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Confirmar Nueva Contraseña
              </Text>
              <TextInput
                className="border border-border rounded-lg p-3 text-foreground"
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                secureTextEntry
                placeholder="••••••••"
              />
            </View>

            <TouchableOpacity
              className="bg-primary rounded-lg p-4"
              onPress={handleChangePassword}
              disabled={changePasswordMutation.isPending}
            >
              <Text className="text-white font-semibold text-center">
                Actualizar Contraseña
              </Text>
            </TouchableOpacity>
          </View>

          {/* Logout Section */}
          <View className="gap-4 pt-4 border-t border-border">
            <Text className="text-lg font-semibold text-foreground">
              Sesión
            </Text>
            <TouchableOpacity
              className="bg-error/10 border border-error rounded-lg p-4"
              onPress={logout}
            >
              <Text className="text-error font-semibold text-center">
                Cerrar Sesión
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
```

---

## Operaciones CRUD

### Create (Crear Perfil)

```typescript
export async function createUserProfile(data: InsertUserProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(userProfiles).values(data);
  return result.insertId;
}
```

### Read (Obtener Perfil)

```typescript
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
```

### Update (Actualizar Perfil)

```typescript
export async function updateUserProfile(
  userId: number,
  data: Partial<InsertUserProfile>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(userProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(userProfiles.userId, userId));
}
```

### Delete (Eliminar Perfil - Soft Delete)

```typescript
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

## Validación y Seguridad

### Esquema de Validación

```typescript
export const profileSchema = z.object({
  country: z.string().length(2, "Código de país inválido"),
  region: z.string().min(1, "Región requerida").max(255),
  herdSize: z.number().int().positive("Tamaño debe ser positivo"),
  primarySpecies: z.string().min(1, "Especie requerida"),
  secondarySpecies: z.array(z.string()).optional(),
  productiveCategory: z.enum(["dairy", "beef", "mixed", "other"]),
  preferredLanguage: z.enum(["es", "en", "pt", "fr", "zh"]),
  timezone: z.string().min(1, "Zona horaria requerida"),
  phoneNumber: z.string().regex(/^\+?[0-9\s\-()]{10,}$/, "Teléfono inválido").optional(),
  bio: z.string().max(500, "Bio muy larga").optional(),
});
```

### Protección de Datos Sensibles

```typescript
// No exponer información sensible
export function sanitizeProfile(profile: UserProfile) {
  return {
    id: profile.id,
    country: profile.country,
    region: profile.region,
    herdSize: profile.herdSize,
    primarySpecies: profile.primarySpecies,
    productiveCategory: profile.productiveCategory,
    preferredLanguage: profile.preferredLanguage,
    profilePictureUrl: profile.profilePictureUrl,
    bio: profile.bio,
    // No incluir: userId, phoneNumber, deletedAt
  };
}
```

---

## Caché y Sincronización

### Caché Local

```typescript
import AsyncStorage from "@react-native-async-storage/async-storage";

// Guardar perfil en caché
export async function cacheProfile(profile: UserProfile) {
  await AsyncStorage.setItem("profile_cache", JSON.stringify(profile));
}

// Obtener perfil del caché
export async function getCachedProfile(): Promise<UserProfile | null> {
  const cached = await AsyncStorage.getItem("profile_cache");
  return cached ? JSON.parse(cached) : null;
}

// Limpiar caché
export async function clearProfileCache() {
  await AsyncStorage.removeItem("profile_cache");
}
```

### Sincronización

```typescript
export function useProfileSync() {
  const { data: profile } = trpc.profile.get.useQuery();
  
  useEffect(() => {
    if (profile) {
      cacheProfile(profile);
    }
  }, [profile]);
  
  return profile;
}
```

---

## Experiencia Multilingüe

### Traducción de Etiquetas

```typescript
const PROFILE_LABELS = {
  es: {
    herdSize: "Tamaño del Lote",
    primarySpecies: "Especie Principal",
    region: "Región",
    phoneNumber: "Teléfono",
    bio: "Biografía",
  },
  en: {
    herdSize: "Herd Size",
    primarySpecies: "Primary Species",
    region: "Region",
    phoneNumber: "Phone Number",
    bio: "Biography",
  },
  // ... otros idiomas
};

export function getLabel(key: string, language: string) {
  return PROFILE_LABELS[language as keyof typeof PROFILE_LABELS]?.[key as any] || key;
}
```

### Adaptación de Formato

```typescript
// Formato de teléfono según país
export function formatPhoneNumber(phone: string, country: string): string {
  const formats: Record<string, string> = {
    MX: "+52 (XXXX) XXX-XXXX",
    AR: "+54 (XXX) XXXX-XXXX",
    BR: "+55 (XX) XXXXX-XXXX",
  };
  
  return formats[country] || phone;
}

// Zona horaria según país
export function getDefaultTimezone(country: string): string {
  const timezones: Record<string, string> = {
    MX: "America/Mexico_City",
    AR: "America/Argentina/Buenos_Aires",
    BR: "America/Sao_Paulo",
  };
  
  return timezones[country] || "UTC";
}
```

---

## Próximos Pasos

1. **Notificaciones** - Alertar cambios en perfil
2. **Auditoría** - Registrar modificaciones
3. **Exportación de Datos** - Permitir descargar información (GDPR)
4. **Integración Social** - Conectar con redes sociales
5. **Verificación de Email** - Validar cambios de email

---

**Última actualización**: 2026-02-10  
**Versión**: 1.0  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

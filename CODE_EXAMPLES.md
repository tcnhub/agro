# Ejemplos de Código y Componentes Reutilizables - Trígamo Zootécnico Universal

## Introducción

Este documento proporciona ejemplos de código listos para usar, componentes reutilizables y patrones comunes para implementar autenticación y gestión de perfiles en Trígamo Zootécnico Universal.

---

## Tabla de Contenidos

1. [Hooks Personalizados](#hooks-personalizados)
2. [Componentes de UI](#componentes-de-ui)
3. [Funciones Utilitarias](#funciones-utilitarias)
4. [Validadores](#validadores)
5. [Contextos y Providers](#contextos-y-providers)
6. [Ejemplos de Pantallas](#ejemplos-de-pantallas)

---

## Hooks Personalizados

### useAuthForm - Hook para Formularios de Autenticación

```typescript
// hooks/use-auth-form.ts
import { useState, useCallback } from "react";
import { z } from "zod";

interface UseAuthFormOptions<T> {
  schema: z.ZodSchema;
  onSubmit: (data: T) => Promise<void>;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export function useAuthForm<T>({
  schema,
  onSubmit,
  onSuccess,
  onError,
}: UseAuthFormOptions<T>) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const handleChange = useCallback((name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Limpiar error del campo
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }, [errors]);

  const handleSubmit = useCallback(async () => {
    setIsLoading(true);
    setGeneralError(null);

    try {
      // Validar datos
      const validatedData = schema.parse(formData);

      // Enviar datos
      await onSubmit(validatedData as T);

      // Limpiar formulario
      setFormData({});
      setErrors({});

      onSuccess?.();
    } catch (err) {
      if (err instanceof z.ZodError) {
        // Errores de validación
        const newErrors: Record<string, string> = {};
        err.errors.forEach((error) => {
          const path = error.path.join(".");
          newErrors[path] = error.message;
        });
        setErrors(newErrors);
      } else {
        // Error general
        const message = err instanceof Error ? err.message : "Error desconocido";
        setGeneralError(message);
        onError?.(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [formData, schema, onSubmit, onSuccess, onError]);

  return {
    formData,
    errors,
    isLoading,
    generalError,
    handleChange,
    handleSubmit,
    setFormData,
    setErrors,
    setGeneralError,
  };
}
```

### useProfileSync - Hook para Sincronizar Perfil

```typescript
// hooks/use-profile-sync.ts
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import AsyncStorage from "@react-native-async-storage/async-storage";

export function useProfileSync() {
  const { data: profile, isLoading, refetch } = trpc.profile.get.useQuery();
  const [isSyncing, setIsSyncing] = useState(false);

  // Sincronizar perfil con caché local
  useEffect(() => {
    if (profile && !isLoading) {
      cacheProfile(profile);
    }
  }, [profile, isLoading]);

  // Obtener perfil del caché si no hay conexión
  const getCachedProfile = async () => {
    try {
      const cached = await AsyncStorage.getItem("profile_cache");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  };

  // Sincronizar manualmente
  const sync = async () => {
    setIsSyncing(true);
    try {
      await refetch();
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    profile,
    isLoading,
    isSyncing,
    sync,
    getCachedProfile,
  };
}

async function cacheProfile(profile: any) {
  try {
    await AsyncStorage.setItem("profile_cache", JSON.stringify(profile));
  } catch (err) {
    console.error("Error caching profile:", err);
  }
}
```

### usePasswordStrength - Hook para Validar Fortaleza de Contraseña

```typescript
// hooks/use-password-strength.ts
import { useState, useCallback } from "react";

export interface PasswordStrength {
  score: number; // 0-4
  level: "weak" | "fair" | "good" | "strong" | "very-strong";
  feedback: string[];
  isValid: boolean;
}

export function usePasswordStrength() {
  const [strength, setStrength] = useState<PasswordStrength>({
    score: 0,
    level: "weak",
    feedback: [],
    isValid: false,
  });

  const checkStrength = useCallback((password: string): PasswordStrength => {
    const feedback: string[] = [];
    let score = 0;

    // Longitud
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    else feedback.push("Usa al menos 12 caracteres");

    // Mayúsculas
    if (/[A-Z]/.test(password)) score++;
    else feedback.push("Agrega mayúsculas");

    // Minúsculas
    if (/[a-z]/.test(password)) score++;
    else feedback.push("Agrega minúsculas");

    // Números
    if (/[0-9]/.test(password)) score++;
    else feedback.push("Agrega números");

    // Caracteres especiales
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
    else feedback.push("Agrega caracteres especiales");

    // Patrones débiles
    if (/(.)\1{2,}/.test(password)) {
      score = Math.max(0, score - 2);
      feedback.push("Evita caracteres repetidos");
    }

    // Secuencias
    if (/(?:012|123|234|345|456|567|678|789|890|abc|bcd|cde)/.test(password)) {
      score = Math.max(0, score - 1);
      feedback.push("Evita secuencias predecibles");
    }

    const levels: ("weak" | "fair" | "good" | "strong" | "very-strong")[] = [
      "weak",
      "fair",
      "good",
      "strong",
      "very-strong",
    ];

    const result: PasswordStrength = {
      score: Math.min(score, 4),
      level: levels[Math.min(score, 4)],
      feedback,
      isValid: score >= 3 && password.length >= 8,
    };

    setStrength(result);
    return result;
  }, []);

  return { strength, checkStrength };
}
```

---

## Componentes de UI

### FormInput - Componente de Input Reutilizable

```typescript
// components/form-input.tsx
import { View, Text, TextInput, TextInputProps } from "react-native";
import { cn } from "@/lib/utils";

interface FormInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  containerClassName?: string;
}

export function FormInput({
  label,
  error,
  hint,
  required,
  containerClassName,
  ...props
}: FormInputProps) {
  return (
    <View className={cn("gap-2", containerClassName)}>
      {label && (
        <View className="flex-row items-center gap-1">
          <Text className="text-sm font-semibold text-foreground">
            {label}
          </Text>
          {required && <Text className="text-error">*</Text>}
        </View>
      )}

      <TextInput
        className={cn(
          "border rounded-lg p-3 text-foreground",
          error ? "border-error" : "border-border"
        )}
        placeholderTextColor="#999"
        {...props}
      />

      {error && (
        <Text className="text-error text-xs">{error}</Text>
      )}

      {hint && !error && (
        <Text className="text-muted text-xs">{hint}</Text>
      )}
    </View>
  );
}
```

### PasswordStrengthIndicator - Indicador de Fortaleza

```typescript
// components/password-strength-indicator.tsx
import { View, Text } from "react-native";
import { PasswordStrength } from "@/hooks/use-password-strength";
import { cn } from "@/lib/utils";

interface PasswordStrengthIndicatorProps {
  strength: PasswordStrength;
}

export function PasswordStrengthIndicator({
  strength,
}: PasswordStrengthIndicatorProps) {
  const colors = {
    weak: "bg-error",
    fair: "bg-warning",
    good: "bg-warning",
    strong: "bg-success",
    "very-strong": "bg-success",
  };

  const labels = {
    weak: "Muy débil",
    fair: "Débil",
    good: "Buena",
    strong: "Fuerte",
    "very-strong": "Muy fuerte",
  };

  return (
    <View className="gap-2">
      {/* Barra de progreso */}
      <View className="h-2 bg-surface rounded-full overflow-hidden">
        <View
          className={cn(
            "h-full rounded-full transition-all",
            colors[strength.level]
          )}
          style={{ width: `${(strength.score / 4) * 100}%` }}
        />
      </View>

      {/* Etiqueta */}
      <View className="flex-row justify-between items-center">
        <Text className="text-xs font-semibold text-foreground">
          Fortaleza: {labels[strength.level]}
        </Text>
        <Text className="text-xs text-muted">
          {strength.score}/4
        </Text>
      </View>

      {/* Sugerencias */}
      {strength.feedback.length > 0 && (
        <View className="gap-1">
          {strength.feedback.map((item, idx) => (
            <Text key={idx} className="text-xs text-muted">
              • {item}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}
```

### AuthButton - Botón de Autenticación

```typescript
// components/auth-button.tsx
import { TouchableOpacity, Text, ActivityIndicator } from "react-native";
import { cn } from "@/lib/utils";

interface AuthButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
}

export function AuthButton({
  title,
  onPress,
  isLoading,
  disabled,
  variant = "primary",
}: AuthButtonProps) {
  const variantClasses = {
    primary: "bg-primary",
    secondary: "bg-surface border border-border",
    danger: "bg-error",
  };

  const textClasses = {
    primary: "text-white",
    secondary: "text-foreground",
    danger: "text-white",
  };

  return (
    <TouchableOpacity
      className={cn(
        "rounded-lg p-4 items-center",
        variantClasses[variant],
        (isLoading || disabled) && "opacity-50"
      )}
      onPress={onPress}
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === "secondary" ? "#000" : "#fff"} />
      ) : (
        <Text className={cn("font-semibold", textClasses[variant])}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
```

---

## Funciones Utilitarias

### formatPhoneNumber - Formatear Número de Teléfono

```typescript
// lib/format-phone.ts
export function formatPhoneNumber(phone: string, country: string): string {
  // Remover caracteres no numéricos
  const cleaned = phone.replace(/\D/g, "");

  const formats: Record<string, (num: string) => string> = {
    MX: (num) => {
      if (num.length === 10) {
        return `+52 (${num.slice(0, 3)}) ${num.slice(3, 6)}-${num.slice(6)}`;
      }
      return `+52 ${num}`;
    },
    AR: (num) => {
      if (num.length === 10) {
        return `+54 (${num.slice(0, 2)}) ${num.slice(2, 6)}-${num.slice(6)}`;
      }
      return `+54 ${num}`;
    },
    BR: (num) => {
      if (num.length === 11) {
        return `+55 (${num.slice(0, 2)}) ${num.slice(2, 7)}-${num.slice(7)}`;
      }
      return `+55 ${num}`;
    },
  };

  const formatter = formats[country];
  return formatter ? formatter(cleaned) : `+${cleaned}`;
}

export function validatePhoneNumber(phone: string, country: string): boolean {
  const cleaned = phone.replace(/\D/g, "");

  const lengths: Record<string, number[]> = {
    MX: [10, 12],
    AR: [10, 12],
    BR: [11, 13],
  };

  const validLengths = lengths[country] || [10, 12];
  return validLengths.includes(cleaned.length);
}
```

### getCountryInfo - Obtener Información del País

```typescript
// lib/country-info.ts
export interface CountryInfo {
  code: string;
  name: string;
  timezone: string;
  language: string;
  currency: string;
  phonePrefix: string;
}

const COUNTRIES: Record<string, CountryInfo> = {
  MX: {
    code: "MX",
    name: "México",
    timezone: "America/Mexico_City",
    language: "es",
    currency: "MXN",
    phonePrefix: "+52",
  },
  AR: {
    code: "AR",
    name: "Argentina",
    timezone: "America/Argentina/Buenos_Aires",
    language: "es",
    currency: "ARS",
    phonePrefix: "+54",
  },
  BR: {
    code: "BR",
    name: "Brasil",
    timezone: "America/Sao_Paulo",
    language: "pt",
    currency: "BRL",
    phonePrefix: "+55",
  },
  CO: {
    code: "CO",
    name: "Colombia",
    timezone: "America/Bogota",
    language: "es",
    currency: "COP",
    phonePrefix: "+57",
  },
  PE: {
    code: "PE",
    name: "Perú",
    timezone: "America/Lima",
    language: "es",
    currency: "PEN",
    phonePrefix: "+51",
  },
};

export function getCountryInfo(code: string): CountryInfo | null {
  return COUNTRIES[code] || null;
}

export function getAllCountries(): CountryInfo[] {
  return Object.values(COUNTRIES);
}
```

---

## Validadores

### Validador de Email

```typescript
// lib/validators.ts
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isDisposableEmail(email: string): boolean {
  const disposableDomains = [
    "tempmail.com",
    "guerrillamail.com",
    "mailinator.com",
    "10minutemail.com",
  ];

  const domain = email.split("@")[1];
  return disposableDomains.includes(domain);
}
```

### Validador de Contraseña

```typescript
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Mínimo 8 caracteres");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Debe contener mayúscula");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Debe contener minúscula");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Debe contener número");
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push("Debe contener carácter especial");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
```

---

## Contextos y Providers

### AuthContext - Contexto de Autenticación

```typescript
// lib/auth-context.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth as useManuAuth } from "@/hooks/use-auth";

interface AuthContextType {
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  profile: any;
  profileLoading: boolean;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, loading } = useManuAuth();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const refreshProfile = async () => {
    if (!isAuthenticated) return;

    setProfileLoading(true);
    try {
      // Aquí iría la llamada a la API para obtener el perfil
      // const response = await trpc.profile.get.query();
      // setProfile(response);
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && !loading) {
      refreshProfile();
    }
  }, [isAuthenticated, loading]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading: loading,
        profile,
        profileLoading,
        logout: async () => {
          // Implementar logout
        },
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}
```

---

## Ejemplos de Pantallas

### Pantalla de Login Completa

```typescript
// app/auth/login-complete.tsx
import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { FormInput } from "@/components/form-input";
import { AuthButton } from "@/components/auth-button";
import { useAuthForm } from "@/hooks/use-auth-form";
import { loginSchema } from "@/server/schemas";

export default function LoginCompleteScreen() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const { formData, errors, isLoading, generalError, handleChange, handleSubmit } =
    useAuthForm({
      schema: loginSchema,
      onSubmit: async (data) => {
        // Aquí iría la lógica de login
        console.log("Logging in with:", data);
        router.replace("/(tabs)");
      },
      onSuccess: () => {
        Alert.alert("Éxito", "Sesión iniciada correctamente");
      },
      onError: (error) => {
        Alert.alert("Error", error);
      },
    });

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-6">
        <View className="gap-6">
          {/* Header */}
          <View className="items-center gap-2 mb-4">
            <Text className="text-4xl font-bold text-foreground">
              Bienvenido
            </Text>
            <Text className="text-base text-muted">
              Inicia sesión en tu cuenta
            </Text>
          </View>

          {/* Error General */}
          {generalError && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error text-sm">{generalError}</Text>
            </View>
          )}

          {/* Email Input */}
          <FormInput
            label="Email"
            placeholder="tu@email.com"
            value={formData.email || ""}
            onChangeText={(text) => handleChange("email", text)}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            required
          />

          {/* Password Input */}
          <FormInput
            label="Contraseña"
            placeholder="••••••••"
            value={formData.password || ""}
            onChangeText={(text) => handleChange("password", text)}
            error={errors.password}
            secureTextEntry={!showPassword}
            required
          />

          {/* Forgot Password Link */}
          <TouchableOpacity
            onPress={() => router.push("/auth/forgot-password")}
          >
            <Text className="text-primary text-sm">
              ¿Olvidaste tu contraseña?
            </Text>
          </TouchableOpacity>

          {/* Login Button */}
          <AuthButton
            title="Iniciar Sesión"
            onPress={handleSubmit}
            isLoading={isLoading}
          />

          {/* Sign Up Link */}
          <View className="flex-row justify-center gap-2">
            <Text className="text-muted">¿No tienes cuenta?</Text>
            <TouchableOpacity
              onPress={() => router.push("/auth/register")}
            >
              <Text className="text-primary font-semibold">
                Crear Cuenta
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

**Última actualización**: 2026-02-10  
**Versión**: 1.0  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

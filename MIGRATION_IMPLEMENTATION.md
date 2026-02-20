# Guía de Implementación de Migraciones - Paso a Paso

## Descripción General

Esta guía proporciona instrucciones prácticas y automatizadas para integrar el esquema del Trígamo Zootécnico en la base de datos existente. Incluye scripts listos para ejecutar y comandos verificados.

---

## Fase 1: Preparación (5 minutos)

### 1.1 Verificar Estado Actual

```bash
# Navegar al directorio del proyecto
cd /home/ubuntu/trigamo-zootecnico-universal

# Verificar que el proyecto existe
ls -la | grep -E "drizzle|server|package.json"

# Verificar versión de Node
node --version  # Debe ser v18+

# Verificar pnpm
pnpm --version  # Debe ser 9.12.0+
```

### 1.2 Revisar Archivos Clave

```bash
# Verificar esquema existente
wc -l drizzle/schema.ts
# Debe mostrar ~30 líneas (solo tabla users)

# Verificar esquema del Trígamo
wc -l drizzle/schema_trigamo.ts
# Debe mostrar ~600+ líneas

# Verificar funciones de BD
wc -l server/db_trigamo.ts
# Debe mostrar ~500+ líneas
```

---

## Fase 2: Consolidación del Esquema (10 minutos)

### Opción A: Consolidación Manual (Recomendado para Principiantes)

#### Paso 1: Abrir el archivo schema.ts

```bash
nano drizzle/schema.ts
```

#### Paso 2: Copiar Importaciones

Del archivo `schema_trigamo.ts`, copia todas las importaciones EXCEPTO las que ya están:

**Antes (schema.ts actual):**
```typescript
import { int, varchar, text, timestamp, mysqlTable, mysqlEnum } from "drizzle-orm/mysql-core";
```

**Después (agregar estas importaciones):**
```typescript
import {
  int,
  varchar,
  text,
  timestamp,
  boolean,
  decimal,
  date,
  time,
  json,
  mysqlTable,
  mysqlEnum,
  index,
  foreignKey,
  unique,
} from "drizzle-orm/mysql-core";
```

#### Paso 3: Copiar Definiciones de Tablas

Copia todas las definiciones de tablas de `schema_trigamo.ts` (desde `export const userProfiles...` hasta antes de `// TYPE EXPORTS`).

Inserta después de la tabla `users` y antes del comentario `// TODO: Add your tables here`:

```typescript
// ============================================================================
// USERS & PROFILE TABLES
// ============================================================================

export const userProfiles = mysqlTable(
  "user_profiles",
  {
    // ... copiar contenido completo de schema_trigamo.ts
  }
);

// ... copiar todas las otras tablas
```

#### Paso 4: Copiar Exportaciones de Tipos

Copia todas las líneas `export type` de `schema_trigamo.ts` y agrégalas al final de `schema.ts`:

```typescript
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

export type Animal = typeof animals.$inferSelect;
export type InsertAnimal = typeof animals.$inferInsert;

// ... copiar todas las exportaciones de tipos
```

#### Paso 5: Guardar y Salir

```bash
# En nano: Ctrl+X, luego Y, luego Enter
```

### Opción B: Consolidación Automatizada (Recomendado para Expertos)

```bash
# Crear script de consolidación
cat > /tmp/consolidate_schema.sh << 'EOF'
#!/bin/bash

# Directorio del proyecto
PROJECT_DIR="/home/ubuntu/trigamo-zootecnico-universal"
cd "$PROJECT_DIR"

# Crear backup
cp drizzle/schema.ts drizzle/schema.ts.backup
echo "✓ Backup creado: drizzle/schema.ts.backup"

# Extraer importaciones de schema_trigamo.ts
IMPORTS=$(grep "^import" drizzle/schema_trigamo.ts | head -1)

# Extraer tablas y tipos de schema_trigamo.ts
TABLES=$(sed -n '/^export const userProfiles/,/^\/\/ ============================================================================$/p' drizzle/schema_trigamo.ts | head -n -1)

TYPES=$(sed -n '/^export type UserProfile/,$p' drizzle/schema_trigamo.ts)

# Crear nuevo schema.ts consolidado
cat > drizzle/schema_consolidated.ts << 'SCHEMA'
import {
  int,
  varchar,
  text,
  timestamp,
  boolean,
  decimal,
  date,
  time,
  json,
  mysqlTable,
  mysqlEnum,
  index,
  foreignKey,
  unique,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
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

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

SCHEMA

# Agregar tablas del Trígamo
cat drizzle/schema_trigamo.ts | sed -n '/^export const userProfiles/,/^export type UserProfile/p' | head -n -1 >> drizzle/schema_consolidated.ts

# Agregar tipos
cat drizzle/schema_trigamo.ts | sed -n '/^export type UserProfile/,$p' >> drizzle/schema_consolidated.ts

# Reemplazar archivo original
mv drizzle/schema_consolidated.ts drizzle/schema.ts

echo "✓ Esquema consolidado exitosamente"
echo "✓ Total de tablas: $(grep -c "mysqlTable" drizzle/schema.ts)"
echo "✓ Total de tipos: $(grep -c "export type" drizzle/schema.ts)"
EOF

chmod +x /tmp/consolidate_schema.sh
/tmp/consolidate_schema.sh
```

### Verificación de Consolidación

```bash
# Verificar que el archivo se consolidó correctamente
echo "=== Verificación de Consolidación ==="

# Contar tablas
echo "Tablas en schema.ts: $(grep -c "mysqlTable" drizzle/schema.ts)"

# Contar tipos
echo "Tipos exportados: $(grep -c "export type" drizzle/schema.ts)"

# Verificar sintaxis
pnpm check 2>&1 | head -20
```

---

## Fase 3: Generación de Migraciones (5 minutos)

### 3.1 Configurar drizzle.config.ts

Verifica que el archivo existe:

```bash
# Ver configuración actual
cat drizzle.config.ts
```

Si no existe, créalo:

```bash
cat > drizzle.config.ts << 'EOF'
import type { Config } from "drizzle-kit";

export default {
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  driver: "mysql2",
  dbCredentials: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306"),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "trigamo_zootecnico",
  },
} satisfies Config;
EOF

echo "✓ drizzle.config.ts creado"
```

### 3.2 Generar Migraciones

```bash
# Generar migraciones
pnpm drizzle-kit generate

# Output esperado:
# ✓ Generated migrations in drizzle/migrations
# ✓ Created migration file: drizzle/migrations/0001_initial_schema.sql
```

### 3.3 Verificar Archivo de Migración

```bash
# Listar migraciones generadas
ls -lh drizzle/migrations/

# Ver primeras líneas del SQL
head -50 drizzle/migrations/*.sql

# Contar número de CREATE TABLE
grep -c "CREATE TABLE" drizzle/migrations/*.sql
# Debe mostrar: 19 (no incluye tabla users que ya existe)
```

---

## Fase 4: Ejecutar Migraciones (5 minutos)

### 4.1 Crear Backup de Base de Datos

```bash
# Para MySQL
BACKUP_FILE="/tmp/trigamo_backup_$(date +%Y%m%d_%H%M%S).sql"
mysqldump -u root -p trigamo_zootecnico > "$BACKUP_FILE"
echo "✓ Backup creado: $BACKUP_FILE"

# Para PostgreSQL
# pg_dump trigamo_zootecnico > "$BACKUP_FILE"
```

### 4.2 Ejecutar Migraciones

```bash
# Ejecutar migraciones
pnpm db:push

# Output esperado:
# ✓ Migrations pushed successfully
# ✓ 19 tables created
```

### 4.3 Verificar Ejecución

```bash
# Conectar a la base de datos y verificar tablas
mysql -u root -p trigamo_zootecnico << 'SQL'
-- Contar tablas
SELECT COUNT(*) as total_tables FROM information_schema.tables 
WHERE table_schema = 'trigamo_zootecnico';

-- Listar tablas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'trigamo_zootecnico' 
ORDER BY table_name;

-- Ver estructura de una tabla
DESCRIBE animals;
SQL
```

---

## Fase 5: Consolidar Funciones de Base de Datos (10 minutos)

### 5.1 Consolidación Manual

```bash
# Abrir server/db.ts
nano server/db.ts

# Copiar todas las funciones de server/db_trigamo.ts
# Agregar al final de server/db.ts
```

### 5.2 Consolidación Automatizada

```bash
# Crear script de consolidación
cat > /tmp/consolidate_db.sh << 'EOF'
#!/bin/bash

PROJECT_DIR="/home/ubuntu/trigamo-zootecnico-universal"
cd "$PROJECT_DIR"

# Backup
cp server/db.ts server/db.ts.backup
echo "✓ Backup creado: server/db.ts.backup"

# Extraer funciones de db_trigamo.ts (después de imports)
FUNCTIONS=$(sed -n '/^\/\/ ============================================================================$/,/$/ p' server/db_trigamo.ts)

# Agregar funciones a db.ts
echo "" >> server/db.ts
echo "$FUNCTIONS" >> server/db.ts

echo "✓ Funciones consolidadas en server/db.ts"
EOF

chmod +x /tmp/consolidate_db.sh
/tmp/consolidate_db.sh
```

### 5.3 Actualizar Imports en server/db.ts

```bash
# Abrir server/db.ts y agregar imports al inicio
nano server/db.ts

# Agregar estas líneas después de los imports existentes:
# import {
#   userProfiles,
#   animals,
#   estralCycles,
#   ... (todos los tipos)
# } from "../drizzle/schema";
```

---

## Fase 6: Validación (10 minutos)

### 6.1 Verificar Compilación

```bash
# Verificar que no hay errores de TypeScript
pnpm check

# Debe mostrar: ✓ No errors
```

### 6.2 Verificar Estructura de Base de Datos

```bash
# Script de validación completa
mysql -u root -p trigamo_zootecnico << 'SQL'
-- 1. Contar tablas
SELECT 'Total de tablas:' as check_name, COUNT(*) as result 
FROM information_schema.tables 
WHERE table_schema = 'trigamo_zootecnico';

-- 2. Listar todas las tablas
SELECT 'Tablas creadas:' as check_name, GROUP_CONCAT(table_name) as result
FROM information_schema.tables 
WHERE table_schema = 'trigamo_zootecnico' 
ORDER BY table_name;

-- 3. Contar índices
SELECT 'Total de índices:' as check_name, COUNT(*) as result
FROM information_schema.statistics 
WHERE table_schema = 'trigamo_zootecnico';

-- 4. Contar constraints
SELECT 'Total de constraints:' as check_name, COUNT(*) as result
FROM information_schema.table_constraints 
WHERE table_schema = 'trigamo_zootecnico';

-- 5. Verificar que animals tiene columnas correctas
SELECT 'Columnas en animals:' as check_name, GROUP_CONCAT(column_name) as result
FROM information_schema.columns 
WHERE table_schema = 'trigamo_zootecnico' AND table_name = 'animals';
SQL
```

### 6.3 Prueba de Conexión desde Aplicación

```bash
# Crear archivo de prueba
cat > /tmp/test_connection.ts << 'EOF'
import { getDb } from "@/server/db";
import { animals } from "@/drizzle/schema";

async function testConnection() {
  try {
    const db = await getDb();
    if (!db) {
      console.error("❌ Database connection failed");
      process.exit(1);
    }
    
    // Intentar consultar tabla animals
    const result = await db.select().from(animals).limit(1);
    console.log("✅ Database connection successful");
    console.log("✅ Can query animals table");
    console.log("✅ Total animals:", result.length);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

testConnection();
EOF

# Ejecutar prueba (desde el directorio del proyecto)
# npx ts-node /tmp/test_connection.ts
```

---

## Fase 7: Limpieza y Finalización (5 minutos)

### 7.1 Limpiar Archivos Temporales

```bash
# Eliminar archivo schema_trigamo.ts (ya está consolidado)
# Opcionalmente, puedes mantenerlo como referencia
# rm drizzle/schema_trigamo.ts

# Eliminar archivo db_trigamo.ts (ya está consolidado)
# rm server/db_trigamo.ts

# Limpiar backups si todo está bien
# rm drizzle/schema.ts.backup server/db.ts.backup
```

### 7.2 Actualizar TODO

```bash
# Marcar tareas como completadas en todo.md
# - [x] Integrar esquema de BD
# - [x] Ejecutar migraciones
# - [x] Validar estructura
```

### 7.3 Guardar Checkpoint

```bash
# Guardar estado actual
git add -A
git commit -m "feat: Integrate Trigamo database schema and run migrations"

# O usar el sistema de checkpoints del proyecto
# webdev_save_checkpoint
```

---

## Script Completo Automatizado

Si prefieres ejecutar todo de una vez:

```bash
#!/bin/bash
# Script completo de integración

set -e  # Salir si hay error

PROJECT_DIR="/home/ubuntu/trigamo-zootecnico-universal"
cd "$PROJECT_DIR"

echo "🚀 Iniciando integración de base de datos del Trígamo Zootécnico..."

# Fase 1: Verificación
echo "📋 Fase 1: Verificación..."
node --version
pnpm --version

# Fase 2: Consolidación de esquema
echo "🔄 Fase 2: Consolidando esquema..."
cp drizzle/schema.ts drizzle/schema.ts.backup

# Aquí iría la lógica de consolidación
# (ver script anterior)

# Fase 3: Generar migraciones
echo "📝 Fase 3: Generando migraciones..."
pnpm drizzle-kit generate

# Fase 4: Ejecutar migraciones
echo "⚡ Fase 4: Ejecutando migraciones..."
pnpm db:push

# Fase 5: Consolidar funciones
echo "🔧 Fase 5: Consolidando funciones de BD..."
cp server/db.ts server/db.ts.backup

# Aquí iría la lógica de consolidación
# (ver script anterior)

# Fase 6: Validación
echo "✅ Fase 6: Validando..."
pnpm check

echo "✅ ¡Integración completada exitosamente!"
echo "📊 Resumen:"
echo "   - Tablas creadas: $(mysql -u root -p trigamo_zootecnico -e 'SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=\"trigamo_zootecnico\";' | tail -1)"
echo "   - Errores de TypeScript: $(pnpm check 2>&1 | grep -c 'error' || echo '0')"
```

---

## Checklist de Verificación Final

```bash
# Ejecutar este checklist para confirmar que todo está bien

echo "=== CHECKLIST DE VERIFICACIÓN FINAL ==="
echo ""

# 1. Verificar esquema consolidado
echo "1. Esquema consolidado:"
echo "   Tablas: $(grep -c 'mysqlTable' drizzle/schema.ts) (debe ser 20)"
echo "   Tipos: $(grep -c 'export type' drizzle/schema.ts) (debe ser 20)"
echo ""

# 2. Verificar base de datos
echo "2. Base de datos:"
echo "   Tablas en BD: $(mysql -u root -p trigamo_zootecnico -e 'SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=\"trigamo_zootecnico\";' | tail -1) (debe ser 20)"
echo ""

# 3. Verificar compilación
echo "3. Compilación TypeScript:"
if pnpm check 2>&1 | grep -q "No errors"; then
  echo "   ✅ Sin errores"
else
  echo "   ❌ Hay errores"
fi
echo ""

# 4. Verificar funciones de BD
echo "4. Funciones de BD consolidadas:"
echo "   Funciones: $(grep -c '^export async function' server/db.ts) (debe ser 30+)"
echo ""

echo "=== FIN DEL CHECKLIST ==="
```

---

## Troubleshooting Rápido

| Problema | Solución |
|----------|----------|
| "Cannot find module drizzle-orm" | `pnpm install drizzle-orm drizzle-kit` |
| "Database connection failed" | Verificar `DATABASE_URL` en `.env` |
| "Migration already applied" | `pnpm drizzle-kit status` |
| "Foreign key constraint fails" | Verificar orden de creación de tablas |
| "TypeScript errors after merge" | `pnpm check` y revisar imports |

---

**Última actualización**: 2026-02-10  
**Versión**: 1.0  
**Tiempo estimado**: 30-45 minutos  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

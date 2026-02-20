# Guía de Integración de Base de Datos - Trígamo Zootécnico Universal

## Introducción

Esta guía proporciona instrucciones paso a paso para integrar el esquema completo del Trígamo Zootécnico en la base de datos del proyecto. El proceso incluye la consolidación del esquema, generación de migraciones y validación de la estructura.

---

## Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Paso 1: Preparar el Entorno](#paso-1-preparar-el-entorno)
3. [Paso 2: Integrar el Esquema](#paso-2-integrar-el-esquema)
4. [Paso 3: Generar Migraciones](#paso-3-generar-migraciones)
5. [Paso 4: Revisar Migraciones](#paso-4-revisar-migraciones)
6. [Paso 5: Ejecutar Migraciones](#paso-5-ejecutar-migraciones)
7. [Paso 6: Validar la Integración](#paso-6-validar-la-integración)
8. [Paso 7: Actualizar Funciones de Base de Datos](#paso-7-actualizar-funciones-de-base-de-datos)
9. [Troubleshooting](#troubleshooting)

---

## Requisitos Previos

Antes de comenzar, asegúrate de que:

- ✅ Node.js 18+ instalado
- ✅ pnpm 9.12.0+ instalado
- ✅ Proyecto Expo inicializado (`trigamo-zootecnico-universal`)
- ✅ Base de datos PostgreSQL o MySQL configurada
- ✅ Variables de entorno `.env` configuradas con credenciales de BD
- ✅ Servidor de desarrollo ejecutándose (`pnpm dev`)

### Verificar Requisitos

```bash
# Verificar Node.js
node --version  # Debe ser v18+

# Verificar pnpm
pnpm --version  # Debe ser 9.12.0+

# Verificar proyecto
cd /home/ubuntu/trigamo-zootecnico-universal
ls -la drizzle/schema.ts  # Debe existir
```

---

## Paso 1: Preparar el Entorno

### 1.1 Verificar Configuración de Base de Datos

Asegúrate de que las variables de entorno están configuradas correctamente:

```bash
# Abrir archivo .env
cat .env | grep DATABASE

# Debe mostrar algo como:
# DATABASE_URL=postgresql://user:password@localhost:5432/trigamo_zootecnico
# o
# DATABASE_URL=mysql://user:password@localhost:3306/trigamo_zootecnico
```

### 1.2 Crear Base de Datos (si no existe)

**Para PostgreSQL:**
```bash
psql -U postgres
CREATE DATABASE trigamo_zootecnico;
\q
```

**Para MySQL:**
```bash
mysql -u root -p
CREATE DATABASE trigamo_zootecnico CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 1.3 Instalar Dependencias

```bash
# Instalar dependencias de Drizzle si no están presentes
pnpm install drizzle-orm drizzle-kit -D

# Verificar instalación
pnpm list | grep drizzle
```

---

## Paso 2: Integrar el Esquema

### 2.1 Consolidar Tablas en Archivo Principal

El esquema actual está dividido en dos archivos:
- `drizzle/schema.ts` - Tabla de usuarios (existente)
- `drizzle/schema_trigamo.ts` - 19 tablas del Trígamo (nuevo)

**Opción A: Fusionar Manualmente (Recomendado)**

1. Abrir `drizzle/schema.ts`
2. Copiar todas las importaciones de `schema_trigamo.ts` (excepto las de usuarios)
3. Copiar todas las definiciones de tablas de `schema_trigamo.ts`
4. Copiar todas las exportaciones de tipos de `schema_trigamo.ts`

**Opción B: Usar Script de Fusión**

```bash
# Crear script de fusión
cat > /tmp/merge_schemas.js << 'EOF'
const fs = require('fs');

// Leer esquemas
const existingSchema = fs.readFileSync('drizzle/schema.ts', 'utf8');
const trigamoSchema = fs.readFileSync('drizzle/schema_trigamo.ts', 'utf8');

// Extraer solo las tablas (sin imports ni users)
const trigamoTables = trigamoSchema
  .split('// ============================================================================')[1]
  .split('// ============================================================================')[0];

// Extraer tipos
const trigamoTypes = trigamoSchema
  .split('// ============================================================================\n// TYPE EXPORTS')[1];

// Combinar
const merged = existingSchema
  .replace('// TODO: Add your tables here', trigamoTables + '\n// TODO: Add your tables here')
  .replace('export type InsertUser = typeof users.$inferInsert;', 
    'export type InsertUser = typeof users.$inferInsert;\n' + trigamoTypes);

// Escribir resultado
fs.writeFileSync('drizzle/schema.ts', merged);
console.log('✓ Esquemas fusionados exitosamente');
EOF

node /tmp/merge_schemas.js
```

### 2.2 Verificar Integración Manual

Si fusionaste manualmente, verifica que `drizzle/schema.ts` contenga:

```bash
# Contar tablas
grep -c "mysqlTable\|pgTable" drizzle/schema.ts
# Debe mostrar: 20 (1 users + 19 del Trígamo)

# Verificar tipos exportados
grep "export type Insert" drizzle/schema.ts | wc -l
# Debe mostrar: 20
```

### 2.3 Actualizar Importaciones

Asegúrate de que las importaciones en `drizzle/schema.ts` incluyan todos los tipos necesarios:

```typescript
// Debe incluir:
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
  mysqlTable,      // o pgTable si usas PostgreSQL
  mysqlEnum,       // o pgEnum
  index,
  foreignKey,
  unique,
} from "drizzle-orm/mysql-core";  // o /postgres-core
```

---

## Paso 3: Generar Migraciones

### 3.1 Configurar drizzle.config.ts

Verifica que `drizzle.config.ts` existe y está configurado correctamente:

```bash
cat drizzle.config.ts
```

Debe contener:

```typescript
import type { Config } from "drizzle-kit";

export default {
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  driver: "mysql2",  // o "pg" para PostgreSQL
  dbCredentials: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306"),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "trigamo_zootecnico",
  },
} satisfies Config;
```

### 3.2 Generar Migraciones

```bash
# Generar migraciones basadas en cambios de esquema
pnpm drizzle-kit generate

# Output esperado:
# ✓ Generated migrations in drizzle/migrations
# ✓ Created migration file: drizzle/migrations/0001_initial_schema.sql
```

### 3.3 Revisar Archivos Generados

```bash
# Listar migraciones
ls -lh drizzle/migrations/

# Ver contenido de la migración
cat drizzle/migrations/*.sql | head -100
```

---

## Paso 4: Revisar Migraciones

### 4.1 Inspeccionar SQL Generado

Abre el archivo SQL generado y verifica:

```bash
# Abrir en editor
nano drizzle/migrations/0001_initial_schema.sql
```

**Checklist de Validación:**

- ✅ Tabla `users` no se recrea (solo si es nueva)
- ✅ 19 nuevas tablas se crean
- ✅ Índices se crean en campos frecuentes
- ✅ Constraints de unicidad están presentes
- ✅ Tipos ENUM están definidos correctamente
- ✅ Tipos JSON están soportados

### 4.2 Verificar Relaciones

Busca `FOREIGN KEY` en el SQL:

```bash
grep -i "FOREIGN KEY" drizzle/migrations/*.sql
```

Debe mostrar relaciones entre:
- `animals` → `users` (userId)
- `estralCycles` → `animals` (animalId)
- `inseminations` → `animals` (animalId)
- `pregnancies` → `animals` (animalId)
- Y otras relaciones documentadas

### 4.3 Validar Tipos de Datos

Verifica que los tipos de datos sean correctos:

```bash
# Buscar decimales (para medidas)
grep -i "DECIMAL" drizzle/migrations/*.sql

# Buscar JSON
grep -i "JSON" drizzle/migrations/*.sql

# Buscar ENUM
grep -i "ENUM" drizzle/migrations/*.sql
```

---

## Paso 5: Ejecutar Migraciones

### 5.1 Crear Backup de Base de Datos (Recomendado)

**Para PostgreSQL:**
```bash
pg_dump trigamo_zootecnico > /tmp/trigamo_backup_$(date +%Y%m%d_%H%M%S).sql
```

**Para MySQL:**
```bash
mysqldump -u root -p trigamo_zootecnico > /tmp/trigamo_backup_$(date +%Y%m%d_%H%M%S).sql
```

### 5.2 Ejecutar Migraciones

```bash
# Ejecutar todas las migraciones pendientes
pnpm db:push

# Output esperado:
# ✓ Migrations pushed successfully
# ✓ 19 tables created
# ✓ Indexes created
```

### 5.3 Verificar Ejecución

```bash
# Conectar a la base de datos
# Para PostgreSQL:
psql trigamo_zootecnico

# Para MySQL:
mysql -u root -p trigamo_zootecnico

# Listar tablas
SHOW TABLES;
# Debe mostrar 20 tablas (1 users + 19 del Trígamo)

# Ver estructura de una tabla
DESCRIBE animals;
# o
\d animals;

# Salir
\q
# o
EXIT;
```

---

## Paso 6: Validar la Integración

### 6.1 Verificar Estructura de Tablas

```bash
# Script de validación
cat > /tmp/validate_schema.sql << 'EOF'
-- Contar tablas
SELECT COUNT(*) as total_tables FROM information_schema.tables 
WHERE table_schema = 'trigamo_zootecnico';

-- Listar todas las tablas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'trigamo_zootecnico' 
ORDER BY table_name;

-- Verificar índices
SELECT table_name, index_name FROM information_schema.statistics 
WHERE table_schema = 'trigamo_zootecnico' 
GROUP BY table_name, index_name;

-- Verificar constraints
SELECT table_name, constraint_name, constraint_type FROM information_schema.table_constraints 
WHERE table_schema = 'trigamo_zootecnico';
EOF

# Ejecutar validación
mysql -u root -p trigamo_zootecnico < /tmp/validate_schema.sql
```

### 6.2 Verificar Relaciones

```bash
# Verificar foreign keys
SELECT CONSTRAINT_NAME, TABLE_NAME, REFERENCED_TABLE_NAME 
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'trigamo_zootecnico' 
AND REFERENCED_TABLE_NAME IS NOT NULL;
```

### 6.3 Probar Conexión desde Aplicación

```bash
# Crear archivo de prueba
cat > /tmp/test_db.ts << 'EOF'
import { getDb } from "@/server/db";
import { animals } from "@/drizzle/schema";

async function testConnection() {
  try {
    const db = await getDb();
    if (!db) {
      console.error("❌ Database connection failed");
      return;
    }
    
    const result = await db.select().from(animals).limit(1);
    console.log("✅ Database connection successful");
    console.log("✅ Can query animals table");
    console.log("Result:", result);
  } catch (error) {
    console.error("❌ Error:", error);
  }
}

testConnection();
EOF

# Ejecutar prueba (desde el directorio del proyecto)
# npx ts-node /tmp/test_db.ts
```

---

## Paso 7: Actualizar Funciones de Base de Datos

### 7.1 Integrar db_trigamo.ts

Las funciones CRUD están en `server/db_trigamo.ts`. Necesitas consolidarlas en `server/db.ts`:

```bash
# Opción A: Copiar funciones manualmente
# 1. Abrir server/db.ts
# 2. Copiar todas las funciones de server/db_trigamo.ts
# 3. Actualizar imports

# Opción B: Usar script de consolidación
cat > /tmp/merge_db_functions.js << 'EOF'
const fs = require('fs');

const existingDb = fs.readFileSync('server/db.ts', 'utf8');
const trigamoDb = fs.readFileSync('server/db_trigamo.ts', 'utf8');

// Extraer funciones de trigamoDb (después de imports)
const trigamoFunctions = trigamoDb
  .split('// ============================================================================\n// USER PROFILE OPERATIONS')[1];

// Combinar
const merged = existingDb + '\n\n' + trigamoFunctions;

// Escribir resultado
fs.writeFileSync('server/db.ts', merged);
console.log('✓ Funciones de BD consolidadas');
EOF

node /tmp/merge_db_functions.js
```

### 7.2 Actualizar Imports en db.ts

```typescript
// Agregar al inicio de server/db.ts
import {
  userProfiles,
  animals,
  estralCycles,
  inseminations,
  pregnancies,
  parturitions,
  vaccinations,
  dewormings,
  diagnoses,
  treatments,
  diseaseRegistry,
  diets,
  feedIntakes,
  forageQuality,
  bodyConditionScores,
  calendarEvents,
  alerts,
  documents,
  // ... tipos Insert
} from "../drizzle/schema";
```

### 7.3 Verificar Compilación

```bash
# Verificar que no hay errores de TypeScript
pnpm check

# Debe mostrar: ✓ No errors
```

---

## Paso 8: Crear Índices Adicionales (Opcional)

Para optimizar consultas frecuentes, puedes crear índices adicionales:

```sql
-- Índices para búsquedas frecuentes
CREATE INDEX idx_animals_species ON animals(species);
CREATE INDEX idx_animals_breed ON animals(breed);
CREATE INDEX idx_vaccinations_animal_date ON vaccinations(animal_id, vaccination_date);
CREATE INDEX idx_diagnoses_animal_date ON diagnoses(animal_id, diagnosis_date);
CREATE INDEX idx_treatments_animal_date ON treatments(animal_id, treatment_start_date);
CREATE INDEX idx_feed_intakes_animal_date ON feed_intakes(animal_id, record_date);
CREATE INDEX idx_body_condition_animal_date ON body_condition_scores(animal_id, assessment_date);
CREATE INDEX idx_alerts_user_priority ON alerts(user_id, priority);
```

---

## Paso 9: Poblar Datos de Referencia (Opcional)

Puedes crear datos de referencia para acelerar el desarrollo:

```sql
-- Ejemplo: Insertar razas comunes
INSERT INTO breed_reference (species, breed_name, country) VALUES
('Bos taurus', 'Holstein', 'USA'),
('Bos taurus', 'Angus', 'USA'),
('Sus scrofa', 'Duroc', 'USA'),
('Gallus gallus', 'Leghorn', 'USA');

-- Ejemplo: Insertar enfermedades comunes
INSERT INTO disease_registry (user_id, disease, common_name, affected_species) VALUES
(1, 'FMD', '{"es": "Fiebre Aftosa", "en": "Foot and Mouth Disease"}', '["Bos taurus", "Sus scrofa"]'),
(1, 'Mastitis', '{"es": "Mastitis", "en": "Mastitis"}', '["Bos taurus"]');
```

---

## Troubleshooting

### Problema: "Cannot find module drizzle-orm"

**Solución:**
```bash
pnpm install drizzle-orm drizzle-kit
pnpm check
```

### Problema: "Database connection failed"

**Verificar:**
```bash
# 1. Variables de entorno
cat .env | grep DATABASE

# 2. Base de datos existe
mysql -u root -p -e "SHOW DATABASES LIKE 'trigamo%';"

# 3. Credenciales correctas
mysql -u root -p -h localhost trigamo_zootecnico -e "SELECT 1;"
```

### Problema: "Migration already applied"

**Solución:**
```bash
# Ver migraciones aplicadas
pnpm drizzle-kit status

# Si necesitas revertir (cuidado - borra datos):
# 1. Hacer backup
# 2. Eliminar tablas manualmente
# 3. Ejecutar migraciones nuevamente
```

### Problema: "Foreign key constraint fails"

**Verificar:**
```bash
# Asegúrate de que las tablas padre existen
SHOW TABLES;

# Verificar orden de creación
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'trigamo_zootecnico' 
ORDER BY create_time;
```

### Problema: Errores de TypeScript después de integración

**Solución:**
```bash
# Limpiar caché
rm -rf node_modules/.vite
rm -rf .next

# Reinstalar dependencias
pnpm install

# Verificar tipos
pnpm check
```

---

## Verificación Final

Una vez completados todos los pasos, ejecuta este checklist:

```bash
# 1. Verificar que el servidor inicia sin errores
pnpm dev
# Debe mostrar: ✓ Dev server running

# 2. Verificar que no hay errores de TypeScript
pnpm check
# Debe mostrar: ✓ No errors

# 3. Verificar que la BD tiene todas las tablas
mysql -u root -p trigamo_zootecnico -e "SHOW TABLES;"
# Debe mostrar 20 tablas

# 4. Verificar que puedes consultar datos
mysql -u root -p trigamo_zootecnico -e "SELECT COUNT(*) FROM animals;"
# Debe mostrar: 0 (sin datos aún)

# 5. Ejecutar pruebas (si existen)
pnpm test
# Debe pasar todas las pruebas
```

---

## Próximos Pasos

Una vez completada la integración:

1. **Crear Routers tRPC** - Agregar endpoints para CRUD operations
2. **Implementar Validación** - Usar Zod para validar entrada de datos
3. **Crear Componentes UI** - Pantallas para cada módulo
4. **Agregar Autenticación** - Proteger rutas con `protectedProcedure`
5. **Implementar Notificaciones** - Sistema de alertas automáticas

---

## Recursos Adicionales

- [Documentación de Drizzle ORM](https://orm.drizzle.team/)
- [Documentación de Expo](https://docs.expo.dev/)
- [Documentación de tRPC](https://trpc.io/)
- [Guía de Arquitectura de Datos](./data_architecture.md)
- [Esquema de Navegación](./navigation_schema.md)

---

**Última actualización**: 2026-02-03  
**Versión**: 1.0  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

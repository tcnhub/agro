# Checklist de Validación - Integración de Base de Datos

## Descripción

Este documento proporciona un checklist completo para validar que la integración del esquema del Trígamo Zootécnico se ha realizado correctamente.

---

## Sección 1: Preparación Previa

### 1.1 Ambiente de Desarrollo

- [ ] Node.js 18+ instalado (`node --version`)
- [ ] pnpm 9.12.0+ instalado (`pnpm --version`)
- [ ] Proyecto Expo inicializado en `/home/ubuntu/trigamo-zootecnico-universal`
- [ ] Base de datos MySQL/PostgreSQL accesible
- [ ] Variables de entorno `.env` configuradas con credenciales de BD

### 1.2 Archivos Necesarios

- [ ] `drizzle/schema.ts` existe (esquema consolidado)
- [ ] `drizzle/schema_trigamo.ts` existe (referencia)
- [ ] `server/db.ts` existe (funciones CRUD consolidadas)
- [ ] `server/db_trigamo.ts` existe (referencia)
- [ ] `drizzle.config.ts` existe (configuración de Drizzle)

### 1.3 Backups

- [ ] Backup de base de datos creado antes de migraciones
- [ ] Backup de `drizzle/schema.ts` creado (`schema.ts.backup`)
- [ ] Backup de `server/db.ts` creado (`db.ts.backup`)

---

## Sección 2: Consolidación de Esquema

### 2.1 Estructura del Archivo

- [ ] `drizzle/schema.ts` contiene tabla `users` original
- [ ] `drizzle/schema.ts` contiene 19 tablas adicionales del Trígamo
- [ ] Total de tablas en archivo: 20

### 2.2 Importaciones

- [ ] Importaciones incluyen: `int`, `varchar`, `text`, `timestamp`
- [ ] Importaciones incluyen: `boolean`, `decimal`, `date`, `time`, `json`
- [ ] Importaciones incluyen: `mysqlTable`, `mysqlEnum`, `index`, `unique`
- [ ] Importaciones de Drizzle ORM son correctas

### 2.3 Definiciones de Tablas

- [ ] Tabla `userProfiles` definida correctamente
- [ ] Tabla `animals` definida correctamente
- [ ] Tabla `estralCycles` definida correctamente
- [ ] Tabla `inseminations` definida correctamente
- [ ] Tabla `pregnancies` definida correctamente
- [ ] Tabla `parturitions` definida correctamente
- [ ] Tabla `vaccinations` definida correctamente
- [ ] Tabla `dewormings` definida correctamente
- [ ] Tabla `diagnoses` definida correctamente
- [ ] Tabla `treatments` definida correctamente
- [ ] Tabla `diseaseRegistry` definida correctamente
- [ ] Tabla `diets` definida correctamente
- [ ] Tabla `feedIntakes` definida correctamente
- [ ] Tabla `forageQuality` definida correctamente
- [ ] Tabla `bodyConditionScores` definida correctamente
- [ ] Tabla `calendarEvents` definida correctamente
- [ ] Tabla `alerts` definida correctamente
- [ ] Tabla `documents` definida correctamente

### 2.4 Exportaciones de Tipos

- [ ] `User` y `InsertUser` exportados
- [ ] `UserProfile` y `InsertUserProfile` exportados
- [ ] `Animal` y `InsertAnimal` exportados
- [ ] `EstralCycle` y `InsertEstralCycle` exportados
- [ ] Todos los tipos de inserción exportados (20 tipos)

### 2.5 Validación de Sintaxis

```bash
# Ejecutar validación
pnpm check

# Resultado esperado: ✓ No errors
```

- [ ] No hay errores de TypeScript en `drizzle/schema.ts`
- [ ] No hay errores de sintaxis

---

## Sección 3: Generación de Migraciones

### 3.1 Configuración de Drizzle

- [ ] `drizzle.config.ts` existe
- [ ] `schema` apunta a `./drizzle/schema.ts`
- [ ] `out` apunta a `./drizzle/migrations`
- [ ] `driver` es `mysql2` o `pg` según la BD
- [ ] Credenciales de base de datos configuradas

### 3.2 Generación de Migraciones

```bash
# Ejecutar generación
pnpm drizzle-kit generate

# Resultado esperado: ✓ Generated migrations in drizzle/migrations
```

- [ ] Comando ejecutado sin errores
- [ ] Archivo de migración creado en `drizzle/migrations/`
- [ ] Nombre del archivo es `0001_initial_schema.sql` o similar

### 3.3 Contenido de Migraciones

- [ ] Archivo SQL contiene `CREATE TABLE` para 19 tablas
- [ ] Archivo SQL contiene definiciones de índices
- [ ] Archivo SQL contiene constraints de unicidad
- [ ] Archivo SQL contiene tipos ENUM
- [ ] Archivo SQL no contiene `DROP TABLE` (destructivo)

---

## Sección 4: Ejecución de Migraciones

### 4.1 Backup Previo

- [ ] Backup de base de datos creado
- [ ] Backup accesible en caso de necesidad de rollback

### 4.2 Ejecución

```bash
# Ejecutar migraciones
pnpm db:push

# Resultado esperado: ✓ Migrations pushed successfully
```

- [ ] Comando ejecutado sin errores
- [ ] Mensaje de éxito mostrado
- [ ] No hay errores de conexión a BD

### 4.3 Verificación de Tablas

```bash
# Conectar a BD y verificar
mysql -u root -p trigamo_zootecnico -e "SHOW TABLES;"

# Resultado esperado: 20 tablas listadas
```

- [ ] Tabla `users` existe
- [ ] Tabla `user_profiles` existe
- [ ] Tabla `animals` existe
- [ ] Tabla `estral_cycles` existe
- [ ] Tabla `inseminations` existe
- [ ] Tabla `pregnancies` existe
- [ ] Tabla `parturitions` existe
- [ ] Tabla `vaccinations` existe
- [ ] Tabla `dewormings` existe
- [ ] Tabla `diagnoses` existe
- [ ] Tabla `treatments` existe
- [ ] Tabla `disease_registry` existe
- [ ] Tabla `diets` existe
- [ ] Tabla `feed_intakes` existe
- [ ] Tabla `forage_quality` existe
- [ ] Tabla `body_condition_scores` existe
- [ ] Tabla `calendar_events` existe
- [ ] Tabla `alerts` existe
- [ ] Tabla `documents` existe

### 4.4 Verificación de Estructura

```bash
# Verificar estructura de tabla animals
mysql -u root -p trigamo_zootecnico -e "DESCRIBE animals;"
```

- [ ] Columna `id` es PRIMARY KEY
- [ ] Columna `user_id` existe
- [ ] Columna `unique_identifier` existe
- [ ] Columna `species` existe
- [ ] Columna `breed` existe
- [ ] Columna `date_of_birth` es DATE
- [ ] Columna `sex` es ENUM
- [ ] Columna `created_at` es TIMESTAMP
- [ ] Columna `updated_at` es TIMESTAMP
- [ ] Columna `deleted_at` es TIMESTAMP (nullable)

---

## Sección 5: Consolidación de Funciones de Base de Datos

### 5.1 Estructura del Archivo

- [ ] `server/db.ts` contiene funciones originales
- [ ] `server/db.ts` contiene funciones del Trígamo
- [ ] Total de funciones exportadas: 30+

### 5.2 Funciones de Perfil de Usuario

- [ ] `getUserProfile()` existe
- [ ] `createUserProfile()` existe
- [ ] `updateUserProfile()` existe

### 5.3 Funciones de Animales

- [ ] `getUserAnimals()` existe
- [ ] `getAnimalById()` existe
- [ ] `createAnimal()` existe
- [ ] `updateAnimal()` existe
- [ ] `softDeleteAnimal()` existe

### 5.4 Funciones de Reproducción

- [ ] `getAnimalEstralCycles()` existe
- [ ] `createEstralCycle()` existe
- [ ] `getAnimalInseminations()` existe
- [ ] `createInsemination()` existe
- [ ] `getAnimalPregnancies()` existe
- [ ] `createPregnancy()` existe
- [ ] `updatePregnancy()` existe
- [ ] `getAnimalParturitions()` existe
- [ ] `createParturition()` existe

### 5.5 Funciones de Sanidad

- [ ] `getAnimalVaccinations()` existe
- [ ] `createVaccination()` existe
- [ ] `getAnimalDewormings()` existe
- [ ] `createDeworming()` existe
- [ ] `getAnimalDiagnoses()` existe
- [ ] `createDiagnosis()` existe
- [ ] `getAnimalTreatments()` existe
- [ ] `createTreatment()` existe

### 5.6 Funciones de Alimentación

- [ ] `getUserDiets()` existe
- [ ] `createDiet()` existe
- [ ] `getAnimalFeedIntakes()` existe
- [ ] `createFeedIntake()` existe
- [ ] `getUserForageQuality()` existe
- [ ] `createForageQuality()` existe
- [ ] `getAnimalBodyConditionScores()` existe
- [ ] `createBodyConditionScore()` existe

### 5.7 Funciones de Calendario y Alertas

- [ ] `getUserCalendarEvents()` existe
- [ ] `createCalendarEvent()` existe
- [ ] `getUserAlerts()` existe
- [ ] `getUserUnreadAlerts()` existe
- [ ] `createAlert()` existe
- [ ] `markAlertAsRead()` existe

### 5.8 Funciones de Documentos y Análisis

- [ ] `getUserDocuments()` existe
- [ ] `createDocument()` existe
- [ ] `getHerdSummary()` existe
- [ ] `getUpcomingAlerts()` existe

### 5.9 Validación de Sintaxis

```bash
# Ejecutar validación
pnpm check

# Resultado esperado: ✓ No errors
```

- [ ] No hay errores de TypeScript en `server/db.ts`
- [ ] Todos los imports están correctos
- [ ] Todos los tipos están disponibles

---

## Sección 6: Validación de Integridad

### 6.1 Relaciones de Tablas

```bash
# Verificar foreign keys
mysql -u root -p trigamo_zootecnico -e "SELECT CONSTRAINT_NAME, TABLE_NAME, REFERENCED_TABLE_NAME FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = 'trigamo_zootecnico' AND REFERENCED_TABLE_NAME IS NOT NULL;"
```

- [ ] `animals.user_id` referencia `users.id`
- [ ] `estral_cycles.animal_id` referencia `animals.id`
- [ ] `inseminations.animal_id` referencia `animals.id`
- [ ] `pregnancies.animal_id` referencia `animals.id`
- [ ] `parturitions.animal_id` referencia `animals.id`
- [ ] `vaccinations.animal_id` referencia `animals.id`
- [ ] `dewormings.animal_id` referencia `animals.id`
- [ ] `diagnoses.animal_id` referencia `animals.id`
- [ ] `treatments.animal_id` referencia `animals.id`
- [ ] `feed_intakes.animal_id` referencia `animals.id`
- [ ] `body_condition_scores.animal_id` referencia `animals.id`

### 6.2 Índices

```bash
# Verificar índices creados
mysql -u root -p trigamo_zootecnico -e "SELECT TABLE_NAME, INDEX_NAME FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = 'trigamo_zootecnico' GROUP BY TABLE_NAME, INDEX_NAME;"
```

- [ ] Índices en campos `user_id` existen
- [ ] Índices en campos `animal_id` existen
- [ ] Índices en campos de fecha existen
- [ ] Índices en campos de búsqueda existen

### 6.3 Constraints de Unicidad

```bash
# Verificar constraints únicos
mysql -u root -p trigamo_zootecnico -e "SELECT TABLE_NAME, CONSTRAINT_NAME FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = 'trigamo_zootecnico' AND CONSTRAINT_TYPE = 'UNIQUE';"
```

- [ ] `users.openId` es único
- [ ] `animals.unique_identifier` es único (por usuario)
- [ ] Otros campos únicos según especificación

### 6.4 Tipos de Datos

```bash
# Verificar tipos de datos
mysql -u root -p trigamo_zootecnico -e "SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'trigamo_zootecnico' AND COLUMN_TYPE LIKE '%DECIMAL%';"
```

- [ ] Campos `DECIMAL` para medidas existen
- [ ] Campos `JSON` para datos flexibles existen
- [ ] Campos `ENUM` para enumeraciones existen
- [ ] Campos `DATE` para fechas existen
- [ ] Campos `TIMESTAMP` para auditoría existen

---

## Sección 7: Pruebas de Aplicación

### 7.1 Compilación

```bash
# Compilar aplicación
pnpm check

# Resultado esperado: ✓ No errors
```

- [ ] No hay errores de TypeScript
- [ ] No hay errores de compilación
- [ ] Todos los tipos están disponibles

### 7.2 Servidor de Desarrollo

```bash
# Iniciar servidor
pnpm dev

# Resultado esperado: ✓ Dev server running
```

- [ ] Servidor inicia sin errores
- [ ] No hay errores de conexión a BD
- [ ] No hay errores en consola

### 7.3 Prueba de Conexión

```bash
# Crear archivo de prueba
cat > /tmp/test_db.ts << 'EOF'
import { getDb } from "@/server/db";
import { animals } from "@/drizzle/schema";

async function test() {
  const db = await getDb();
  const result = await db.select().from(animals).limit(1);
  console.log("✅ Connection successful");
}

test();
EOF

# Ejecutar prueba
# npx ts-node /tmp/test_db.ts
```

- [ ] Conexión a BD exitosa
- [ ] Puede consultar tabla `animals`
- [ ] No hay errores de tipo

---

## Sección 8: Documentación

### 8.1 Archivos de Documentación

- [ ] `DATABASE_INTEGRATION_GUIDE.md` existe
- [ ] `MIGRATION_IMPLEMENTATION.md` existe
- [ ] `VALIDATION_CHECKLIST.md` existe (este archivo)
- [ ] `data_architecture.md` existe
- [ ] `navigation_schema.md` existe
- [ ] `design.md` existe
- [ ] `todo.md` existe

### 8.2 Actualización de Documentación

- [ ] TODO.md marcado con tareas completadas
- [ ] Comentarios en código actualizados
- [ ] Documentación de API actualizada

---

## Sección 9: Limpieza y Finalización

### 9.1 Archivos Temporales

- [ ] Scripts temporales eliminados
- [ ] Archivos de backup archivados o eliminados
- [ ] Directorio de proyecto limpio

### 9.2 Control de Versiones

- [ ] Cambios commiteados a git
- [ ] Mensaje de commit descriptivo
- [ ] Rama correcta (main/develop)

### 9.3 Checkpoint del Proyecto

- [ ] Checkpoint guardado con descripción
- [ ] Versión del checkpoint documentada
- [ ] Acceso al checkpoint verificado

---

## Sección 10: Resumen Final

### 10.1 Métricas

| Métrica | Valor Esperado | Valor Real | ✓/✗ |
|---------|---|---|---|
| Total de tablas | 20 | | |
| Tablas del Trígamo | 19 | | |
| Campos obligatorios | 103 | | |
| Funciones CRUD | 30+ | | |
| Errores de TypeScript | 0 | | |
| Índices creados | 20+ | | |

### 10.2 Estado General

- [ ] Todas las secciones completadas
- [ ] Todos los checks marcados como ✓
- [ ] No hay problemas pendientes
- [ ] Sistema listo para desarrollo

### 10.3 Próximos Pasos

- [ ] Crear routers tRPC para CRUD operations
- [ ] Implementar validación con Zod
- [ ] Desarrollar componentes de interfaz
- [ ] Agregar autenticación
- [ ] Implementar notificaciones

---

## Notas Adicionales

### Problemas Encontrados

```
[Espacio para documentar problemas encontrados durante la validación]
```

### Soluciones Aplicadas

```
[Espacio para documentar soluciones aplicadas]
```

### Observaciones

```
[Espacio para observaciones y notas importantes]
```

---

**Fecha de Validación**: _______________  
**Realizado por**: _______________  
**Firma**: _______________

---

**Última actualización**: 2026-02-10  
**Versión**: 1.0  
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal

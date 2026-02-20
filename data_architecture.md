# Arquitectura de Datos: Trígamo Zootécnico Universal

## 1. Modelo de Datos Conceptual

El Trígamo Zootécnico Universal se estructura alrededor de tres ejes interconectados que conforman un sistema integrado de gestión ganadera. Cada eje representa un dominio funcional crítico que interactúa con los otros para proporcionar una visión holística de la operación pecuaria.

### 1.1 Entidades Principales

#### Usuario (User)
La entidad Usuario representa al titular de la operación ganadera y es el punto de entrada al sistema. Almacena información de identificación genérica sin datos sensibles, preferencias de idioma y configuración regional.

```
User {
  id: UUID (primary key)
  firstName: string (required)
  lastName: string (required)
  email: string (unique, required)
  phoneNumber: string (optional)
  country: string (required, generic location)
  region: string (optional)
  herdSize: integer (required, number of animals)
  primarySpecies: string[] (required, e.g., "cattle", "swine", "poultry")
  productiveCategory: string (required, e.g., "dairy", "beef", "mixed")
  preferredLanguage: string (required, default: "es", options: "es", "en", "pt", "fr", "zh")
  measurementSystem: string (required, options: "metric", "imperial")
  createdAt: timestamp
  updatedAt: timestamp
  deletedAt: timestamp (soft delete)
}
```

#### Animal (Animal)
La entidad Animal representa cada individuo dentro del rebaño y es el núcleo del sistema de trazabilidad. Cada animal posee una identificación única que puede ser numérica, alfanumérica o basada en chip RFID.

```
Animal {
  id: UUID (primary key)
  userId: UUID (foreign key to User)
  uniqueIdentifier: string (required, unique per user, e.g., "TAG-001", "CHIP-12345")
  species: string (required, e.g., "Bos taurus", "Sus scrofa", "Gallus gallus")
  breed: string (required, e.g., "Holstein", "Duroc", "Leghorn")
  dateOfBirth: date (required)
  sex: string (required, options: "male", "female")
  acquisitionDate: date (optional)
  acquisitionSource: string (optional, e.g., "birth", "purchase", "transfer")
  productiveCharacteristics: JSON (flexible, e.g., milk yield, growth rate, egg production)
  initialHealthStatus: string (required, options: "healthy", "recovering", "under_treatment")
  notes: text (optional)
  isActive: boolean (default: true)
  createdAt: timestamp
  updatedAt: timestamp
  deletedAt: timestamp (soft delete)
}
```

### 1.2 Eje 1: Reproducción (Reproduction)

El módulo de reproducción registra todos los eventos relacionados con el ciclo reproductivo de los animales, desde ciclos estrales hasta partos y datos de crías.

#### EstralCycle (Ciclo Estral)
```
EstralCycle {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  cycleStartDate: date (required)
  cycleEndDate: date (optional)
  cycleLength: integer (calculated, days)
  behavioralSigns: string[] (optional, e.g., "standing_heat", "vulvar_swelling")
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Insemination (Inseminación/Apareamiento)
```
Insemination {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  inseminationDate: date (required)
  inseminationType: string (required, options: "natural", "artificial", "embryo_transfer")
  maleIdentifier: string (optional, if known)
  technician: string (optional)
  semenSource: string (optional, e.g., "on_farm", "commercial")
  successIndicator: boolean (optional, to be confirmed)
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Pregnancy (Gestación)
```
Pregnancy {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  inseminationId: UUID (foreign key to Insemination)
  pregnancyStartDate: date (required)
  expectedDeliveryDate: date (calculated based on species)
  pregnancyStatus: string (required, options: "confirmed", "suspected", "failed", "aborted")
  pregnancyConfirmationMethod: string (optional, e.g., "ultrasound", "palpation", "blood_test")
  pregnancyConfirmationDate: date (optional)
  complications: string[] (optional, e.g., "dystocia", "infection")
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Parturition (Parto)
```
Parturition {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  pregnancyId: UUID (foreign key to Pregnancy)
  deliveryDate: date (required)
  deliveryTime: time (optional)
  deliveryType: string (required, options: "natural", "assisted", "cesarean")
  complications: string[] (optional, e.g., "retained_placenta", "hemorrhage")
  numberOfOffspring: integer (required)
  offspringDetails: JSON (array of offspring data)
  maternalCondition: string (optional, e.g., "good", "fair", "poor")
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Offspring (Cría)
```
Offspring {
  id: UUID (foreign key to Animal, as each offspring becomes an Animal record)
  parentId: UUID (foreign key to Animal, mother)
  parturitionId: UUID (foreign key to Parturition)
  birthDate: date (required)
  birthWeight: decimal (optional, kg or lbs)
  sex: string (required, options: "male", "female")
  viability: string (required, options: "alive", "stillborn", "weak")
  initialHealthStatus: string (required, options: "healthy", "recovering", "under_treatment")
  notes: text (optional)
}
```

### 1.3 Eje 2: Sanidad Pecuaria (Animal Health)

El módulo de sanidad registra todas las intervenciones preventivas y curativas, así como el seguimiento de enfermedades relevantes por región.

#### Vaccination (Vacunación)
```
Vaccination {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  vaccineName: string (required, e.g., "FMD", "Brucellosis", "Newcastle")
  vaccinationDate: date (required)
  nextVaccinationDate: date (calculated based on vaccine protocol)
  vaccineManufacturer: string (optional)
  batchNumber: string (optional)
  administrationRoute: string (required, options: "intramuscular", "subcutaneous", "intranasal", "oral")
  administeredBy: string (optional, veterinarian name)
  veterinaryApprovalNumber: string (optional)
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Deworming (Desparasitación)
```
Deworming {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  dewormingDate: date (required)
  nextDewormingDate: date (calculated based on protocol)
  dewormingType: string (required, options: "internal", "external", "both")
  productName: string (required)
  dosage: string (required, e.g., "10 mg/kg")
  administrationRoute: string (required, options: "oral", "injection", "topical")
  administeredBy: string (optional)
  targetParasites: string[] (optional, e.g., "gastrointestinal_nematodes", "ticks", "lice")
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Diagnosis (Diagnóstico)
```
Diagnosis {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  diagnosisDate: date (required)
  disease: string (required, e.g., "mastitis", "pneumonia", "coccidiosis")
  diseaseCategory: string (required, options: "infectious", "parasitic", "metabolic", "nutritional", "reproductive", "other")
  regionalRelevance: string[] (optional, e.g., "Africa", "South_America", "Asia")
  severity: string (required, options: "mild", "moderate", "severe")
  diagnosticMethod: string (required, e.g., "clinical_signs", "laboratory_test", "imaging")
  diagnosticResults: text (optional)
  veterinarian: string (optional)
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Treatment (Tratamiento)
```
Treatment {
  id: UUID (primary key)
  diagnosisId: UUID (foreign key to Diagnosis)
  animalId: UUID (foreign key to Animal)
  treatmentStartDate: date (required)
  treatmentEndDate: date (optional)
  medicationName: string (required)
  dosage: string (required)
  administrationRoute: string (required, options: "oral", "injection", "topical", "inhalation")
  frequency: string (required, e.g., "twice_daily", "every_12_hours")
  duration: integer (required, days)
  veterinarian: string (optional)
  treatmentOutcome: string (optional, options: "recovered", "improved", "unchanged", "worsened", "euthanized")
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### DiseaseRegistry (Registro de Enfermedades)
```
DiseaseRegistry {
  id: UUID (primary key)
  userId: UUID (foreign key to User)
  disease: string (required)
  commonName: string (required, translated by language)
  scientificName: string (optional)
  affectedSpecies: string[] (required, e.g., "cattle", "swine", "poultry")
  regionalRelevance: string[] (required, e.g., "Africa", "Europe", "Americas", "Asia", "Oceania")
  reportableStatus: boolean (optional, if disease is reportable to authorities)
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

### 1.4 Eje 3: Alimentación (Nutrition)

El módulo de alimentación registra dietas, consumo de alimento, calidad de forrajes y estado corporal.

#### Diet (Dieta)
```
Diet {
  id: UUID (primary key)
  userId: UUID (foreign key to User)
  dietName: string (required, e.g., "Lactating_Dairy_Cow", "Fattening_Swine")
  species: string (required)
  productiveCategory: string (required)
  localResources: string[] (optional, e.g., "corn", "sorghum", "alfalfa", "cassava_leaves")
  continentAdaptation: string (required, e.g., "Africa", "South_America", "Asia")
  ingredients: JSON (array of ingredient objects with quantity and unit)
  totalDailyIntake: decimal (required, kg or lbs)
  nutritionalContent: JSON (e.g., protein %, energy kcal/kg, fiber %)
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### FeedIntake (Consumo de Alimento)
```
FeedIntake {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  dietId: UUID (foreign key to Diet)
  recordDate: date (required)
  quantityOffered: decimal (required, kg or lbs)
  quantityConsumed: decimal (required, kg or lbs)
  refusalPercentage: decimal (calculated, %)
  feedType: string (required, options: "forage", "concentrate", "mixed")
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### ForageQuality (Calidad de Forraje)
```
ForageQuality {
  id: UUID (primary key)
  userId: UUID (foreign key to User)
  forageType: string (required, e.g., "alfalfa", "timothy", "corn_silage", "pasture")
  harvestDate: date (required)
  storageMethod: string (optional, e.g., "fresh", "hay", "silage", "dried")
  moistureContent: decimal (optional, %)
  proteinContent: decimal (optional, %)
  fiberContent: decimal (optional, %)
  digestibility: decimal (optional, %)
  qualityRating: string (required, options: "excellent", "good", "fair", "poor")
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### BodyConditionScore (Puntuación de Condición Corporal)
```
BodyConditionScore {
  id: UUID (primary key)
  animalId: UUID (foreign key to Animal)
  assessmentDate: date (required)
  score: decimal (required, scale 1-5 or 1-9 depending on species)
  scoringSystem: string (required, options: "1-5", "1-9")
  bodyWeight: decimal (optional, kg or lbs)
  bodyWeightChange: decimal (optional, kg or lbs)
  assessor: string (optional)
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

### 1.5 Entidades Transversales

#### Calendar (Calendario Perpetuo)
```
Calendar {
  id: UUID (primary key)
  userId: UUID (foreign key to User)
  eventDate: date (required)
  eventName: string (required)
  eventType: string (required, options: "holiday", "labor_day", "festival", "custom")
  hemisphere: string (optional, options: "northern", "southern")
  region: string (optional)
  country: string (optional)
  translatedName: JSON (translations by language)
  notes: text (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Alert (Alerta y Recordatorio)
```
Alert {
  id: UUID (primary key)
  userId: UUID (foreign key to User)
  animalId: UUID (optional, foreign key to Animal)
  alertType: string (required, options: "vaccination_due", "deworming_due", "estrus_expected", "delivery_expected", "custom")
  alertDate: date (required)
  alertTime: time (optional)
  message: string (required, translated by language)
  priority: string (required, options: "low", "medium", "high")
  isRead: boolean (default: false)
  readAt: timestamp (optional)
  createdAt: timestamp
  updatedAt: timestamp
}
```

#### Document (Documento Generado)
```
Document {
  id: UUID (primary key)
  userId: UUID (foreign key to User)
  documentType: string (required, options: "health_certificate", "breeding_record", "production_report", "traceability_report")
  generatedDate: date (required)
  language: string (required)
  content: text (required, markdown or JSON)
  fileFormat: string (optional, options: "pdf", "docx", "xlsx", "txt")
  fileUrl: string (optional, S3 URL)
  createdAt: timestamp
  updatedAt: timestamp
}
```

## 2. Relaciones Entre Entidades

### Diagrama de Relaciones (Texto)

```
User (1) ──────────── (N) Animal
  │
  ├─── (1) ────────── (N) EstralCycle
  │
  ├─── (1) ────────── (N) Vaccination
  │
  ├─── (1) ────────── (N) Diagnosis
  │
  ├─── (1) ────────── (N) Diet
  │
  ├─── (1) ────────── (N) DiseaseRegistry
  │
  ├─── (1) ────────── (N) Calendar
  │
  ├─── (1) ────────── (N) Alert
  │
  └─── (1) ────────── (N) Document

Animal (1) ──────────── (N) EstralCycle
Animal (1) ──────────── (N) Insemination
Animal (1) ──────────── (N) Pregnancy
Animal (1) ──────────── (N) Parturition
Animal (1) ──────────── (N) Vaccination
Animal (1) ──────────── (N) Deworming
Animal (1) ──────────── (N) Diagnosis
Animal (1) ──────────── (N) Treatment
Animal (1) ──────────── (N) FeedIntake
Animal (1) ──────────── (N) BodyConditionScore

Insemination (1) ────── (1) Pregnancy
Pregnancy (1) ────────── (1) Parturition
Parturition (1) ──────── (N) Offspring

Diagnosis (1) ────────── (N) Treatment
Diet (1) ──────────── (N) FeedIntake
ForageQuality (1) ────── (N) FeedIntake
```

## 3. Flujos de Datos Principales

### Flujo 1: Registro de Animal
1. Usuario crea perfil
2. Usuario registra animal con identificación única
3. Sistema asigna ID interno (UUID)
4. Se crea registro inicial de salud
5. Se generan alertas automáticas para vacunaciones/desparasitaciones

### Flujo 2: Ciclo Reproductivo
1. Usuario registra ciclo estral
2. Usuario registra inseminación
3. Sistema calcula fecha esperada de parto
4. Usuario registra confirmación de gestación
5. Sistema genera alertas para seguimiento
6. Usuario registra parto
7. Sistema crea registros de crías como nuevos animales

### Flujo 3: Sanidad
1. Usuario registra diagnóstico
2. Sistema sugiere tratamientos basados en enfermedad
3. Usuario registra tratamiento
4. Sistema genera alertas para seguimiento
5. Usuario registra resultado del tratamiento

### Flujo 4: Alimentación
1. Usuario define dieta adaptada a recursos locales
2. Usuario registra consumo diario
3. Usuario registra puntuación de condición corporal
4. Sistema analiza tendencias de consumo y estado
5. Sistema sugiere ajustes de dieta si es necesario

## 4. Consideraciones de Diseño

### Multilingüismo
Todos los campos de texto que requieren traducción (nombres de enfermedades, medicamentos, dietas) se almacenan en una estructura JSON que permite múltiples idiomas. El sistema selecciona automáticamente la traducción basada en la preferencia de idioma del usuario.

### Adaptabilidad Geográfica
Los campos como `regionalRelevance`, `continentAdaptation` y `localResources` permiten que el sistema sugiera opciones relevantes según la ubicación del usuario. Las unidades de medida se convierten automáticamente entre sistemas métrico e imperial.

### Trazabilidad
Cada registro incluye timestamps de creación y actualización, así como soft deletes para mantener la integridad histórica. Los identificadores únicos de animales se validan para evitar duplicados.

### Escalabilidad
La estructura de datos utiliza UUIDs para permitir sincronización entre dispositivos y futuros sistemas distribuidos. Los campos JSON permiten extensibilidad sin cambios de esquema.

## 5. Especificaciones Técnicas

### Base de Datos
- **Motor**: PostgreSQL (recomendado para integridad referencial)
- **ORM**: Drizzle ORM (ya incluido en el proyecto)
- **Migraciones**: Drizzle Kit
- **Índices**: Crear índices en `userId`, `animalId`, `recordDate` para optimizar consultas

### Validación de Datos
- Todos los campos requeridos deben validarse antes de inserción
- Las fechas deben estar en formato ISO 8601
- Los identificadores únicos de animales deben ser únicos por usuario
- Los ciclos estrales deben tener duraciones razonables según especie

### Seguridad
- Implementar control de acceso basado en roles (RBAC)
- Los usuarios solo pueden ver/editar datos de sus propios animales
- Implementar auditoría de cambios para cumplimiento normativo
- Encriptar datos sensibles en tránsito y en reposo

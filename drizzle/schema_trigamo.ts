/**
 * Trígamo Zootécnico Universal - Database Schema
 * 
 * This schema defines all tables for the livestock management system.
 * Supports multi-language, multi-region, and comprehensive livestock tracking.
 * 
 * Database: MySQL/PostgreSQL via Drizzle ORM
 * Language: TypeScript
 */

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

// ============================================================================
// USERS & PROFILE TABLES
// ============================================================================

/**
 * User Profile - Extended user information for livestock management
 */
export const userProfiles = mysqlTable(
  "user_profiles",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull().unique(),
    firstName: varchar("first_name", { length: 100 }).notNull(),
    lastName: varchar("last_name", { length: 100 }).notNull(),
    country: varchar("country", { length: 100 }).notNull(),
    region: varchar("region", { length: 100 }),
    herdSize: int("herd_size").notNull(),
    primarySpecies: json("primary_species").notNull(), // ["cattle", "swine", "poultry"]
    productiveCategory: mysqlEnum("productive_category", [
      "dairy",
      "beef",
      "mixed",
      "breeding",
      "fattening",
      "other",
    ]).notNull(),
    preferredLanguage: mysqlEnum("preferred_language", [
      "es",
      "en",
      "pt",
      "fr",
      "zh",
    ]).default("es").notNull(),
    measurementSystem: mysqlEnum("measurement_system", [
      "metric",
      "imperial",
    ]).default("metric").notNull(),
    phoneNumber: varchar("phone_number", { length: 20 }),
    profilePhotoUrl: varchar("profile_photo_url", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    countryIdx: index("country_idx").on(table.country),
  })
);

// ============================================================================
// ANIMAL TABLES
// ============================================================================

/**
 * Animals - Individual animal records with unique identification
 */
export const animals = mysqlTable(
  "animals",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    uniqueIdentifier: varchar("unique_identifier", { length: 50 }).notNull(),
    species: varchar("species", { length: 100 }).notNull(), // "Bos taurus", "Sus scrofa", etc.
    breed: varchar("breed", { length: 100 }).notNull(),
    dateOfBirth: date("date_of_birth").notNull(),
    sex: mysqlEnum("sex", ["male", "female"]).notNull(),
    acquisitionDate: date("acquisition_date"),
    acquisitionSource: mysqlEnum("acquisition_source", [
      "birth",
      "purchase",
      "transfer",
      "other",
    ]),
    productiveCharacteristics: json("productive_characteristics"), // Flexible JSON
    initialHealthStatus: mysqlEnum("initial_health_status", [
      "healthy",
      "recovering",
      "under_treatment",
    ]).notNull(),
    notes: text("notes"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => ({
    userIdIdx: index("animal_user_id_idx").on(table.userId),
    uniqueIdentifierIdx: unique("unique_identifier_idx").on(
      table.userId,
      table.uniqueIdentifier
    ),
    speciesIdx: index("species_idx").on(table.species),
  })
);

// ============================================================================
// REPRODUCTION MODULE TABLES
// ============================================================================

/**
 * Estral Cycles - Tracking of estrous cycles for breeding animals
 */
export const estralCycles = mysqlTable(
  "estral_cycles",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    cycleStartDate: date("cycle_start_date").notNull(),
    cycleEndDate: date("cycle_end_date"),
    cycleLength: int("cycle_length"), // Calculated in days
    behavioralSigns: json("behavioral_signs"), // ["standing_heat", "vulvar_swelling"]
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("estral_animal_id_idx").on(table.animalId),
    dateIdx: index("estral_date_idx").on(table.cycleStartDate),
  })
);

/**
 * Inseminations - Artificial or natural mating records
 */
export const inseminations = mysqlTable(
  "inseminations",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    inseminationDate: date("insemination_date").notNull(),
    inseminationType: mysqlEnum("insemination_type", [
      "natural",
      "artificial",
      "embryo_transfer",
    ]).notNull(),
    maleIdentifier: varchar("male_identifier", { length: 100 }),
    technician: varchar("technician", { length: 100 }),
    semenSource: mysqlEnum("semen_source", [
      "on_farm",
      "commercial",
      "other",
    ]),
    successIndicator: boolean("success_indicator"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("insem_animal_id_idx").on(table.animalId),
    dateIdx: index("insem_date_idx").on(table.inseminationDate),
  })
);

/**
 * Pregnancies - Gestation tracking
 */
export const pregnancies = mysqlTable(
  "pregnancies",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    inseminationId: int("insemination_id"),
    pregnancyStartDate: date("pregnancy_start_date").notNull(),
    expectedDeliveryDate: date("expected_delivery_date"),
    pregnancyStatus: mysqlEnum("pregnancy_status", [
      "confirmed",
      "suspected",
      "failed",
      "aborted",
    ]).notNull(),
    pregnancyConfirmationMethod: mysqlEnum("confirmation_method", [
      "ultrasound",
      "palpation",
      "blood_test",
      "other",
    ]),
    pregnancyConfirmationDate: date("confirmation_date"),
    complications: json("complications"), // ["dystocia", "infection"]
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("preg_animal_id_idx").on(table.animalId),
    statusIdx: index("preg_status_idx").on(table.pregnancyStatus),
  })
);

/**
 * Parturitions - Birth/delivery records
 */
export const parturitions = mysqlTable(
  "parturitions",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    pregnancyId: int("pregnancy_id"),
    deliveryDate: date("delivery_date").notNull(),
    deliveryTime: time("delivery_time"),
    deliveryType: mysqlEnum("delivery_type", [
      "natural",
      "assisted",
      "cesarean",
    ]).notNull(),
    complications: json("complications"), // ["retained_placenta", "hemorrhage"]
    numberOfOffspring: int("number_of_offspring").notNull(),
    offspringDetails: json("offspring_details"), // Array of offspring data
    maternalCondition: mysqlEnum("maternal_condition", [
      "good",
      "fair",
      "poor",
    ]),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("part_animal_id_idx").on(table.animalId),
    dateIdx: index("part_date_idx").on(table.deliveryDate),
  })
);

// ============================================================================
// ANIMAL HEALTH MODULE TABLES
// ============================================================================

/**
 * Vaccinations - Immunization records
 */
export const vaccinations = mysqlTable(
  "vaccinations",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    vaccineName: varchar("vaccine_name", { length: 100 }).notNull(),
    vaccinationDate: date("vaccination_date").notNull(),
    nextVaccinationDate: date("next_vaccination_date"),
    vaccineManufacturer: varchar("vaccine_manufacturer", { length: 100 }),
    batchNumber: varchar("batch_number", { length: 50 }),
    administrationRoute: mysqlEnum("administration_route", [
      "intramuscular",
      "subcutaneous",
      "intranasal",
      "oral",
    ]).notNull(),
    administeredBy: varchar("administered_by", { length: 100 }),
    veterinaryApprovalNumber: varchar("veterinary_approval_number", {
      length: 50,
    }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("vacc_animal_id_idx").on(table.animalId),
    dateIdx: index("vacc_date_idx").on(table.vaccinationDate),
  })
);

/**
 * Dewormings - Parasite control records
 */
export const dewormings = mysqlTable(
  "dewormings",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    dewormingDate: date("deworming_date").notNull(),
    nextDewormingDate: date("next_deworming_date"),
    dewormingType: mysqlEnum("deworming_type", [
      "internal",
      "external",
      "both",
    ]).notNull(),
    productName: varchar("product_name", { length: 100 }).notNull(),
    dosage: varchar("dosage", { length: 50 }).notNull(),
    administrationRoute: mysqlEnum("administration_route", [
      "oral",
      "injection",
      "topical",
    ]).notNull(),
    administeredBy: varchar("administered_by", { length: 100 }),
    targetParasites: json("target_parasites"), // ["gastrointestinal_nematodes", "ticks"]
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("dew_animal_id_idx").on(table.animalId),
    dateIdx: index("dew_date_idx").on(table.dewormingDate),
  })
);

/**
 * Diagnoses - Disease diagnosis records
 */
export const diagnoses = mysqlTable(
  "diagnoses",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    diagnosisDate: date("diagnosis_date").notNull(),
    disease: varchar("disease", { length: 100 }).notNull(),
    diseaseCategory: mysqlEnum("disease_category", [
      "infectious",
      "parasitic",
      "metabolic",
      "nutritional",
      "reproductive",
      "other",
    ]).notNull(),
    regionalRelevance: json("regional_relevance"), // ["Africa", "South_America"]
    severity: mysqlEnum("severity", ["mild", "moderate", "severe"]).notNull(),
    diagnosticMethod: mysqlEnum("diagnostic_method", [
      "clinical_signs",
      "laboratory_test",
      "imaging",
      "other",
    ]).notNull(),
    diagnosticResults: text("diagnostic_results"),
    veterinarian: varchar("veterinarian", { length: 100 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("diag_animal_id_idx").on(table.animalId),
    dateIdx: index("diag_date_idx").on(table.diagnosisDate),
    diseaseIdx: index("disease_idx").on(table.disease),
  })
);

/**
 * Treatments - Medical treatment records
 */
export const treatments = mysqlTable(
  "treatments",
  {
    id: int("id").autoincrement().primaryKey(),
    diagnosisId: int("diagnosis_id"),
    animalId: int("animal_id").notNull(),
    treatmentStartDate: date("treatment_start_date").notNull(),
    treatmentEndDate: date("treatment_end_date"),
    medicationName: varchar("medication_name", { length: 100 }).notNull(),
    dosage: varchar("dosage", { length: 50 }).notNull(),
    administrationRoute: mysqlEnum("administration_route", [
      "oral",
      "injection",
      "topical",
      "inhalation",
    ]).notNull(),
    frequency: varchar("frequency", { length: 100 }).notNull(),
    duration: int("duration").notNull(), // In days
    veterinarian: varchar("veterinarian", { length: 100 }),
    treatmentOutcome: mysqlEnum("treatment_outcome", [
      "recovered",
      "improved",
      "unchanged",
      "worsened",
      "euthanized",
    ]),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("treat_animal_id_idx").on(table.animalId),
    dateIdx: index("treat_date_idx").on(table.treatmentStartDate),
  })
);

/**
 * Disease Registry - Regional disease information
 */
export const diseaseRegistry = mysqlTable(
  "disease_registry",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    disease: varchar("disease", { length: 100 }).notNull(),
    commonName: json("common_name").notNull(), // Translations
    scientificName: varchar("scientific_name", { length: 100 }),
    affectedSpecies: json("affected_species").notNull(),
    regionalRelevance: json("regional_relevance").notNull(),
    reportableStatus: boolean("reportable_status"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("disease_user_id_idx").on(table.userId),
    diseaseIdx: index("disease_name_idx").on(table.disease),
  })
);

// ============================================================================
// NUTRITION MODULE TABLES
// ============================================================================

/**
 * Diets - Feed formulations adapted to local resources
 */
export const diets = mysqlTable(
  "diets",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    dietName: varchar("diet_name", { length: 100 }).notNull(),
    species: varchar("species", { length: 100 }).notNull(),
    productiveCategory: varchar("productive_category", { length: 50 }).notNull(),
    localResources: json("local_resources"), // ["corn", "sorghum", "alfalfa"]
    continentAdaptation: mysqlEnum("continent_adaptation", [
      "Africa",
      "South_America",
      "Asia",
      "Europe",
      "Oceania",
    ]).notNull(),
    ingredients: json("ingredients").notNull(), // Array with quantity
    totalDailyIntake: decimal("total_daily_intake", { precision: 10, scale: 2 }).notNull(),
    nutritionalContent: json("nutritional_content").notNull(), // protein%, energy, fiber%
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("diet_user_id_idx").on(table.userId),
    speciesIdx: index("diet_species_idx").on(table.species),
  })
);

/**
 * Feed Intake - Daily feed consumption records
 */
export const feedIntakes = mysqlTable(
  "feed_intakes",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    dietId: int("diet_id"),
    recordDate: date("record_date").notNull(),
    quantityOffered: decimal("quantity_offered", { precision: 10, scale: 2 }).notNull(),
    quantityConsumed: decimal("quantity_consumed", { precision: 10, scale: 2 }).notNull(),
    refusalPercentage: decimal("refusal_percentage", { precision: 5, scale: 2 }),
    feedType: mysqlEnum("feed_type", [
      "forage",
      "concentrate",
      "mixed",
    ]).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("feed_animal_id_idx").on(table.animalId),
    dateIdx: index("feed_date_idx").on(table.recordDate),
  })
);

/**
 * Forage Quality - Feed quality tracking
 */
export const forageQuality = mysqlTable(
  "forage_quality",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    forageType: varchar("forage_type", { length: 100 }).notNull(),
    harvestDate: date("harvest_date").notNull(),
    storageMethod: mysqlEnum("storage_method", [
      "fresh",
      "hay",
      "silage",
      "dried",
      "other",
    ]),
    moistureContent: decimal("moisture_content", { precision: 5, scale: 2 }),
    proteinContent: decimal("protein_content", { precision: 5, scale: 2 }),
    fiberContent: decimal("fiber_content", { precision: 5, scale: 2 }),
    digestibility: decimal("digestibility", { precision: 5, scale: 2 }),
    qualityRating: mysqlEnum("quality_rating", [
      "excellent",
      "good",
      "fair",
      "poor",
    ]).notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("forage_user_id_idx").on(table.userId),
    dateIdx: index("forage_date_idx").on(table.harvestDate),
  })
);

/**
 * Body Condition Scores - Animal body condition assessment
 */
export const bodyConditionScores = mysqlTable(
  "body_condition_scores",
  {
    id: int("id").autoincrement().primaryKey(),
    animalId: int("animal_id").notNull(),
    assessmentDate: date("assessment_date").notNull(),
    score: decimal("score", { precision: 3, scale: 1 }).notNull(),
    scoringSystem: mysqlEnum("scoring_system", ["1-5", "1-9"]).notNull(),
    bodyWeight: decimal("body_weight", { precision: 10, scale: 2 }),
    bodyWeightChange: decimal("body_weight_change", { precision: 10, scale: 2 }),
    assessor: varchar("assessor", { length: 100 }),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animalIdIdx: index("bcs_animal_id_idx").on(table.animalId),
    dateIdx: index("bcs_date_idx").on(table.assessmentDate),
  })
);

// ============================================================================
// CALENDAR & ALERTS TABLES
// ============================================================================

/**
 * Calendar - Perpetual calendar with regional events
 */
export const calendarEvents = mysqlTable(
  "calendar_events",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    eventDate: date("event_date").notNull(),
    eventName: varchar("event_name", { length: 100 }).notNull(),
    eventType: mysqlEnum("event_type", [
      "holiday",
      "labor_day",
      "festival",
      "custom",
    ]).notNull(),
    hemisphere: mysqlEnum("hemisphere", ["northern", "southern"]),
    region: varchar("region", { length: 100 }),
    country: varchar("country", { length: 100 }),
    translatedName: json("translated_name").notNull(), // Multi-language
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("cal_user_id_idx").on(table.userId),
    dateIdx: index("cal_date_idx").on(table.eventDate),
  })
);

/**
 * Alerts - Automated reminders and notifications
 */
export const alerts = mysqlTable(
  "alerts",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    animalId: int("animal_id"),
    alertType: mysqlEnum("alert_type", [
      "vaccination_due",
      "deworming_due",
      "estrus_expected",
      "delivery_expected",
      "custom",
    ]).notNull(),
    alertDate: date("alert_date").notNull(),
    alertTime: time("alert_time"),
    message: text("message").notNull(),
    priority: mysqlEnum("priority", ["low", "medium", "high"]).notNull(),
    isRead: boolean("is_read").default(false).notNull(),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("alert_user_id_idx").on(table.userId),
    dateIdx: index("alert_date_idx").on(table.alertDate),
    priorityIdx: index("alert_priority_idx").on(table.priority),
  })
);

// ============================================================================
// DOCUMENT & REPORTING TABLES
// ============================================================================

/**
 * Documents - Generated reports and certificates
 */
export const documents = mysqlTable(
  "documents",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    documentType: mysqlEnum("document_type", [
      "health_certificate",
      "breeding_record",
      "production_report",
      "traceability_report",
    ]).notNull(),
    generatedDate: date("generated_date").notNull(),
    language: mysqlEnum("language", ["es", "en", "pt", "fr", "zh"]).notNull(),
    content: text("content").notNull(),
    fileFormat: mysqlEnum("file_format", ["pdf", "docx", "xlsx", "txt"]),
    fileUrl: varchar("file_url", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("doc_user_id_idx").on(table.userId),
    typeIdx: index("doc_type_idx").on(table.documentType),
  })
);

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

export type Animal = typeof animals.$inferSelect;
export type InsertAnimal = typeof animals.$inferInsert;

export type EstralCycle = typeof estralCycles.$inferSelect;
export type InsertEstralCycle = typeof estralCycles.$inferInsert;

export type Insemination = typeof inseminations.$inferSelect;
export type InsertInsemination = typeof inseminations.$inferInsert;

export type Pregnancy = typeof pregnancies.$inferSelect;
export type InsertPregnancy = typeof pregnancies.$inferInsert;

export type Parturition = typeof parturitions.$inferSelect;
export type InsertParturition = typeof parturitions.$inferInsert;

export type Vaccination = typeof vaccinations.$inferSelect;
export type InsertVaccination = typeof vaccinations.$inferInsert;

export type Deworming = typeof dewormings.$inferSelect;
export type InsertDeworming = typeof dewormings.$inferInsert;

export type Diagnosis = typeof diagnoses.$inferSelect;
export type InsertDiagnosis = typeof diagnoses.$inferInsert;

export type Treatment = typeof treatments.$inferSelect;
export type InsertTreatment = typeof treatments.$inferInsert;

export type DiseaseRegistry = typeof diseaseRegistry.$inferSelect;
export type InsertDiseaseRegistry = typeof diseaseRegistry.$inferInsert;

export type Diet = typeof diets.$inferSelect;
export type InsertDiet = typeof diets.$inferInsert;

export type FeedIntake = typeof feedIntakes.$inferSelect;
export type InsertFeedIntake = typeof feedIntakes.$inferInsert;

export type ForageQuality = typeof forageQuality.$inferSelect;
export type InsertForageQuality = typeof forageQuality.$inferInsert;

export type BodyConditionScore = typeof bodyConditionScores.$inferSelect;
export type InsertBodyConditionScore = typeof bodyConditionScores.$inferInsert;

export type CalendarEvent = typeof calendarEvents.$inferSelect;
export type InsertCalendarEvent = typeof calendarEvents.$inferInsert;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

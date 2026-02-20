/**
 * Trígamo Zootécnico Universal - Database Query Helpers
 * 
 * This file contains all database operations for the livestock management system.
 * Uses Drizzle ORM for type-safe queries.
 */

import { eq, and, desc, isNull } from "drizzle-orm";
import { getDb } from "./db";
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
  type InsertUserProfile,
  type InsertAnimal,
  type InsertEstralCycle,
  type InsertInsemination,
  type InsertPregnancy,
  type InsertParturition,
  type InsertVaccination,
  type InsertDeworming,
  type InsertDiagnosis,
  type InsertTreatment,
  type InsertDiseaseRegistry,
  type InsertDiet,
  type InsertFeedIntake,
  type InsertForageQuality,
  type InsertBodyConditionScore,
  type InsertCalendarEvent,
  type InsertAlert,
  type InsertDocument,
} from "../drizzle/schema";

// ============================================================================
// USER PROFILE OPERATIONS
// ============================================================================

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;

  return db
    .select()
    .from(userProfiles)
    .where(and(eq(userProfiles.userId, userId), isNull(userProfiles.deletedAt)))
    .limit(1)
    .then((rows: any[]) => rows[0] || null);
}

export async function createUserProfile(data: InsertUserProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(userProfiles).values(data);
  return result;
}

export async function updateUserProfile(
  userId: number,
  data: Partial<InsertUserProfile>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(userProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(userProfiles.userId, userId));
}

// ============================================================================
// ANIMAL OPERATIONS
// ============================================================================

export async function getUserAnimals(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(animals)
    .where(and(eq(animals.userId, userId), isNull(animals.deletedAt)))
    .orderBy(desc(animals.createdAt));
}

export async function getAnimalById(animalId: number) {
  const db = await getDb();
  if (!db) return null;

  return db
    .select()
    .from(animals)
    .where(and(eq(animals.id, animalId), isNull(animals.deletedAt)))
    .limit(1)
    .then((rows: any[]) => rows[0] || null);
}

export async function createAnimal(data: InsertAnimal) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(animals).values(data);
  return result;
}

export async function updateAnimal(animalId: number, data: Partial<InsertAnimal>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(animals)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(animals.id, animalId));
}

export async function softDeleteAnimal(animalId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(animals)
    .set({ deletedAt: new Date() })
    .where(eq(animals.id, animalId));
}

// ============================================================================
// ESTRAL CYCLE OPERATIONS
// ============================================================================

export async function getAnimalEstralCycles(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(estralCycles)
    .where(eq(estralCycles.animalId, animalId))
    .orderBy(desc(estralCycles.cycleStartDate));
}

export async function createEstralCycle(data: InsertEstralCycle) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(estralCycles).values(data);
}

// ============================================================================
// INSEMINATION OPERATIONS
// ============================================================================

export async function getAnimalInseminations(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(inseminations)
    .where(eq(inseminations.animalId, animalId))
    .orderBy(desc(inseminations.inseminationDate));
}

export async function createInsemination(data: InsertInsemination) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(inseminations).values(data);
}

// ============================================================================
// PREGNANCY OPERATIONS
// ============================================================================

export async function getAnimalPregnancies(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(pregnancies)
    .where(eq(pregnancies.animalId, animalId))
    .orderBy(desc(pregnancies.pregnancyStartDate));
}

export async function createPregnancy(data: InsertPregnancy) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(pregnancies).values(data);
}

export async function updatePregnancy(
  pregnancyId: number,
  data: Partial<InsertPregnancy>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(pregnancies)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(pregnancies.id, pregnancyId));
}

// ============================================================================
// PARTURITION OPERATIONS
// ============================================================================

export async function getAnimalParturitions(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(parturitions)
    .where(eq(parturitions.animalId, animalId))
    .orderBy(desc(parturitions.deliveryDate));
}

export async function createParturition(data: InsertParturition) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(parturitions).values(data);
}

// ============================================================================
// VACCINATION OPERATIONS
// ============================================================================

export async function getAnimalVaccinations(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(vaccinations)
    .where(eq(vaccinations.animalId, animalId))
    .orderBy(desc(vaccinations.vaccinationDate));
}

export async function createVaccination(data: InsertVaccination) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(vaccinations).values(data);
}

// ============================================================================
// DEWORMING OPERATIONS
// ============================================================================

export async function getAnimalDewormings(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(dewormings)
    .where(eq(dewormings.animalId, animalId))
    .orderBy(desc(dewormings.dewormingDate));
}

export async function createDeworming(data: InsertDeworming) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(dewormings).values(data);
}

// ============================================================================
// DIAGNOSIS OPERATIONS
// ============================================================================

export async function getAnimalDiagnoses(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(diagnoses)
    .where(eq(diagnoses.animalId, animalId))
    .orderBy(desc(diagnoses.diagnosisDate));
}

export async function createDiagnosis(data: InsertDiagnosis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(diagnoses).values(data);
}

// ============================================================================
// TREATMENT OPERATIONS
// ============================================================================

export async function getAnimalTreatments(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(treatments)
    .where(eq(treatments.animalId, animalId))
    .orderBy(desc(treatments.treatmentStartDate));
}

export async function createTreatment(data: InsertTreatment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(treatments).values(data);
}

// ============================================================================
// DISEASE REGISTRY OPERATIONS
// ============================================================================

export async function getUserDiseaseRegistry(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(diseaseRegistry)
    .where(eq(diseaseRegistry.userId, userId))
    .orderBy(desc(diseaseRegistry.createdAt));
}

export async function createDiseaseRecord(data: InsertDiseaseRegistry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(diseaseRegistry).values(data);
}

// ============================================================================
// DIET OPERATIONS
// ============================================================================

export async function getUserDiets(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(diets)
    .where(eq(diets.userId, userId))
    .orderBy(desc(diets.createdAt));
}

export async function createDiet(data: InsertDiet) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(diets).values(data);
}

// ============================================================================
// FEED INTAKE OPERATIONS
// ============================================================================

export async function getAnimalFeedIntakes(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(feedIntakes)
    .where(eq(feedIntakes.animalId, animalId))
    .orderBy(desc(feedIntakes.recordDate));
}

export async function createFeedIntake(data: InsertFeedIntake) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(feedIntakes).values(data);
}

// ============================================================================
// FORAGE QUALITY OPERATIONS
// ============================================================================

export async function getUserForageQuality(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(forageQuality)
    .where(eq(forageQuality.userId, userId))
    .orderBy(desc(forageQuality.harvestDate));
}

export async function createForageQuality(data: InsertForageQuality) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(forageQuality).values(data);
}

// ============================================================================
// BODY CONDITION SCORE OPERATIONS
// ============================================================================

export async function getAnimalBodyConditionScores(animalId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(bodyConditionScores)
    .where(eq(bodyConditionScores.animalId, animalId))
    .orderBy(desc(bodyConditionScores.assessmentDate));
}

export async function createBodyConditionScore(
  data: InsertBodyConditionScore
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(bodyConditionScores).values(data);
}

// ============================================================================
// CALENDAR EVENT OPERATIONS
// ============================================================================

export async function getUserCalendarEvents(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(calendarEvents)
    .where(eq(calendarEvents.userId, userId))
    .orderBy(desc(calendarEvents.eventDate));
}

export async function createCalendarEvent(data: InsertCalendarEvent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(calendarEvents).values(data);
}

// ============================================================================
// ALERT OPERATIONS
// ============================================================================

export async function getUserAlerts(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(alerts)
    .where(eq(alerts.userId, userId))
    .orderBy(desc(alerts.alertDate));
}

export async function getUserUnreadAlerts(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(alerts)
    .where(and(eq(alerts.userId, userId), eq(alerts.isRead, false)))
    .orderBy(desc(alerts.priority));
}

export async function createAlert(data: InsertAlert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(alerts).values(data);
}

export async function markAlertAsRead(alertId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(alerts)
    .set({ isRead: true, readAt: new Date() })
    .where(eq(alerts.id, alertId));
}

// ============================================================================
// DOCUMENT OPERATIONS
// ============================================================================

export async function getUserDocuments(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(documents)
    .where(eq(documents.userId, userId))
    .orderBy(desc(documents.generatedDate));
}

export async function createDocument(data: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(documents).values(data);
}

// ============================================================================
// ANALYTICS & REPORTING OPERATIONS
// ============================================================================

export async function getHerdSummary(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const totalAnimals = await db
    .select()
    .from(animals)
    .where(and(eq(animals.userId, userId), isNull(animals.deletedAt)));

  const activeAnimals = totalAnimals.filter((a: any) => a.isActive);

  const speciesCount = activeAnimals.reduce(
    (acc: Record<string, number>, animal: any) => {
      acc[animal.species] = (acc[animal.species] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return {
    totalAnimals: totalAnimals.length,
    activeAnimals: activeAnimals.length,
    speciesCount,
  };
}

export async function getUpcomingAlerts(userId: number, daysAhead: number = 7) {
  const db = await getDb();
  if (!db) return [];

  const today = new Date();
  const futureDate = new Date(today.getTime() + daysAhead * 24 * 60 * 60 * 1000);

  return db
    .select()
    .from(alerts)
    .where(
      and(
        eq(alerts.userId, userId),
        eq(alerts.isRead, false)
        // Add date range query if supported
      )
    )
    .orderBy(alerts.alertDate);
}

import { relations } from "drizzle-orm";
import {
  users,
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
} from "./schema";

// users → userProfile (1:1)
export const usersRelations = relations(users, ({ one }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
}));

// userProfile → user (many:1)
export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

// animals → user (many:1), and has many health/reproduction/nutrition records
export const animalsRelations = relations(animals, ({ one, many }) => ({
  estralCycles: many(estralCycles),
  inseminations: many(inseminations),
  pregnancies: many(pregnancies),
  parturitions: many(parturitions),
  vaccinations: many(vaccinations),
  dewormings: many(dewormings),
  diagnoses: many(diagnoses),
  treatments: many(treatments),
  feedIntakes: many(feedIntakes),
  bodyConditionScores: many(bodyConditionScores),
  alerts: many(alerts),
}));

// estralCycles → animal
export const estralCyclesRelations = relations(estralCycles, ({ one }) => ({
  animal: one(animals, {
    fields: [estralCycles.animalId],
    references: [animals.id],
  }),
}));

// inseminations → animal
export const inseminationsRelations = relations(inseminations, ({ one }) => ({
  animal: one(animals, {
    fields: [inseminations.animalId],
    references: [animals.id],
  }),
}));

// pregnancies → animal, insemination
export const pregnanciesRelations = relations(pregnancies, ({ one }) => ({
  animal: one(animals, {
    fields: [pregnancies.animalId],
    references: [animals.id],
  }),
  insemination: one(inseminations, {
    fields: [pregnancies.inseminationId],
    references: [inseminations.id],
  }),
}));

// parturitions → animal, pregnancy
export const parturitionsRelations = relations(parturitions, ({ one }) => ({
  animal: one(animals, {
    fields: [parturitions.animalId],
    references: [animals.id],
  }),
  pregnancy: one(pregnancies, {
    fields: [parturitions.pregnancyId],
    references: [pregnancies.id],
  }),
}));

// vaccinations → animal
export const vaccinationsRelations = relations(vaccinations, ({ one }) => ({
  animal: one(animals, {
    fields: [vaccinations.animalId],
    references: [animals.id],
  }),
}));

// dewormings → animal
export const dewormingsRelations = relations(dewormings, ({ one }) => ({
  animal: one(animals, {
    fields: [dewormings.animalId],
    references: [animals.id],
  }),
}));

// diagnoses → animal, and has many treatments
export const diagnosesRelations = relations(diagnoses, ({ one, many }) => ({
  animal: one(animals, {
    fields: [diagnoses.animalId],
    references: [animals.id],
  }),
  treatments: many(treatments),
}));

// treatments → animal, diagnosis
export const treatmentsRelations = relations(treatments, ({ one }) => ({
  animal: one(animals, {
    fields: [treatments.animalId],
    references: [animals.id],
  }),
  diagnosis: one(diagnoses, {
    fields: [treatments.diagnosisId],
    references: [diagnoses.id],
  }),
}));

// diseaseRegistry → user
export const diseaseRegistryRelations = relations(diseaseRegistry, ({ one }) => ({
  user: one(users, {
    fields: [diseaseRegistry.userId],
    references: [users.id],
  }),
}));

// diets → user, and has many feedIntakes
export const dietsRelations = relations(diets, ({ one, many }) => ({
  user: one(users, {
    fields: [diets.userId],
    references: [users.id],
  }),
  feedIntakes: many(feedIntakes),
}));

// feedIntakes → animal, diet
export const feedIntakesRelations = relations(feedIntakes, ({ one }) => ({
  animal: one(animals, {
    fields: [feedIntakes.animalId],
    references: [animals.id],
  }),
  diet: one(diets, {
    fields: [feedIntakes.dietId],
    references: [diets.id],
  }),
}));

// forageQuality → user
export const forageQualityRelations = relations(forageQuality, ({ one }) => ({
  user: one(users, {
    fields: [forageQuality.userId],
    references: [users.id],
  }),
}));

// bodyConditionScores → animal
export const bodyConditionScoresRelations = relations(bodyConditionScores, ({ one }) => ({
  animal: one(animals, {
    fields: [bodyConditionScores.animalId],
    references: [animals.id],
  }),
}));

// calendarEvents → user
export const calendarEventsRelations = relations(calendarEvents, ({ one }) => ({
  user: one(users, {
    fields: [calendarEvents.userId],
    references: [users.id],
  }),
}));

// alerts → user, animal (optional)
export const alertsRelations = relations(alerts, ({ one }) => ({
  user: one(users, {
    fields: [alerts.userId],
    references: [users.id],
  }),
  animal: one(animals, {
    fields: [alerts.animalId],
    references: [animals.id],
  }),
}));

// documents → user
export const documentsRelations = relations(documents, ({ one }) => ({
  user: one(users, {
    fields: [documents.userId],
    references: [users.id],
  }),
}));

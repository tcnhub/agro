import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

// Helper: accept ISO date strings and transform them to Date objects
const zDate = z.string().transform((s) => new Date(s));
const zDateOpt = z.string().transform((s) => new Date(s)).optional();

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ── User Profile ──────────────────────────────────────────────
  userProfile: router({
    get: protectedProcedure.query(({ ctx }) =>
      db.getUserProfile(ctx.user.id)
    ),
    create: protectedProcedure
      .input(
        z.object({
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          country: z.string().min(1),
          region: z.string().optional(),
          herdSize: z.number().int().min(0),
          primarySpecies: z.array(z.string()),
          productiveCategory: z.enum(["dairy", "beef", "mixed", "breeding", "fattening", "other"]),
          preferredLanguage: z.enum(["es", "en", "pt", "fr", "zh"]).default("es"),
          measurementSystem: z.enum(["metric", "imperial"]).default("metric"),
          phoneNumber: z.string().optional(),
          profilePhotoUrl: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        db.createUserProfile({ ...input, userId: ctx.user.id })
      ),
    update: protectedProcedure
      .input(
        z.object({
          firstName: z.string().min(1).optional(),
          lastName: z.string().min(1).optional(),
          country: z.string().optional(),
          region: z.string().optional(),
          herdSize: z.number().int().min(0).optional(),
          primarySpecies: z.array(z.string()).optional(),
          productiveCategory: z.enum(["dairy", "beef", "mixed", "breeding", "fattening", "other"]).optional(),
          preferredLanguage: z.enum(["es", "en", "pt", "fr", "zh"]).optional(),
          measurementSystem: z.enum(["metric", "imperial"]).optional(),
          phoneNumber: z.string().optional(),
          profilePhotoUrl: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        db.updateUserProfile(ctx.user.id, input)
      ),
  }),

  // ── Animals ───────────────────────────────────────────────────
  animals: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserAnimals(ctx.user.id)
    ),
    get: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(({ input }) => db.getAnimalById(input.id)),
    create: protectedProcedure
      .input(
        z.object({
          uniqueIdentifier: z.string().min(1),
          species: z.string().min(1),
          breed: z.string().min(1),
          dateOfBirth: zDate,
          sex: z.enum(["male", "female"]),
          acquisitionDate: zDateOpt,
          acquisitionSource: z.enum(["birth", "purchase", "transfer", "other"]).optional(),
          productiveCharacteristics: z.any().optional(),
          initialHealthStatus: z.enum(["healthy", "recovering", "under_treatment"]),
          notes: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        db.createAnimal({ ...input, userId: ctx.user.id })
      ),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number().int(),
          uniqueIdentifier: z.string().optional(),
          species: z.string().optional(),
          breed: z.string().optional(),
          initialHealthStatus: z.enum(["healthy", "recovering", "under_treatment"]).optional(),
          notes: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(({ input }) => {
        const { id, ...data } = input;
        return db.updateAnimal(id, data);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(({ input }) => db.softDeleteAnimal(input.id)),
    herdSummary: protectedProcedure.query(({ ctx }) =>
      db.getHerdSummary(ctx.user.id)
    ),
  }),

  // ── Reproduction ──────────────────────────────────────────────
  reproduction: router({
    estralCycles: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalEstralCycles(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            cycleStartDate: zDate,
            cycleEndDate: zDateOpt,
            cycleLength: z.number().int().optional(),
            behavioralSigns: z.any().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createEstralCycle(input)),
    }),
    inseminations: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalInseminations(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            inseminationDate: zDate,
            inseminationType: z.enum(["natural", "artificial", "embryo_transfer"]),
            maleIdentifier: z.string().optional(),
            technician: z.string().optional(),
            semenSource: z.enum(["on_farm", "commercial", "other"]).optional(),
            successIndicator: z.boolean().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createInsemination(input)),
    }),
    pregnancies: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalPregnancies(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            inseminationId: z.number().int().optional(),
            pregnancyStartDate: zDate,
            expectedDeliveryDate: zDateOpt,
            pregnancyStatus: z.enum(["confirmed", "suspected", "failed", "aborted"]),
            pregnancyConfirmationMethod: z.enum(["ultrasound", "palpation", "blood_test", "other"]).optional(),
            pregnancyConfirmationDate: zDateOpt,
            complications: z.any().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createPregnancy(input)),
      update: protectedProcedure
        .input(
          z.object({
            id: z.number().int(),
            pregnancyStatus: z.enum(["confirmed", "suspected", "failed", "aborted"]).optional(),
            expectedDeliveryDate: zDateOpt,
            complications: z.any().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => {
          const { id, ...data } = input;
          return db.updatePregnancy(id, data);
        }),
    }),
    parturitions: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalParturitions(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            pregnancyId: z.number().int().optional(),
            deliveryDate: zDate,
            deliveryTime: z.string().optional(),
            deliveryType: z.enum(["natural", "assisted", "cesarean"]),
            complications: z.any().optional(),
            numberOfOffspring: z.number().int().min(0),
            offspringDetails: z.any().optional(),
            maternalCondition: z.enum(["good", "fair", "poor"]).optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createParturition(input)),
    }),
  }),

  // ── Health ────────────────────────────────────────────────────
  health: router({
    vaccinations: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalVaccinations(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            vaccineName: z.string().min(1),
            vaccinationDate: zDate,
            nextVaccinationDate: zDateOpt,
            vaccineManufacturer: z.string().optional(),
            batchNumber: z.string().optional(),
            administrationRoute: z.enum(["intramuscular", "subcutaneous", "intranasal", "oral"]),
            administeredBy: z.string().optional(),
            veterinaryApprovalNumber: z.string().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createVaccination(input)),
    }),
    dewormings: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalDewormings(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            dewormingDate: zDate,
            nextDewormingDate: zDateOpt,
            dewormingType: z.enum(["internal", "external", "both"]),
            productName: z.string().min(1),
            dosage: z.string().min(1),
            administrationRoute: z.enum(["oral", "injection", "topical"]),
            administeredBy: z.string().optional(),
            targetParasites: z.any().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createDeworming(input)),
    }),
    diagnoses: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalDiagnoses(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            diagnosisDate: zDate,
            disease: z.string().min(1),
            diseaseCategory: z.enum(["infectious", "parasitic", "metabolic", "nutritional", "reproductive", "other"]),
            regionalRelevance: z.any().optional(),
            severity: z.enum(["mild", "moderate", "severe"]),
            diagnosticMethod: z.enum(["clinical_signs", "laboratory_test", "imaging", "other"]),
            diagnosticResults: z.string().optional(),
            veterinarian: z.string().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createDiagnosis(input)),
    }),
    treatments: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalTreatments(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            diagnosisId: z.number().int().optional(),
            treatmentStartDate: zDate,
            treatmentEndDate: zDateOpt,
            medicationName: z.string().min(1),
            dosage: z.string().min(1),
            administrationRoute: z.enum(["oral", "injection", "topical", "inhalation"]),
            frequency: z.string().min(1),
            duration: z.number().int().min(1),
            veterinarian: z.string().optional(),
            treatmentOutcome: z.enum(["recovered", "improved", "unchanged", "worsened", "euthanized"]).optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createTreatment(input)),
    }),
    diseaseRegistry: router({
      list: protectedProcedure.query(({ ctx }) =>
        db.getUserDiseaseRegistry(ctx.user.id)
      ),
      create: protectedProcedure
        .input(
          z.object({
            disease: z.string().min(1),
            commonName: z.any(),
            scientificName: z.string().optional(),
            affectedSpecies: z.any(),
            regionalRelevance: z.any(),
            reportableStatus: z.boolean().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ ctx, input }) =>
          db.createDiseaseRecord({ ...input, userId: ctx.user.id })
        ),
    }),
  }),

  // ── Nutrition ─────────────────────────────────────────────────
  nutrition: router({
    diets: router({
      list: protectedProcedure.query(({ ctx }) =>
        db.getUserDiets(ctx.user.id)
      ),
      create: protectedProcedure
        .input(
          z.object({
            dietName: z.string().min(1),
            species: z.string().min(1),
            productiveCategory: z.string().min(1),
            localResources: z.any().optional(),
            continentAdaptation: z.enum(["Africa", "South_America", "Asia", "Europe", "Oceania"]),
            ingredients: z.any(),
            totalDailyIntake: z.string(),
            nutritionalContent: z.any(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ ctx, input }) =>
          db.createDiet({ ...input, userId: ctx.user.id })
        ),
    }),
    feedIntakes: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalFeedIntakes(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            dietId: z.number().int().optional(),
            recordDate: zDate,
            quantityOffered: z.string(),
            quantityConsumed: z.string(),
            refusalPercentage: z.string().optional(),
            feedType: z.enum(["forage", "concentrate", "mixed"]),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createFeedIntake(input)),
    }),
    forageQuality: router({
      list: protectedProcedure.query(({ ctx }) =>
        db.getUserForageQuality(ctx.user.id)
      ),
      create: protectedProcedure
        .input(
          z.object({
            forageType: z.string().min(1),
            harvestDate: zDate,
            storageMethod: z.enum(["fresh", "hay", "silage", "dried", "other"]).optional(),
            moistureContent: z.string().optional(),
            proteinContent: z.string().optional(),
            fiberContent: z.string().optional(),
            digestibility: z.string().optional(),
            qualityRating: z.enum(["excellent", "good", "fair", "poor"]),
            notes: z.string().optional(),
          })
        )
        .mutation(({ ctx, input }) =>
          db.createForageQuality({ ...input, userId: ctx.user.id })
        ),
    }),
    bodyConditionScores: router({
      list: protectedProcedure
        .input(z.object({ animalId: z.number().int() }))
        .query(({ input }) => db.getAnimalBodyConditionScores(input.animalId)),
      create: protectedProcedure
        .input(
          z.object({
            animalId: z.number().int(),
            assessmentDate: zDate,
            score: z.string(),
            scoringSystem: z.enum(["1-5", "1-9"]),
            bodyWeight: z.string().optional(),
            bodyWeightChange: z.string().optional(),
            assessor: z.string().optional(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ input }) => db.createBodyConditionScore(input)),
    }),
  }),

  // ── Calendar ──────────────────────────────────────────────────
  calendar: router({
    events: router({
      list: protectedProcedure.query(({ ctx }) =>
        db.getUserCalendarEvents(ctx.user.id)
      ),
      create: protectedProcedure
        .input(
          z.object({
            eventDate: zDate,
            eventName: z.string().min(1),
            eventType: z.enum(["holiday", "labor_day", "festival", "custom"]),
            hemisphere: z.enum(["northern", "southern"]).optional(),
            region: z.string().optional(),
            country: z.string().optional(),
            translatedName: z.any(),
            notes: z.string().optional(),
          })
        )
        .mutation(({ ctx, input }) =>
          db.createCalendarEvent({ ...input, userId: ctx.user.id })
        ),
    }),
  }),

  // ── Alerts ────────────────────────────────────────────────────
  alerts: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserAlerts(ctx.user.id)
    ),
    unread: protectedProcedure.query(({ ctx }) =>
      db.getUserUnreadAlerts(ctx.user.id)
    ),
    upcoming: protectedProcedure
      .input(z.object({ daysAhead: z.number().int().min(1).default(7) }))
      .query(({ ctx, input }) =>
        db.getUpcomingAlerts(ctx.user.id, input.daysAhead)
      ),
    create: protectedProcedure
      .input(
        z.object({
          animalId: z.number().int().optional(),
          alertType: z.enum(["vaccination_due", "deworming_due", "estrus_expected", "delivery_expected", "custom"]),
          alertDate: zDate,
          alertTime: z.string().optional(),
          message: z.string().min(1),
          priority: z.enum(["low", "medium", "high"]),
        })
      )
      .mutation(({ ctx, input }) =>
        db.createAlert({ ...input, userId: ctx.user.id })
      ),
    markRead: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(({ input }) => db.markAlertAsRead(input.id)),
  }),

  // ── Documents ─────────────────────────────────────────────────
  documents: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserDocuments(ctx.user.id)
    ),
    create: protectedProcedure
      .input(
        z.object({
          documentType: z.enum(["health_certificate", "breeding_record", "production_report", "traceability_report"]),
          generatedDate: zDate,
          language: z.enum(["es", "en", "pt", "fr", "zh"]),
          content: z.string().min(1),
          fileFormat: z.enum(["pdf", "docx", "xlsx", "txt"]).optional(),
          fileUrl: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        db.createDocument({ ...input, userId: ctx.user.id })
      ),
  }),
});

export type AppRouter = typeof appRouter;

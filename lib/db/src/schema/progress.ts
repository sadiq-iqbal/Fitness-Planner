import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const progressEntriesTable = pgTable("progress_entries", {
  id: serial("id").primaryKey(),
  engagementId: integer("engagement_id").notNull(),
  clientId: integer("client_id").notNull(),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull(),
  weightKg: real("weight_kg"),
  waistCm: real("waist_cm"),
  chestCm: real("chest_cm"),
  hipsCm: real("hips_cm"),
  energyLevel: integer("energy_level"),
  sleepQuality: integer("sleep_quality"),
  mood: integer("mood"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const checkinsTable = pgTable("checkins", {
  id: serial("id").primaryKey(),
  engagementId: integer("engagement_id").notNull(),
  clientId: integer("client_id").notNull(),
  weekNumber: integer("week_number").notNull(),
  wentWell: text("went_well"),
  challenges: text("challenges"),
  painOrDiscomfort: text("pain_or_discomfort"),
  questions: text("questions"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  professionalFeedback: text("professional_feedback"),
  feedbackAt: timestamp("feedback_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProgressEntrySchema = createInsertSchema(progressEntriesTable).omit({ id: true, createdAt: true });
export type InsertProgressEntry = z.infer<typeof insertProgressEntrySchema>;
export type ProgressEntry = typeof progressEntriesTable.$inferSelect;

export const insertCheckinSchema = createInsertSchema(checkinsTable).omit({ id: true, createdAt: true });
export type InsertCheckin = z.infer<typeof insertCheckinSchema>;
export type Checkin = typeof checkinsTable.$inferSelect;

import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const clientProfilesTable = pgTable("client_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  age: integer("age"),
  gender: text("gender"),
  heightCm: real("height_cm"),
  weightKg: real("weight_kg"),
  healthConditions: text("health_conditions").array().notNull().default([]),
  fitnessGoals: text("fitness_goals").array().notNull().default([]),
  activityLevel: text("activity_level").notNull().default("sedentary"),
  budgetMin: integer("budget_min"),
  budgetMax: integer("budget_max"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const professionalProfilesTable = pgTable("professional_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  specialty: text("specialty").notNull().default(""),
  bio: text("bio"),
  yearsExperience: integer("years_experience"),
  certifications: text("certifications").array().notNull().default([]),
  verificationStatus: text("verification_status").notNull().default("pending"), // pending | approved | rejected
  avgRating: real("avg_rating"),
  totalEngagements: integer("total_engagements").notNull().default(0),
  availabilityStatus: text("availability_status").notNull().default("open"), // open | booked
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertClientProfileSchema = createInsertSchema(clientProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertClientProfile = z.infer<typeof insertClientProfileSchema>;
export type ClientProfile = typeof clientProfilesTable.$inferSelect;

export const insertProfessionalProfileSchema = createInsertSchema(professionalProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProfessionalProfile = z.infer<typeof insertProfessionalProfileSchema>;
export type ProfessionalProfile = typeof professionalProfilesTable.$inferSelect;

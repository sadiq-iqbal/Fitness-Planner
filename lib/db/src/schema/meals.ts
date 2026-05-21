import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mealPlansTable = pgTable("meal_plans", {
  id: serial("id").primaryKey(),
  engagementId: integer("engagement_id").notNull(),
  nutritionistId: integer("nutritionist_id").notNull(),
  weekNumber: integer("week_number").notNull(),
  dailyCalories: integer("daily_calories"),
  proteinG: integer("protein_g"),
  carbsG: integer("carbs_g"),
  fatsG: integer("fats_g"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mealsTable = pgTable("meals", {
  id: serial("id").primaryKey(),
  planId: integer("plan_id").notNull(),
  dayOfWeek: text("day_of_week").notNull(),
  mealType: text("meal_type").notNull(), // breakfast | lunch | dinner | snack
  items: text("items").array().notNull().default([]),
  totalCalories: integer("total_calories"),
  notes: text("notes"),
});

export const mealLogsTable = pgTable("meal_logs", {
  id: serial("id").primaryKey(),
  engagementId: integer("engagement_id").notNull(),
  clientId: integer("client_id").notNull(),
  mealId: integer("meal_id"),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull(),
  compliance: text("compliance").notNull(), // full | partial | skipped
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMealPlanSchema = createInsertSchema(mealPlansTable).omit({ id: true, createdAt: true });
export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;
export type MealPlan = typeof mealPlansTable.$inferSelect;

export const insertMealSchema = createInsertSchema(mealsTable).omit({ id: true });
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Meal = typeof mealsTable.$inferSelect;

export const insertMealLogSchema = createInsertSchema(mealLogsTable).omit({ id: true, createdAt: true });
export type InsertMealLog = z.infer<typeof insertMealLogSchema>;
export type MealLog = typeof mealLogsTable.$inferSelect;

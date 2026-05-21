import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const workoutPlansTable = pgTable("workout_plans", {
  id: serial("id").primaryKey(),
  engagementId: integer("engagement_id").notNull(),
  trainerId: integer("trainer_id").notNull(),
  weekNumber: integer("week_number").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const workoutDaysTable = pgTable("workout_days", {
  id: serial("id").primaryKey(),
  planId: integer("plan_id").notNull(),
  dayOfWeek: text("day_of_week").notNull(),
  focusArea: text("focus_area"),
  durationMinutes: integer("duration_minutes"),
  notes: text("notes"),
  isRest: boolean("is_rest").notNull().default(false),
});

export const exercisesTable = pgTable("exercises", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull(),
  name: text("name").notNull(),
  sets: integer("sets"),
  reps: integer("reps"),
  restSeconds: integer("rest_seconds"),
  videoUrl: text("video_url"),
  notes: text("notes"),
  orderIndex: integer("order_index").notNull().default(0),
});

export const workoutLogsTable = pgTable("workout_logs", {
  id: serial("id").primaryKey(),
  engagementId: integer("engagement_id").notNull(),
  clientId: integer("client_id").notNull(),
  dayId: integer("day_id"),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull(),
  notes: text("notes"),
  rating: integer("rating"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertWorkoutPlanSchema = createInsertSchema(workoutPlansTable).omit({ id: true, createdAt: true });
export type InsertWorkoutPlan = z.infer<typeof insertWorkoutPlanSchema>;
export type WorkoutPlan = typeof workoutPlansTable.$inferSelect;

export const insertWorkoutDaySchema = createInsertSchema(workoutDaysTable).omit({ id: true });
export type InsertWorkoutDay = z.infer<typeof insertWorkoutDaySchema>;
export type WorkoutDay = typeof workoutDaysTable.$inferSelect;

export const insertExerciseSchema = createInsertSchema(exercisesTable).omit({ id: true });
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercisesTable.$inferSelect;

export const insertWorkoutLogSchema = createInsertSchema(workoutLogsTable).omit({ id: true, createdAt: true });
export type InsertWorkoutLog = z.infer<typeof insertWorkoutLogSchema>;
export type WorkoutLog = typeof workoutLogsTable.$inferSelect;

import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const engagementsTable = pgTable("engagements", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  clientId: integer("client_id").notNull(),
  trainerId: integer("trainer_id"),
  nutritionistId: integer("nutritionist_id"),
  status: text("status").notNull().default("active"), // active | paused | completed | disputed
  startDate: timestamp("start_date", { withTimezone: true }).notNull().defaultNow(),
  endDate: timestamp("end_date", { withTimezone: true }),
  totalAmount: integer("total_amount"),
  escrowStatus: text("escrow_status").notNull().default("held"), // held | released | refunded
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertEngagementSchema = createInsertSchema(engagementsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEngagement = z.infer<typeof insertEngagementSchema>;
export type Engagement = typeof engagementsTable.$inferSelect;

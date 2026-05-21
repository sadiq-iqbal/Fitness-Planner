import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const postsTable = pgTable("posts", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  tags: text("tags").array().notNull().default([]),
  needsTrainer: boolean("needs_trainer").notNull().default(false),
  needsNutritionist: boolean("needs_nutritionist").notNull().default(false),
  budgetMin: integer("budget_min"),
  budgetMax: integer("budget_max"),
  durationWeeks: integer("duration_weeks"),
  status: text("status").notNull().default("open"), // open | in_progress | completed | closed
  visibility: text("visibility").notNull().default("public"), // public | invite_only
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const bidsTable = pgTable("bids", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  professionalId: integer("professional_id").notNull(),
  proposalText: text("proposal_text"),
  price: integer("price"),
  estimatedWeeks: integer("estimated_weeks"),
  introOffer: text("intro_offer"),
  status: text("status").notNull().default("pending"), // pending | accepted | rejected
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPostSchema = createInsertSchema(postsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof postsTable.$inferSelect;

export const insertBidSchema = createInsertSchema(bidsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBid = z.infer<typeof insertBidSchema>;
export type Bid = typeof bidsTable.$inferSelect;

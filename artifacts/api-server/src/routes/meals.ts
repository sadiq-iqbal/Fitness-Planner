import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, mealPlansTable, mealsTable, mealLogsTable, usersTable } from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  ListMealPlansParams,
  CreateMealPlanParams,
  CreateMealPlanBody,
  GetMealPlanParams,
  ListMealLogsParams,
  LogMealParams,
  LogMealBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getUserByClerkId(clerkId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  return user;
}

// List meal plans
router.get("/engagements/:engagementId/meal-plans", async (req, res): Promise<void> => {
  const params = ListMealPlansParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const plans = await db.select().from(mealPlansTable)
    .where(eq(mealPlansTable.engagementId, params.data.engagementId))
    .orderBy(desc(mealPlansTable.weekNumber));

  res.json(plans);
});

// Create meal plan
router.post("/engagements/:engagementId/meal-plans", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const params = CreateMealPlanParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = CreateMealPlanBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [plan] = await db.insert(mealPlansTable).values({
    ...parsed.data,
    engagementId: params.data.engagementId,
    nutritionistId: user.id,
  }).returning();

  res.status(201).json(plan);
});

// Get meal plan with meals
router.get("/engagements/:engagementId/meal-plans/:planId", async (req, res): Promise<void> => {
  const params = GetMealPlanParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [plan] = await db.select().from(mealPlansTable).where(eq(mealPlansTable.id, params.data.planId));
  if (!plan) { res.status(404).json({ error: "Meal plan not found" }); return; }

  const meals = await db.select().from(mealsTable).where(eq(mealsTable.planId, plan.id));

  res.json({ ...plan, meals });
});

// List meal logs
router.get("/engagements/:engagementId/meal-logs", async (req, res): Promise<void> => {
  const params = ListMealLogsParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const logs = await db.select().from(mealLogsTable)
    .where(eq(mealLogsTable.engagementId, params.data.engagementId))
    .orderBy(desc(mealLogsTable.loggedAt));

  res.json(logs);
});

// Log a meal
router.post("/engagements/:engagementId/meal-logs", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const params = LogMealParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = LogMealBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [log] = await db.insert(mealLogsTable).values({
    ...parsed.data,
    engagementId: params.data.engagementId,
    clientId: user.id,
    loggedAt: new Date(parsed.data.loggedAt),
  }).returning();

  res.status(201).json(log);
});

export default router;

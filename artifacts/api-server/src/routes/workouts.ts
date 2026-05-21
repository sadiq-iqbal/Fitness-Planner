import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, workoutPlansTable, workoutDaysTable, exercisesTable, workoutLogsTable, usersTable } from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  ListWorkoutPlansParams,
  CreateWorkoutPlanParams,
  CreateWorkoutPlanBody,
  GetWorkoutPlanParams,
  ListWorkoutLogsParams,
  LogWorkoutParams,
  LogWorkoutBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getUserByClerkId(clerkId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  return user;
}

// List workout plans for engagement
router.get("/engagements/:engagementId/workout-plans", async (req, res): Promise<void> => {
  const params = ListWorkoutPlansParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const plans = await db.select().from(workoutPlansTable)
    .where(eq(workoutPlansTable.engagementId, params.data.engagementId))
    .orderBy(desc(workoutPlansTable.weekNumber));

  res.json(plans);
});

// Create workout plan
router.post("/engagements/:engagementId/workout-plans", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const params = CreateWorkoutPlanParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = CreateWorkoutPlanBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { days, ...planData } = parsed.data;

  const [plan] = await db.insert(workoutPlansTable).values({
    engagementId: params.data.engagementId,
    trainerId: user.id,
    weekNumber: planData.weekNumber,
  }).returning();

  // Insert days and exercises if provided
  if (days && days.length > 0) {
    for (const day of days) {
      const { exercises, ...dayData } = day;
      const [insertedDay] = await db.insert(workoutDaysTable).values({ ...dayData, planId: plan.id }).returning();
      if (exercises && exercises.length > 0) {
        for (const exercise of exercises) {
          await db.insert(exercisesTable).values({ ...exercise, dayId: insertedDay.id });
        }
      }
    }
  }

  res.status(201).json(plan);
});

// Get workout plan with days and exercises
router.get("/engagements/:engagementId/workout-plans/:planId", async (req, res): Promise<void> => {
  const params = GetWorkoutPlanParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [plan] = await db.select().from(workoutPlansTable).where(eq(workoutPlansTable.id, params.data.planId));
  if (!plan) { res.status(404).json({ error: "Workout plan not found" }); return; }

  const days = await db.select().from(workoutDaysTable).where(eq(workoutDaysTable.planId, plan.id));

  const daysWithExercises = await Promise.all(days.map(async (day) => {
    const exercises = await db.select().from(exercisesTable)
      .where(eq(exercisesTable.dayId, day.id))
      .orderBy(exercisesTable.orderIndex);
    return { ...day, exercises };
  }));

  res.json({ ...plan, days: daysWithExercises });
});

// List workout logs
router.get("/engagements/:engagementId/workout-logs", async (req, res): Promise<void> => {
  const params = ListWorkoutLogsParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const logs = await db.select().from(workoutLogsTable)
    .where(eq(workoutLogsTable.engagementId, params.data.engagementId))
    .orderBy(desc(workoutLogsTable.completedAt));

  res.json(logs);
});

// Log a workout
router.post("/engagements/:engagementId/workout-logs", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const params = LogWorkoutParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = LogWorkoutBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [log] = await db.insert(workoutLogsTable).values({
    ...parsed.data,
    engagementId: params.data.engagementId,
    clientId: user.id,
    completedAt: new Date(parsed.data.completedAt),
  }).returning();

  res.status(201).json(log);
});

export default router;

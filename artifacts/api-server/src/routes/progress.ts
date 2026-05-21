import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, progressEntriesTable, checkinsTable, usersTable } from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  ListProgressEntriesParams,
  CreateProgressEntryParams,
  CreateProgressEntryBody,
  ListCheckinsParams,
  CreateCheckinParams,
  CreateCheckinBody,
  AddCheckinFeedbackParams,
  AddCheckinFeedbackBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getUserByClerkId(clerkId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  return user;
}

// List progress entries
router.get("/engagements/:engagementId/progress", async (req, res): Promise<void> => {
  const params = ListProgressEntriesParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const entries = await db.select().from(progressEntriesTable)
    .where(eq(progressEntriesTable.engagementId, params.data.engagementId))
    .orderBy(desc(progressEntriesTable.loggedAt));

  res.json(entries);
});

// Create progress entry
router.post("/engagements/:engagementId/progress", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const params = CreateProgressEntryParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = CreateProgressEntryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [entry] = await db.insert(progressEntriesTable).values({
    ...parsed.data,
    engagementId: params.data.engagementId,
    clientId: user.id,
    loggedAt: new Date(parsed.data.loggedAt),
  }).returning();

  res.status(201).json(entry);
});

// List check-ins
router.get("/engagements/:engagementId/checkins", async (req, res): Promise<void> => {
  const params = ListCheckinsParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const checkins = await db.select().from(checkinsTable)
    .where(eq(checkinsTable.engagementId, params.data.engagementId))
    .orderBy(desc(checkinsTable.weekNumber));

  res.json(checkins);
});

// Create check-in
router.post("/engagements/:engagementId/checkins", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const params = CreateCheckinParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = CreateCheckinBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [checkin] = await db.insert(checkinsTable).values({
    ...parsed.data,
    engagementId: params.data.engagementId,
    clientId: user.id,
    submittedAt: new Date(),
  }).returning();

  res.status(201).json(checkin);
});

// Add feedback to check-in
router.patch("/engagements/:engagementId/checkins/:checkinId/feedback", async (req, res): Promise<void> => {
  const params = AddCheckinFeedbackParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = AddCheckinFeedbackBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [checkin] = await db.update(checkinsTable).set({
    professionalFeedback: parsed.data.feedback,
    feedbackAt: new Date(),
  }).where(eq(checkinsTable.id, params.data.checkinId)).returning();

  if (!checkin) { res.status(404).json({ error: "Check-in not found" }); return; }

  res.json(checkin);
});

export default router;

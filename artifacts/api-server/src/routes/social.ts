import { Router, type IRouter } from "express";
import { eq, desc, and } from "drizzle-orm";
import { db, messagesTable, reviewsTable, notificationsTable, usersTable } from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  GetEngagementMessagesParams,
  SendMessageParams,
  SendMessageBody,
  ListUserReviewsParams,
  CreateReviewBody,
  MarkNotificationReadParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getUserByClerkId(clerkId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  return user;
}

// Get messages for engagement
router.get("/engagements/:engagementId/messages", async (req, res): Promise<void> => {
  const params = GetEngagementMessagesParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const msgs = await db.select().from(messagesTable)
    .where(eq(messagesTable.engagementId, params.data.engagementId))
    .orderBy(desc(messagesTable.sentAt));

  const enriched = await Promise.all(msgs.map(async (m) => {
    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
    return { ...m, sender };
  }));

  res.json(enriched.reverse());
});

// Send a message
router.post("/engagements/:engagementId/messages", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [msg] = await db.insert(messagesTable).values({
    ...parsed.data,
    engagementId: params.data.engagementId,
    senderId: user.id,
  }).returning();

  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));
  res.status(201).json({ ...msg, sender });
});

// Create a review
router.post("/reviews", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [review] = await db.insert(reviewsTable).values({
    ...parsed.data,
    reviewerId: user.id,
  }).returning();

  res.status(201).json({ ...review, reviewer: user });
});

// Get reviews for a user
router.get("/users/:userId/reviews", async (req, res): Promise<void> => {
  const params = ListUserReviewsParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const reviews = await db.select().from(reviewsTable)
    .where(eq(reviewsTable.revieweeId, params.data.userId))
    .orderBy(desc(reviewsTable.createdAt));

  const enriched = await Promise.all(reviews.map(async (r) => {
    const [reviewer] = await db.select().from(usersTable).where(eq(usersTable.id, r.reviewerId));
    return { ...r, reviewer };
  }));

  res.json(enriched);
});

// List notifications
router.get("/notifications", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const notifications = await db.select().from(notificationsTable)
    .where(eq(notificationsTable.userId, user.id))
    .orderBy(desc(notificationsTable.createdAt));

  res.json(notifications);
});

// Mark notification as read
router.patch("/notifications/:notificationId/read", async (req, res): Promise<void> => {
  const params = MarkNotificationReadParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [notification] = await db.update(notificationsTable)
    .set({ read: true })
    .where(eq(notificationsTable.id, params.data.notificationId))
    .returning();

  if (!notification) { res.status(404).json({ error: "Notification not found" }); return; }

  res.json(notification);
});

// Mark all notifications as read
router.post("/notifications/read-all", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  await db.update(notificationsTable)
    .set({ read: true })
    .where(and(eq(notificationsTable.userId, user.id), eq(notificationsTable.read, false)));

  res.json({ success: true });
});

export default router;

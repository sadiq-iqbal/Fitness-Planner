import { Router, type IRouter } from "express";
import { eq, and, gte, desc } from "drizzle-orm";
import {
  db, engagementsTable, usersTable, clientProfilesTable,
  professionalProfilesTable, workoutLogsTable, mealLogsTable,
  progressEntriesTable, checkinsTable, notificationsTable,
  postsTable, bidsTable,
} from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  GetEngagementParams,
  GetEngagementOverviewParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getUserByClerkId(clerkId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  return user;
}

async function enrichEngagement(e: typeof engagementsTable.$inferSelect) {
  const [client] = await db.select().from(usersTable).where(eq(usersTable.id, e.clientId));

  let trainer = null;
  if (e.trainerId) {
    const [trainerUser] = await db.select().from(usersTable).where(eq(usersTable.id, e.trainerId));
    const [trainerProfile] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, e.trainerId));
    if (trainerUser) {
      trainer = {
        userId: trainerUser.id,
        name: trainerUser.name,
        avatarUrl: trainerUser.avatarUrl,
        specialty: trainerProfile?.specialty ?? "",
        bio: trainerProfile?.bio ?? null,
        yearsExperience: trainerProfile?.yearsExperience ?? null,
        avgRating: trainerProfile?.avgRating ?? null,
        totalEngagements: trainerProfile?.totalEngagements ?? 0,
        verificationStatus: trainerProfile?.verificationStatus ?? "pending",
        availabilityStatus: trainerProfile?.availabilityStatus ?? "open",
      };
    }
  }

  let nutritionist = null;
  if (e.nutritionistId) {
    const [nutUser] = await db.select().from(usersTable).where(eq(usersTable.id, e.nutritionistId));
    const [nutProfile] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, e.nutritionistId));
    if (nutUser) {
      nutritionist = {
        userId: nutUser.id,
        name: nutUser.name,
        avatarUrl: nutUser.avatarUrl,
        specialty: nutProfile?.specialty ?? "",
        bio: nutProfile?.bio ?? null,
        yearsExperience: nutProfile?.yearsExperience ?? null,
        avgRating: nutProfile?.avgRating ?? null,
        totalEngagements: nutProfile?.totalEngagements ?? 0,
        verificationStatus: nutProfile?.verificationStatus ?? "pending",
        availabilityStatus: nutProfile?.availabilityStatus ?? "open",
      };
    }
  }

  const [clientProfile] = await db.select().from(clientProfilesTable).where(eq(clientProfilesTable.userId, e.clientId));

  return { ...e, client, trainer, nutritionist, clientProfile };
}

// List current user's engagements
router.get("/engagements", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  let engagements: (typeof engagementsTable.$inferSelect)[] = [];

  if (user.role === "client") {
    engagements = await db.select().from(engagementsTable).where(eq(engagementsTable.clientId, user.id)).orderBy(desc(engagementsTable.createdAt));
  } else if (user.role === "trainer") {
    engagements = await db.select().from(engagementsTable).where(eq(engagementsTable.trainerId, user.id)).orderBy(desc(engagementsTable.createdAt));
  } else if (user.role === "nutritionist") {
    engagements = await db.select().from(engagementsTable).where(eq(engagementsTable.nutritionistId, user.id)).orderBy(desc(engagementsTable.createdAt));
  }

  res.json(engagements);
});

// Get single engagement
router.get("/engagements/:engagementId", async (req, res): Promise<void> => {
  const params = GetEngagementParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [engagement] = await db.select().from(engagementsTable).where(eq(engagementsTable.id, params.data.engagementId));
  if (!engagement) { res.status(404).json({ error: "Engagement not found" }); return; }

  const enriched = await enrichEngagement(engagement);
  res.json(enriched);
});

// Get engagement overview stats
router.get("/engagements/:engagementId/overview", async (req, res): Promise<void> => {
  const params = GetEngagementOverviewParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const engagementId = params.data.engagementId;

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);

  const workoutLogs = await db.select().from(workoutLogsTable).where(
    and(eq(workoutLogsTable.engagementId, engagementId), gte(workoutLogsTable.completedAt, weekStart))
  );

  const mealLogs = await db.select().from(mealLogsTable).where(
    and(eq(mealLogsTable.engagementId, engagementId), gte(mealLogsTable.loggedAt, weekStart))
  );

  const progressEntries = await db.select().from(progressEntriesTable)
    .where(eq(progressEntriesTable.engagementId, engagementId))
    .orderBy(desc(progressEntriesTable.loggedAt));

  const checkins = await db.select().from(checkinsTable)
    .where(eq(checkinsTable.engagementId, engagementId));

  const latestProgress = progressEntries[0];

  const bmi = null;

  // Recent activity notifications
  const notifications = await db.select().from(notificationsTable)
    .orderBy(desc(notificationsTable.createdAt))
    .limit(10);

  const recentActivity = notifications.map(n => ({
    id: String(n.id),
    type: n.type,
    message: n.message,
    link: n.link ?? null,
    createdAt: n.createdAt.toISOString(),
    user: null,
  }));

  res.json({
    engagementId,
    workoutsCompletedThisWeek: workoutLogs.length,
    totalWorkoutsThisWeek: 5,
    mealsLoggedThisWeek: mealLogs.length,
    totalMealsThisWeek: 21,
    latestWeight: latestProgress?.weightKg ?? null,
    latestBmi: bmi,
    checkinsThisWeek: checkins.filter(c => c.submittedAt && new Date(c.submittedAt) >= weekStart).length,
    pendingCheckins: checkins.filter(c => !c.submittedAt).length,
    recentActivity,
  });
});

// Dashboard stats
router.get("/dashboard/stats", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  let stats = {
    activeEngagements: 0,
    openBids: 0,
    totalEarnings: 0,
    pendingEscrow: 0,
    openPosts: 0,
    totalClients: 0,
    unreadNotifications: 0,
    completedEngagements: 0,
  };

  if (user.role === "client") {
    const engagements = await db.select().from(engagementsTable).where(eq(engagementsTable.clientId, user.id));
    const posts = await db.select().from(postsTable).where(eq(postsTable.clientId, user.id));
    const notifications = await db.select().from(notificationsTable).where(and(eq(notificationsTable.userId, user.id), eq(notificationsTable.read, false)));
    stats.activeEngagements = engagements.filter(e => e.status === "active").length;
    stats.completedEngagements = engagements.filter(e => e.status === "completed").length;
    stats.openPosts = posts.filter(p => p.status === "open").length;
    stats.unreadNotifications = notifications.length;
  } else {
    const engagements = await db.select().from(engagementsTable).where(
      user.role === "trainer" ? eq(engagementsTable.trainerId, user.id) : eq(engagementsTable.nutritionistId, user.id)
    );
    const bids = await db.select().from(bidsTable).where(eq(bidsTable.professionalId, user.id));
    const notifications = await db.select().from(notificationsTable).where(and(eq(notificationsTable.userId, user.id), eq(notificationsTable.read, false)));
    stats.activeEngagements = engagements.filter(e => e.status === "active").length;
    stats.completedEngagements = engagements.filter(e => e.status === "completed").length;
    stats.openBids = bids.filter(b => b.status === "pending").length;
    stats.totalEarnings = engagements.filter(e => e.status === "completed").reduce((acc, e) => acc + (e.totalAmount ?? 0), 0);
    stats.pendingEscrow = engagements.filter(e => e.escrowStatus === "held").reduce((acc, e) => acc + (e.totalAmount ?? 0), 0);
    stats.totalClients = engagements.length;
    stats.unreadNotifications = notifications.length;
  }

  res.json(stats);
});

// Dashboard activity feed
router.get("/dashboard/activity", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const notifications = await db.select().from(notificationsTable)
    .where(eq(notificationsTable.userId, user.id))
    .orderBy(desc(notificationsTable.createdAt))
    .limit(10);

  const activity = notifications.map(n => ({
    id: String(n.id),
    type: n.type,
    message: n.message,
    link: n.link ?? null,
    createdAt: n.createdAt.toISOString(),
    user: { id: user.id, name: user.name, avatarUrl: user.avatarUrl, email: user.email, role: user.role, clerkId: user.clerkId, isVerified: user.isVerified, createdAt: user.createdAt },
  }));

  res.json(activity);
});

export default router;

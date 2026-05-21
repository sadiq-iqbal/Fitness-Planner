import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, clientProfilesTable, professionalProfilesTable, reviewsTable } from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  GetMeResponse,
  UpdateMeBody,
  GetUserByIdParams,
  UpsertClientProfileBody,
  UpsertProfessionalProfileBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Sync / get current user (creates if doesn't exist)
router.get("/users/me", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  let [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));

  if (!user) {
    // Auto-create user from Clerk identity
    const email = (auth as any)?.sessionClaims?.email ?? `${clerkId}@fitbid.app`;
    const name = (auth as any)?.sessionClaims?.fullName ?? "New User";
    [user] = await db.insert(usersTable).values({ clerkId, email, name, role: "client" }).returning();
  }

  res.json(GetMeResponse.parse(user));
});

router.patch("/users/me", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = UpdateMeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.update(usersTable).set(parsed.data).where(eq(usersTable.clerkId, clerkId)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(GetMeResponse.parse(user));
});

// Client profile
router.get("/users/me/client-profile", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const [profile] = await db.select().from(clientProfilesTable).where(eq(clientProfilesTable.userId, user.id));
  if (!profile) { res.status(404).json({ error: "Client profile not found" }); return; }

  const bmi = profile.heightCm && profile.weightKg
    ? Math.round((profile.weightKg / ((profile.heightCm / 100) ** 2)) * 10) / 10
    : null;

  res.json({ ...profile, bmi });
});

router.put("/users/me/client-profile", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const parsed = UpsertClientProfileBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [existing] = await db.select().from(clientProfilesTable).where(eq(clientProfilesTable.userId, user.id));

  let profile;
  if (existing) {
    [profile] = await db.update(clientProfilesTable).set(parsed.data).where(eq(clientProfilesTable.userId, user.id)).returning();
  } else {
    [profile] = await db.insert(clientProfilesTable).values({ ...parsed.data, userId: user.id }).returning();
  }

  const bmi = profile.heightCm && profile.weightKg
    ? Math.round((profile.weightKg / ((profile.heightCm / 100) ** 2)) * 10) / 10
    : null;

  res.json({ ...profile, bmi });
});

// Professional profile
router.get("/users/me/professional-profile", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const [profile] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, user.id));
  if (!profile) { res.status(404).json({ error: "Professional profile not found" }); return; }

  res.json(profile);
});

router.put("/users/me/professional-profile", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const parsed = UpsertProfessionalProfileBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [existing] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, user.id));

  let profile;
  if (existing) {
    [profile] = await db.update(professionalProfilesTable).set(parsed.data).where(eq(professionalProfilesTable.userId, user.id)).returning();
  } else {
    [profile] = await db.insert(professionalProfilesTable).values({ ...parsed.data, userId: user.id }).returning();
  }

  res.json(profile);
});

// Public profile by userId
router.get("/users/:userId", async (req, res): Promise<void> => {
  const params = GetUserByIdParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  res.json(user);
});

router.get("/users/:userId/professional-profile", async (req, res): Promise<void> => {
  const params = GetUserByIdParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [profile] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, params.data.userId));
  if (!profile) { res.status(404).json({ error: "Profile not found" }); return; }

  res.json(profile);
});

router.get("/users/:userId/reviews", async (req, res): Promise<void> => {
  const params = GetUserByIdParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.revieweeId, params.data.userId));

  // Attach reviewer info
  const enriched = await Promise.all(reviews.map(async (r) => {
    const [reviewer] = await db.select().from(usersTable).where(eq(usersTable.id, r.reviewerId));
    return { ...r, reviewer };
  }));

  res.json(enriched);
});

// Professional directory
router.get("/users/professionals", async (req, res): Promise<void> => {
  const professionals = await db.select().from(professionalProfilesTable).where(
    eq(professionalProfilesTable.verificationStatus, "approved")
  );

  const enriched = await Promise.all(professionals.map(async (p) => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, p.userId));
    return {
      userId: p.userId,
      name: user?.name ?? "",
      avatarUrl: user?.avatarUrl ?? null,
      specialty: p.specialty,
      bio: p.bio,
      yearsExperience: p.yearsExperience,
      avgRating: p.avgRating,
      totalEngagements: p.totalEngagements,
      verificationStatus: p.verificationStatus,
      availabilityStatus: p.availabilityStatus,
    };
  }));

  res.json(enriched);
});

export default router;

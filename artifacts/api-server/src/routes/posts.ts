import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, postsTable, bidsTable, usersTable, professionalProfilesTable, engagementsTable } from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  GetPostParams,
  CreatePostBody,
  UpdatePostBody,
  UpdatePostParams,
  ListBidsForPostParams,
  CreateBidParams,
  CreateBidBody,
  AcceptBidParams,
  RejectBidParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getUserByClerkId(clerkId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
  return user;
}

async function enrichPost(post: typeof postsTable.$inferSelect) {
  const [client] = await db.select().from(usersTable).where(eq(usersTable.id, post.clientId));
  const bids = await db.select().from(bidsTable).where(eq(bidsTable.postId, post.id));
  return { ...post, bidCount: bids.length, client };
}

// List all open posts
router.get("/posts", async (req, res): Promise<void> => {
  const posts = await db.select().from(postsTable).orderBy(desc(postsTable.createdAt));
  const enriched = await Promise.all(posts.map(enrichPost));
  res.json(enriched);
});

// Create a post
router.post("/posts", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [post] = await db.insert(postsTable).values({ ...parsed.data, clientId: user.id }).returning();
  const enriched = await enrichPost(post);
  res.status(201).json(enriched);
});

// My posts
router.get("/posts/my", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const posts = await db.select().from(postsTable).where(eq(postsTable.clientId, user.id)).orderBy(desc(postsTable.createdAt));
  const enriched = await Promise.all(posts.map(enrichPost));
  res.json(enriched);
});

// Get single post with bids
router.get("/posts/:postId", async (req, res): Promise<void> => {
  const params = GetPostParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, params.data.postId));
  if (!post) { res.status(404).json({ error: "Post not found" }); return; }

  const [client] = await db.select().from(usersTable).where(eq(usersTable.id, post.clientId));
  const bidsRaw = await db.select().from(bidsTable).where(eq(bidsTable.postId, post.id)).orderBy(desc(bidsTable.createdAt));

  const bids = await Promise.all(bidsRaw.map(async (bid) => {
    const [profUser] = await db.select().from(usersTable).where(eq(usersTable.id, bid.professionalId));
    const [profProfile] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, bid.professionalId));
    return {
      ...bid,
      professional: {
        userId: bid.professionalId,
        name: profUser?.name ?? "",
        avatarUrl: profUser?.avatarUrl ?? null,
        specialty: profProfile?.specialty ?? "",
        bio: profProfile?.bio ?? null,
        yearsExperience: profProfile?.yearsExperience ?? null,
        avgRating: profProfile?.avgRating ?? null,
        totalEngagements: profProfile?.totalEngagements ?? 0,
        verificationStatus: profProfile?.verificationStatus ?? "pending",
        availabilityStatus: profProfile?.availabilityStatus ?? "open",
      },
    };
  }));

  res.json({ ...post, bidCount: bids.length, client, bids });
});

// Update a post
router.patch("/posts/:postId", async (req, res): Promise<void> => {
  const params = UpdatePostParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = UpdatePostBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [post] = await db.update(postsTable).set(parsed.data).where(eq(postsTable.id, params.data.postId)).returning();
  if (!post) { res.status(404).json({ error: "Post not found" }); return; }

  const enriched = await enrichPost(post);
  res.json(enriched);
});

// List bids for a post
router.get("/posts/:postId/bids", async (req, res): Promise<void> => {
  const params = ListBidsForPostParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const bidsRaw = await db.select().from(bidsTable).where(eq(bidsTable.postId, params.data.postId)).orderBy(desc(bidsTable.createdAt));

  const bids = await Promise.all(bidsRaw.map(async (bid) => {
    const [profUser] = await db.select().from(usersTable).where(eq(usersTable.id, bid.professionalId));
    const [profProfile] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, bid.professionalId));
    return {
      ...bid,
      professional: {
        userId: bid.professionalId,
        name: profUser?.name ?? "",
        avatarUrl: profUser?.avatarUrl ?? null,
        specialty: profProfile?.specialty ?? "",
        bio: profProfile?.bio ?? null,
        yearsExperience: profProfile?.yearsExperience ?? null,
        avgRating: profProfile?.avgRating ?? null,
        totalEngagements: profProfile?.totalEngagements ?? 0,
        verificationStatus: profProfile?.verificationStatus ?? "pending",
        availabilityStatus: profProfile?.availabilityStatus ?? "open",
      },
    };
  }));

  res.json(bids);
});

// Submit a bid
router.post("/posts/:postId/bids", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const params = CreateBidParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const parsed = CreateBidBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const [bid] = await db.insert(bidsTable).values({
    ...parsed.data,
    postId: params.data.postId,
    professionalId: user.id,
  }).returning();

  res.status(201).json(bid);
});

// My bids (for professionals)
router.get("/bids/my", async (req, res): Promise<void> => {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const user = await getUserByClerkId(auth.userId);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }

  const bids = await db.select().from(bidsTable).where(eq(bidsTable.professionalId, user.id)).orderBy(desc(bidsTable.createdAt));

  const enriched = await Promise.all(bids.map(async (bid) => {
    const [profProfile] = await db.select().from(professionalProfilesTable).where(eq(professionalProfilesTable.userId, user.id));
    return {
      ...bid,
      professional: {
        userId: user.id,
        name: user.name,
        avatarUrl: user.avatarUrl,
        specialty: profProfile?.specialty ?? "",
        bio: profProfile?.bio ?? null,
        yearsExperience: profProfile?.yearsExperience ?? null,
        avgRating: profProfile?.avgRating ?? null,
        totalEngagements: profProfile?.totalEngagements ?? 0,
        verificationStatus: profProfile?.verificationStatus ?? "pending",
        availabilityStatus: profProfile?.availabilityStatus ?? "open",
      },
    };
  }));

  res.json(enriched);
});

// Accept a bid — creates an engagement
router.post("/bids/:bidId/accept", async (req, res): Promise<void> => {
  const params = AcceptBidParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [bid] = await db.select().from(bidsTable).where(eq(bidsTable.id, params.data.bidId));
  if (!bid) { res.status(404).json({ error: "Bid not found" }); return; }

  // Mark bid as accepted
  await db.update(bidsTable).set({ status: "accepted" }).where(eq(bidsTable.id, bid.id));

  // Get the post to find out what type of professional this bid is for
  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, bid.postId));
  if (!post) { res.status(404).json({ error: "Post not found" }); return; }

  // Get the professional's role
  const [profUser] = await db.select().from(usersTable).where(eq(usersTable.id, bid.professionalId));

  // Check if an engagement already exists for this post
  const [existingEngagement] = await db.select().from(engagementsTable).where(eq(engagementsTable.postId, bid.postId));

  let engagement;
  if (existingEngagement) {
    // Update the existing engagement to add this professional
    const updates: Record<string, number> = {};
    if (profUser?.role === "trainer") updates.trainerId = bid.professionalId;
    if (profUser?.role === "nutritionist") updates.nutritionistId = bid.professionalId;
    [engagement] = await db.update(engagementsTable).set(updates).where(eq(engagementsTable.id, existingEngagement.id)).returning();
  } else {
    // Create a new engagement
    const engagementData: Record<string, unknown> = {
      postId: bid.postId,
      clientId: post.clientId,
      totalAmount: bid.price,
    };
    if (profUser?.role === "trainer") engagementData.trainerId = bid.professionalId;
    if (profUser?.role === "nutritionist") engagementData.nutritionistId = bid.professionalId;

    [engagement] = await db.insert(engagementsTable).values(engagementData as any).returning();

    // Update post status
    await db.update(postsTable).set({ status: "in_progress" }).where(eq(postsTable.id, bid.postId));
  }

  res.json(engagement);
});

// Reject a bid
router.post("/bids/:bidId/reject", async (req, res): Promise<void> => {
  const params = RejectBidParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [bid] = await db.update(bidsTable).set({ status: "rejected" }).where(eq(bidsTable.id, params.data.bidId)).returning();
  if (!bid) { res.status(404).json({ error: "Bid not found" }); return; }

  res.json(bid);
});

export default router;

import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, kitsTable, usersTable } from "@workspace/db";
import { GetStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (req, res): Promise<void> => {
  const userId = (req.session as any).userId;
  if (!userId) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  const [kitCounts] = await db.select({
    total: sql<number>`count(*)::int`,
    pending: sql<number>`count(*) filter (where status = 'pending')::int`,
    inProgress: sql<number>`count(*) filter (where status = 'in-progress')::int`,
    completed: sql<number>`count(*) filter (where status = 'completed')::int`,
  }).from(kitsTable);

  const [userCounts] = await db.select({
    total: sql<number>`count(*)::int`,
  }).from(usersTable);

  const recent = await db.select({
    id: kitsTable.id,
    name: kitsTable.name,
    status: kitsTable.status,
    updatedAt: kitsTable.updatedAt,
  }).from(kitsTable).orderBy(sql`${kitsTable.updatedAt} desc`).limit(5);

  res.json(GetStatsResponse.parse({
    totalKits: kitCounts.total,
    pendingKits: kitCounts.pending,
    inProgressKits: kitCounts.inProgress,
    completedKits: kitCounts.completed,
    totalUsers: userCounts.total,
    recentActivity: recent.map(r => ({
      ...r,
      updatedAt: r.updatedAt.toISOString(),
    })),
  }));
});

export default router;

import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { purchases, packages, notifications } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";

export const purchaseRouter = createRouter({
  // Create a purchase (simulated Stripe checkout)
  create: authedQuery
    .input(z.object({
      packageId: z.number(),
      stripeSessionId: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const pkg = await db.query.packages.findFirst({
        where: eq(packages.id, input.packageId),
      });
      if (!pkg) throw new Error("Package not found");

      const [result] = await db.insert(purchases).values({
        userId: ctx.user.id,
        packageId: input.packageId,
        stripeSessionId: input.stripeSessionId || `sim_${Date.now()}`,
        totalSessions: pkg.sessionCount,
        remainingSessions: pkg.sessionCount,
        pricePaid: pkg.priceAed,
        status: "paid",
        paidAt: new Date(),
      }).$returningId();

      const purchaseId = result.id;

      // Create notification for admin
      await db.insert(notifications).values({
        type: "purchase",
        userId: ctx.user.id,
        userName: ctx.user.name || "Unknown",
        userEmail: ctx.user.email || "",
        message: `${ctx.user.name || "A client"} purchased ${pkg.name} for AED ${pkg.priceAed}`,
      });

      return db.query.purchases.findFirst({
        where: eq(purchases.id, purchaseId),
        with: { package: true },
      });
    }),

  // Get current user's active purchases (with remaining sessions)
  myPurchases: authedQuery.query(async ({ ctx }) => {
    return getDb().query.purchases.findMany({
      where: and(
        eq(purchases.userId, ctx.user.id),
        eq(purchases.status, "paid")
      ),
      orderBy: [desc(purchases.createdAt)],
      with: { package: true },
    });
  }),

  // Get purchases with remaining sessions (for booking)
  myActiveCredits: authedQuery.query(async ({ ctx }) => {
    const results = await getDb().query.purchases.findMany({
      where: and(
        eq(purchases.userId, ctx.user.id),
        eq(purchases.status, "paid")
      ),
      orderBy: [desc(purchases.createdAt)],
      with: { package: true },
    });
    return results.filter(p => p.remainingSessions > 0);
  }),

  // Deduct one session from a purchase
  deductSession: authedQuery
    .input(z.object({ purchaseId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const purchase = await db.query.purchases.findFirst({
        where: eq(purchases.id, input.purchaseId),
      });
      if (!purchase || purchase.userId !== ctx.user.id) {
        throw new Error("Purchase not found");
      }
      if (purchase.remainingSessions <= 0) {
        throw new Error("No sessions remaining");
      }
      await db.update(purchases)
        .set({ remainingSessions: purchase.remainingSessions - 1 })
        .where(eq(purchases.id, input.purchaseId));
      return { success: true, remaining: purchase.remainingSessions - 1 };
    }),
});

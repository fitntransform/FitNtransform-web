import { z } from "zod";
import { createRouter, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { users, purchases, bookings, notifications } from "@db/schema";
import { eq, desc, sql, count } from "drizzle-orm";

export const adminRouter = createRouter({
  // Dashboard stats
  stats: adminQuery.query(async () => {
    const db = getDb();
    const [userCount] = await db.select({ count: count() }).from(users);
    const [purchaseCount] = await db.select({ count: count() }).from(purchases).where(eq(purchases.status, "paid"));
    const [bookingCount] = await db.select({ count: count() }).from(bookings);
    const [notificationCount] = await db.select({ count: count() }).from(notifications).where(eq(notifications.isRead, false));

    // Total revenue
    const [revenueResult] = await db
      .select({ total: sql<number>`COALESCE(SUM(${purchases.pricePaid}), 0)` })
      .from(purchases)
      .where(eq(purchases.status, "paid"));

    return {
      totalClients: userCount.count,
      totalPurchases: purchaseCount.count,
      totalBookings: bookingCount.count,
      unreadNotifications: notificationCount.count,
      totalRevenue: revenueResult.total,
    };
  }),

  // All clients with their purchases
  clients: adminQuery.query(async () => {
    const db = getDb();
    const allUsers = await db.query.users.findMany({
      orderBy: [desc(users.createdAt)],
      with: {
        purchases: {
          where: eq(purchases.status, "paid"),
          with: { package: true },
        },
        bookings: true,
      },
    });
    return allUsers;
  }),

  // All bookings
  allBookings: adminQuery.query(async () => {
    return getDb().query.bookings.findMany({
      orderBy: [desc(bookings.createdAt)],
      with: { user: true, purchase: { with: { package: true } } },
    });
  }),

  // All purchases
  allPurchases: adminQuery.query(async () => {
    return getDb().query.purchases.findMany({
      orderBy: [desc(purchases.createdAt)],
      with: { user: true, package: true },
    });
  }),

  // Notifications
  notifications: adminQuery.query(async () => {
    return getDb().query.notifications.findMany({
      orderBy: [desc(notifications.createdAt)],
      limit: 50,
    });
  }),

  // Mark notification as read
  markRead: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.id, input.id));
      return { success: true };
    }),

  // Mark all notifications as read
  markAllRead: adminQuery.mutation(async () => {
    await getDb().update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.isRead, false));
    return { success: true };
  }),
});

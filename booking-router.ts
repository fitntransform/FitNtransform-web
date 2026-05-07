import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { bookings, purchases, notifications } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";

export const bookingRouter = createRouter({
  // Create a booking (deducts 1 session from purchase)
  create: authedQuery
    .input(z.object({
      purchaseId: z.number(),
      bookingDate: z.string(),
      bookingTime: z.string(),
      serviceName: z.string(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();

      // Verify purchase belongs to user and has sessions remaining
      const purchase = await db.query.purchases.findFirst({
        where: eq(purchases.id, input.purchaseId),
      });
      if (!purchase || purchase.userId !== ctx.user.id) {
        throw new Error("Purchase not found or unauthorized");
      }
      if (purchase.remainingSessions <= 0) {
        throw new Error("No sessions remaining in this package");
      }

      // Deduct one session
      await db.update(purchases)
        .set({ remainingSessions: purchase.remainingSessions - 1 })
        .where(eq(purchases.id, input.purchaseId));

      // Create booking
      const [result] = await db.insert(bookings).values({
        userId: ctx.user.id,
        purchaseId: input.purchaseId,
        bookingDate: input.bookingDate,
        bookingTime: input.bookingTime,
        serviceName: input.serviceName,
        notes: input.notes || "",
        status: "confirmed",
      }).$returningId();

      // Create notification for admin
      await db.insert(notifications).values({
        type: "booking",
        userId: ctx.user.id,
        userName: ctx.user.name || "Unknown",
        userEmail: ctx.user.email || "",
        message: `${ctx.user.name || "A client"} booked ${input.serviceName} on ${input.bookingDate} at ${input.bookingTime}`,
      });

      return db.query.bookings.findFirst({
        where: eq(bookings.id, result.id),
        with: { purchase: true },
      });
    }),

  // Get current user's bookings
  myBookings: authedQuery.query(async ({ ctx }) => {
    return getDb().query.bookings.findMany({
      where: eq(bookings.userId, ctx.user.id),
      orderBy: [desc(bookings.createdAt)],
      with: { purchase: true },
    });
  }),

  // Cancel a booking
  cancel: authedQuery
    .input(z.object({ bookingId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const booking = await db.query.bookings.findFirst({
        where: eq(bookings.id, input.bookingId),
      });
      if (!booking || booking.userId !== ctx.user.id) {
        throw new Error("Booking not found");
      }

      // Restore the session
      const purchase = await db.query.purchases.findFirst({
        where: eq(purchases.id, booking.purchaseId),
      });
      if (purchase) {
        await db.update(purchases)
          .set({ remainingSessions: purchase.remainingSessions + 1 })
          .where(eq(purchases.id, booking.purchaseId));
      }

      await db.update(bookings)
        .set({ status: "cancelled" })
        .where(eq(bookings.id, input.bookingId));

      // Create notification
      await db.insert(notifications).values({
        type: "cancellation",
        userId: ctx.user.id,
        userName: ctx.user.name || "Unknown",
        userEmail: ctx.user.email || "",
        message: `${ctx.user.name || "A client"} cancelled a booking on ${booking.bookingDate} at ${booking.bookingTime}`,
      });

      return { success: true };
    }),
});

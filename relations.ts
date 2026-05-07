import { relations } from "drizzle-orm";
import { users, packages, purchases, bookings, notifications } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  purchases: many(purchases),
  bookings: many(bookings),
}));

export const packagesRelations = relations(packages, ({ many }) => ({
  purchases: many(purchases),
}));

export const purchasesRelations = relations(purchases, ({ one, many }) => ({
  user: one(users, { fields: [purchases.userId], references: [users.id] }),
  package: one(packages, { fields: [purchases.packageId], references: [packages.id] }),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, { fields: [bookings.userId], references: [users.id] }),
  purchase: one(purchases, { fields: [bookings.purchaseId], references: [purchases.id] }),
}));

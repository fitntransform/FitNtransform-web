import { createRouter, publicQuery } from "./middleware";
import { authRouter } from "./auth-router";
import { packageRouter } from "./package-router";
import { purchaseRouter } from "./purchase-router";
import { bookingRouter } from "./booking-router";
import { adminRouter } from "./admin-router";

export const appRouter = createRouter({
  ping: publicQuery.query(() => "pong"),
  auth: authRouter,
  package: packageRouter,
  purchase: purchaseRouter,
  booking: bookingRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;

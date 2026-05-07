import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { packages } from "@db/schema";
import { eq } from "drizzle-orm";

export const packageRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.packages.findMany({
      where: eq(packages.isActive, true),
      orderBy: (p, { asc }) => [asc(p.sortOrder)],
    });
  }),

  bySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      return getDb().query.packages.findFirst({
        where: eq(packages.slug, input.slug),
      });
    }),
});

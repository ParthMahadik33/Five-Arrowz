import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Load Next.js local environment first, then fall back to .env
config({ path: ".env.local" });
config({ path: ".env" });

/**
 * Prisma 7 configuration for Five Arrowz Hotel.
 *
 * - Prefers DIRECT_URL (non-pooled port) for schema migrations on hosted
 *   PostgreSQL providers (Neon, Supabase), falling back to DATABASE_URL.
 * - Uses process.env lookups rather than throwing eagerly so `prisma validate`
 *   and `prisma generate` succeed in fresh environments before .env.local exists.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url:
      process.env.DATABASE_URL_UNPOOLED ||
      process.env.DIRECT_URL ||
      process.env.DATABASE_URL,
  },
});

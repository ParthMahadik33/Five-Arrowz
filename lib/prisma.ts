import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

/**
 * Reusable Prisma 7 + PostgreSQL (@prisma/adapter-pg) client singleton.
 *
 * - Caches both the underlying `pg.Pool` and `PrismaClient` on `globalThis`
 *   in non-production environments to prevent exhausting PostgreSQL connections
 *   during Next.js development hot reloads.
 * - Uses `@prisma/adapter-pg`, the recommended driver adapter for Prisma 7.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL environment variable is not configured. Copy .env.example to .env.local and set your PostgreSQL connection string."
    );
  }

  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString,
      max: process.env.NODE_ENV === "production" ? 10 : 5,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pgPool = pool;
  }

  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });
}

/**
 * Lazily returns the singleton PrismaClient instance so importing this module
 * during static Next.js builds does not fail when DATABASE_URL is absent.
 */
export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

/**
 * Convenience proxy export allowing standard `prisma.model.findMany(...)` calls
 * while preserving lazy initialization and dev hot-reload singleton safety.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export type { PrismaClient };

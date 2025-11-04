import { PrismaClient } from "@prisma/client";

// Reuse a single PrismaClient instance across the app to avoid connection churn.
const prisma = globalThis.__prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__prisma = prisma;
}

export default prisma;

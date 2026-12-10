import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __starPromotersPrisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.__starPromotersPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__starPromotersPrisma = prisma;
}

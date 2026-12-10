export * from "@prisma/client";
export { prisma } from "./client";

/**
 * Serializes Prisma objects containing BigInt and Decimal safely into plain JSON values.
 */
export function serializeRecord<T>(data: T): T {
  return JSON.parse(
    JSON.stringify(data, (_key, value) => {
      if (typeof value === "bigint") {
        return Number(value);
      }
      if (value && typeof value === "object" && typeof value.toNumber === "function") {
        return value.toNumber();
      }
      return value;
    })
  );
}

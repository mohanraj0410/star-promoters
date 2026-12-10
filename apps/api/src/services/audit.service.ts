import { prisma } from "@star-promoters/database";

export async function writeAuditLog(params: {
  userId?: string | null;
  userName?: string | null;
  userRole?: string | null;
  entity: string;
  entityId: string;
  action: string;
  field?: string | null;
  oldValue?: unknown;
  newValue?: unknown;
  ip?: string | null;
}) {
  return prisma.auditLog.create({
    data: {
      userId: params.userId ?? null,
      userName: params.userName ?? null,
      userRole: params.userRole ?? null,
      entity: params.entity,
      entityId: params.entityId,
      action: params.action,
      field: params.field ?? null,
      oldValue:
        params.oldValue !== undefined && params.oldValue !== null
          ? typeof params.oldValue === "string"
            ? params.oldValue
            : JSON.stringify(params.oldValue)
          : null,
      newValue:
        params.newValue !== undefined && params.newValue !== null
          ? typeof params.newValue === "string"
            ? params.newValue
            : JSON.stringify(params.newValue)
          : null,
      ip: params.ip ?? null,
    },
  });
}

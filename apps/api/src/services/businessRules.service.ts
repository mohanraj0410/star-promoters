import { prisma } from "@star-promoters/database";

export interface EcosystemBusinessRules {
  reservationAmountPaise: number;
  blockDurationMinutes: number;
  maxActiveBlocksPerMobile: number;
  reservationValidityDays: number;
  reservationReminderDay: number;
  maxReservationExtensionDays: number;
  bookingBalanceReminderDay: number;
  inventoryFreshnessHours: number;
  allowDualCustomerHoldInCrm: boolean;
  refundPolicyMode: string;
  refundDeductionPaise: number;
  leadRetentionDays: number;
  whatsappPartialTimeoutMinutes: number;
  whatsappDuplicateWindowDays: number;
  crmSyncRetryMaxAttempts: number;
  requireApprovalForPublishedBoundaryChange: boolean;
}

const DEFAULT_RULES: EcosystemBusinessRules = {
  reservationAmountPaise: 1000000,
  blockDurationMinutes: 15,
  maxActiveBlocksPerMobile: 3,
  reservationValidityDays: 5,
  reservationReminderDay: 4,
  maxReservationExtensionDays: 5,
  bookingBalanceReminderDay: 7,
  inventoryFreshnessHours: 24,
  allowDualCustomerHoldInCrm: true,
  refundPolicyMode: "FULL_REFUND_DEV_DEFAULT",
  refundDeductionPaise: 0,
  leadRetentionDays: 1095,
  whatsappPartialTimeoutMinutes: 30,
  whatsappDuplicateWindowDays: 30,
  crmSyncRetryMaxAttempts: 4,
  requireApprovalForPublishedBoundaryChange: true,
};

export async function getBusinessRules(): Promise<EcosystemBusinessRules> {
  const setting = await prisma.siteSetting.findUnique({ where: { key: "business_rules" } });
  if (!setting || typeof setting.valueJson !== "object" || !setting.valueJson) {
    return DEFAULT_RULES;
  }
  return {
    ...DEFAULT_RULES,
    ...(setting.valueJson as Partial<EcosystemBusinessRules>),
  };
}

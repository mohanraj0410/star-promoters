import { z } from "zod";

export const indianMobileSchema = z
  .string()
  .trim()
  .min(8, "Enter a valid mobile number")
  .max(18, "Mobile number is too long")
  .refine((val) => val.replace(/\D/g, "").length >= 8, "Mobile number must contain at least 8 digits");

export const createLeadSchema = z.object({
  formType: z.enum([
    "BOOK_SITE_VISIT",
    "REQUEST_CALLBACK",
    "GENERAL_ENQUIRY",
    "NOTIFY_LAUNCH",
    "NOTIFY_AREA",
    "ONLINE_RESERVATION",
    "WHATSAPP_FLOW",
    "MANUAL",
    "FACEBOOK_AD",
    "SITE_OFFICE",
  ]),
  projectId: z.string().optional().nullable(),
  plotId: z.string().optional().nullable(),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  mobile: indianMobileSchema,
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  city: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  nri: z.boolean().optional().default(false),
  visitDate: z.string().optional().nullable(),
  visitSlot: z.string().optional().nullable(),
  pickupNeeded: z.boolean().optional().default(false),
  budgetBand: z.string().optional().nullable(),
  preferredLocation: z.string().optional().nullable(),
  timeline: z.string().optional().nullable(),
  lookingFor: z.string().optional().nullable(),
  message: z.string().trim().max(1000).optional().nullable(),
  utmSource: z.string().max(120).optional().nullable(),
  utmMedium: z.string().max(120).optional().nullable(),
  utmCampaign: z.string().max(150).optional().nullable(),
  pageUrl: z.string().max(500).optional().nullable(),
  idempotencyKey: z.string().max(120).optional().nullable(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please accept the privacy notice to submit" }),
  }),
  noticeVersion: z.string().default("dpdp-v1"),
});

export const otpSendSchema = z.object({
  mobile: indianMobileSchema,
  purpose: z.enum(["RESERVATION", "LOGIN_2FA"]).default("RESERVATION"),
});

export const otpVerifySchema = z.object({
  mobile: indianMobileSchema,
  code: z.string().trim().length(6, "Enter the 6-digit OTP"),
  purpose: z.enum(["RESERVATION", "LOGIN_2FA"]).default("RESERVATION"),
});

export const createReservationSchema = z.object({
  type: z.enum(["PLOT", "LAUNCH"]).default("PLOT"),
  projectId: z.string().min(1),
  plotId: z.string().optional().nullable(),
  buyerName: z.string().trim().min(2).max(120),
  buyerMobile: indianMobileSchema,
  buyerEmail: z.string().trim().email("Valid email address is required"),
  buyerCity: z.string().trim().min(2).max(100),
  buyerCountry: z.string().trim().min(2).max(100),
  nri: z.boolean().default(false),
  termsVersionId: z.string().min(1),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must read and accept the reservation terms" }),
  }),
  otpToken: z.string().min(10, "Mobile OTP verification is required"),
  utmSource: z.string().optional().nullable(),
  utmMedium: z.string().optional().nullable(),
  utmCampaign: z.string().optional().nullable(),
  pageUrl: z.string().optional().nullable(),
});

export const createBookingSchema = z.object({
  reservationId: z.string().optional().nullable(),
  customerId: z.string().optional().nullable(),
  customerName: z.string().min(2).optional(),
  customerMobile: indianMobileSchema.optional(),
  customerEmail: z.string().email().optional().or(z.literal("")),
  projectId: z.string().min(1),
  plotId: z.string().min(1),
  bookingRole: z.enum(["PRIMARY", "SECONDARY_HOLD"]).default("PRIMARY"),
  paymentType: z.enum(["READY_CASH", "BANK_LOAN"]),
  propertyLoanType: z.enum(["LAND", "LAND_AND_BUILDING", "READY_TO_OCCUPY"]).default("LAND"),
  customerEmploymentType: z.enum(["SELF_EMPLOYED", "SALARIED"]).default("SALARIED"),
  bookingAmountPaise: z.number().int().positive("Booking amount must be greater than zero"),
  totalAgreedPricePaise: z.number().int().positive(),
  receiptVoucherNo: z.string().trim().min(2, "Receipt voucher reference number is mandatory"),
  bookingDate: z.string().optional(),
  agreementRef: z.string().optional().nullable(),
});

export const recordDisbursementSchema = z.object({
  subStage: z.string().min(1),
  milestone: z.string().optional().nullable(),
  bankName: z.string().trim().min(2, "Bank name is required"),
  mode: z.enum(["CHEQUE", "RTGS", "BANK_TRANSFER"]),
  referenceNo: z.string().trim().min(2, "Payment reference number is required"),
  disbursementDate: z.string().min(1),
  amountPaise: z.number().int().positive("Amount must be greater than zero"),
  notes: z.string().optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
  twoFactorCode: z.string().optional(),
  appScope: z.enum(["cms", "crm", "api"]).default("cms"),
});

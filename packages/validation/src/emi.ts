import { z } from "zod";

export interface EmiInput {
  propertyValueRupees: number;
  downPaymentRupees: number;
  annualInterestRatePercent: number;
  termYears: number;
}

export interface EmiResult {
  propertyValueRupees: number;
  downPaymentRupees: number;
  loanAmountRupees: number;
  monthlyRate: number;
  months: number;
  monthlyEmiRupees: number;
  totalPayableRupees: number;
  totalInterestRupees: number;
  disclaimer: string;
}

export const EMI_DISCLAIMER = "Illustrative estimate. Actual loan terms depend on the lender.";

export const emiSchema = z
  .object({
    propertyValueRupees: z.number().positive("Property value must be greater than zero"),
    downPaymentRupees: z.number().min(0, "Down payment cannot be negative"),
    annualInterestRatePercent: z.number().min(0, "Interest rate cannot be negative").max(40, "Interest rate seems too high"),
    termYears: z.number().positive("Loan term must be positive").max(40, "Maximum loan term is 40 years"),
  })
  .refine((data) => data.downPaymentRupees <= data.propertyValueRupees, {
    message: "Down payment cannot exceed total property value",
    path: ["downPaymentRupees"],
  });

/**
 * Computes monthly reducing-balance EMI per SOP 2 & PRD FR-EMI.
 * - If rate == 0: EMI = P / n
 * - If full down payment (P == 0): EMI = 0
 */
export function calculateEmi(input: EmiInput): EmiResult {
  const parsed = emiSchema.parse(input);
  const loanAmountRupees = Math.max(0, parsed.propertyValueRupees - parsed.downPaymentRupees);
  const months = Math.round(parsed.termYears * 12);

  if (loanAmountRupees === 0) {
    return {
      propertyValueRupees: parsed.propertyValueRupees,
      downPaymentRupees: parsed.downPaymentRupees,
      loanAmountRupees: 0,
      monthlyRate: 0,
      months,
      monthlyEmiRupees: 0,
      totalPayableRupees: 0,
      totalInterestRupees: 0,
      disclaimer: EMI_DISCLAIMER,
    };
  }

  const monthlyRate = parsed.annualInterestRatePercent / 1200;
  let monthlyEmi: number;

  if (monthlyRate === 0) {
    monthlyEmi = loanAmountRupees / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyEmi = (loanAmountRupees * monthlyRate * factor) / (factor - 1);
  }

  const roundedEmi = Math.round(monthlyEmi);
  const totalPayable = Math.round(monthlyEmi * months);
  const totalInterest = Math.max(0, totalPayable - loanAmountRupees);

  return {
    propertyValueRupees: parsed.propertyValueRupees,
    downPaymentRupees: parsed.downPaymentRupees,
    loanAmountRupees,
    monthlyRate,
    months,
    monthlyEmiRupees: roundedEmi,
    totalPayableRupees: totalPayable,
    totalInterestRupees: totalInterest,
    disclaimer: EMI_DISCLAIMER,
  };
}

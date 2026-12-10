"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Calculator, PhoneCall } from "lucide-react";
import { Input, Label } from "@star-promoters/ui";
import { formatRupeesToInr } from "@star-promoters/utils";
import { calculateEmi, EMI_DISCLAIMER } from "@star-promoters/validation";
import { trackWebsiteEvent } from "../../hooks/useLeadTracking";

export function EmiCalculator({
  projectSlug,
  defaults,
  selectedPlot,
  estimateNote,
  phone,
}: {
  projectSlug: string;
  defaults?: {
    referencePriceRupees?: number;
    downPaymentRupees?: number;
    interestRatePercent?: number;
    termYears?: number;
  } | null;
  selectedPlot?: { plotNo: string; totalPriceRupees: number } | null;
  estimateNote?: string | null;
  phone: string;
}) {
  const [propertyValue, setPropertyValue] = useState<string>(
    defaults?.referencePriceRupees ? String(defaults.referencePriceRupees) : ""
  );
  const [downMode, setDownMode] = useState<"RUPEES" | "PERCENT">("RUPEES");
  const [downPaymentInput, setDownPaymentInput] = useState<string>(
    defaults?.downPaymentRupees !== undefined ? String(defaults.downPaymentRupees) : ""
  );
  const [interestRate, setInterestRate] = useState<string>(
    defaults?.interestRatePercent !== undefined ? String(defaults.interestRatePercent) : ""
  );
  const [termYears, setTermYears] = useState<string>(
    defaults?.termYears ? String(defaults.termYears) : ""
  );

  useEffect(() => {
    if (selectedPlot && selectedPlot.totalPriceRupees > 0) {
      setPropertyValue(String(Math.round(selectedPlot.totalPriceRupees)));
      if (!downPaymentInput) {
        setDownPaymentInput(String(Math.round(selectedPlot.totalPriceRupees * 0.2)));
      }
    }
  }, [selectedPlot, downPaymentInput]);

  const calculation = useMemo(() => {
    const pv = Number(propertyValue);
    const rate = interestRate === "" ? 0 : Number(interestRate);
    const years = Number(termYears);
    const rawDown = downPaymentInput === "" ? 0 : Number(downPaymentInput);
    const downRupees = downMode === "PERCENT" ? (pv * rawDown) / 100 : rawDown;

    if (!propertyValue || !termYears || Number.isNaN(pv) || Number.isNaN(years) || pv <= 0 || years <= 0) {
      return { result: null, error: null };
    }
    if (Number.isNaN(downRupees) || downRupees < 0) {
      return { result: null, error: "Down payment cannot be negative." };
    }
    if (downRupees > pv) {
      return { result: null, error: "Down payment cannot exceed property value." };
    }
    if (Number.isNaN(rate) || rate < 0) {
      return { result: null, error: "Interest rate cannot be negative." };
    }

    try {
      const res = calculateEmi({
        propertyValueRupees: pv,
        downPaymentRupees: downRupees,
        annualInterestRatePercent: rate,
        termYears: years,
      });
      return { result: res, error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "Invalid inputs" };
    }
  }, [propertyValue, downPaymentInput, downMode, interestRate, termYears]);

  useEffect(() => {
    if (calculation.result) {
      trackWebsiteEvent("emi_calculated", {
        projectSlug,
        loanAmountRupees: calculation.result.loanAmountRupees,
      });
    }
  }, [calculation.result, projectSlug]);

  return (
    <div className="rounded-[6px] border border-[#CBD5E0] bg-white p-6 sm:p-8">
      <div className="border-b border-[#E2E8F0] pb-5">
        <p className="eyebrow-gold">Section 05 · Reducing-Balance Estimate</p>
        <h2 className="mt-1 flex items-center gap-2.5 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
          <Calculator className="h-5 w-5 text-[#B8923D]" />
          <span>Loan Estimate Calculator</span>
        </h2>
        {selectedPlot ? (
          <p className="mt-1.5 text-xs font-semibold text-[#1E5B3A]">
            Auto-populated with Plot {selectedPlot.plotNo} price (
            {formatRupeesToInr(selectedPlot.totalPriceRupees)})
          </p>
        ) : (
          estimateNote && <p className="mt-1.5 text-xs text-[#4A5568]">{estimateNote}</p>
        )}
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          <div>
            <Label htmlFor="emi-value">Total Property Value (₹)</Label>
            <Input
              id="emi-value"
              type="number"
              min={1000}
              value={propertyValue}
              onChange={(e) => setPropertyValue(e.target.value)}
              placeholder="e.g. 4800000"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label htmlFor="emi-down" className="mb-0">
                Down Payment ({downMode === "RUPEES" ? "₹" : "%"})
              </Label>
              <button
                type="button"
                onClick={() => setDownMode((m) => (m === "RUPEES" ? "PERCENT" : "RUPEES"))}
                className="text-xs font-semibold text-[#0F2C4F] underline hover:text-[#B8923D]"
              >
                Switch to {downMode === "RUPEES" ? "%" : "₹"}
              </button>
            </div>
            <Input
              id="emi-down"
              type="number"
              min={0}
              value={downPaymentInput}
              onChange={(e) => setDownPaymentInput(e.target.value)}
              placeholder={downMode === "RUPEES" ? "e.g. 800000" : "e.g. 20"}
            />
          </div>

          <div>
            <Label htmlFor="emi-rate">Annual Interest Rate (% per year)</Label>
            <Input
              id="emi-rate"
              type="number"
              min={0}
              max={35}
              step={0.05}
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              placeholder="e.g. 8.75"
            />
          </div>

          <div>
            <Label htmlFor="emi-years">Loan Term (Years)</Label>
            <Input
              id="emi-years"
              type="number"
              min={1}
              max={35}
              value={termYears}
              onChange={(e) => setTermYears(e.target.value)}
              placeholder="e.g. 20"
            />
          </div>
        </div>

        {/* Output Panel (Strict PRD: No bank names or logos) */}
        <div className="flex flex-col justify-between rounded-[6px] bg-[#0F2C4F] p-6 text-white lg:col-span-5">
          {calculation.error ? (
            <p className="text-sm font-medium text-[#FBD38D]">{calculation.error}</p>
          ) : calculation.result ? (
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8923D]">
                  Estimated Monthly EMI
                </div>
                <div className="tabular-metrics mt-1.5 text-3xl font-bold tracking-tight text-white">
                  {formatRupeesToInr(calculation.result.monthlyEmiRupees)}
                  <span className="text-sm font-normal text-[#CBD5E0]"> / month</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
                <div>
                  <div className="text-[#CBD5E0]">Loan Principal</div>
                  <div className="tabular-metrics mt-1 text-base font-bold text-white">
                    {formatRupeesToInr(calculation.result.loanAmountRupees)}
                  </div>
                </div>
                <div>
                  <div className="text-[#CBD5E0]">Tenure</div>
                  <div className="tabular-metrics mt-1 text-base font-bold text-white">
                    {calculation.result.months} months
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#CBD5E0]">
              Enter property value, down payment, interest rate, and tenure to see your
              illustrative monthly estimate.
            </p>
          )}

          <div className="mt-6 space-y-3 border-t border-white/15 pt-4">
            <p className="text-[11px] leading-relaxed text-[#CBD5E0]">{EMI_DISCLAIMER}</p>
            <a
              href={`tel:+91${phone.replace(/\D/g, "")}`}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#B8923D] px-4 py-2 text-xs font-semibold text-[#0F2C4F] transition-colors hover:bg-[#C6A04B]"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Discuss Financing With Our Desk ({phone})</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

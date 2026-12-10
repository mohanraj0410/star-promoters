import { describe, expect, it } from "vitest";
import { findComplianceIssues } from "@star-promoters/utils";
import {
  calculateEmi,
  computeSpatialProposal,
  validatePlotTransition,
} from "@star-promoters/validation";
import type { PlotGeometry } from "@star-promoters/types";

describe("SOP 2 & PRD FR-EMI Calculator", () => {
  it("computes exact ₹16,667/mo for ₹48L value, ₹8L down, 0% rate, 20 years (Test A12)", () => {
    const res = calculateEmi({
      propertyValueRupees: 4800000,
      downPaymentRupees: 800000,
      annualInterestRatePercent: 0,
      termYears: 20,
    });
    expect(res.loanAmountRupees).toBe(4000000);
    expect(res.months).toBe(240);
    expect(res.monthlyEmiRupees).toBe(16667);
    expect(res.disclaimer).toBe("Illustrative estimate. Actual loan terms depend on the lender.");
  });

  it("returns ₹0 EMI for full down payment", () => {
    const res = calculateEmi({
      propertyValueRupees: 2400000,
      downPaymentRupees: 2400000,
      annualInterestRatePercent: 8.75,
      termYears: 15,
    });
    expect(res.loanAmountRupees).toBe(0);
    expect(res.monthlyEmiRupees).toBe(0);
  });

  it("computes standard reducing-balance EMI accurately", () => {
    const res = calculateEmi({
      propertyValueRupees: 2400000,
      downPaymentRupees: 400000,
      annualInterestRatePercent: 9,
      termYears: 20,
    });
    expect(res.loanAmountRupees).toBe(2000000);
    expect(res.monthlyEmiRupees).toBe(17995);
  });
});

describe("Developer Notes Section 4: Plot Status Machine", () => {
  it("allows SYSTEM AVAILABLE -> BLOCKED -> BOOKED", () => {
    expect(
      validatePlotTransition({ from: "AVAILABLE", to: "BLOCKED", actorRoles: ["SYSTEM"] }).allowed
    ).toBe(true);
    expect(
      validatePlotTransition({ from: "BLOCKED", to: "BOOKED", actorRoles: ["SYSTEM"] }).allowed
    ).toBe(true);
  });

  it("rejects unauthorized role or missing mandatory reason", () => {
    expect(
      validatePlotTransition({ from: "AVAILABLE", to: "ON_HOLD", actorRoles: ["SALES_LEAD"], reason: "" }).allowed
    ).toBe(false);
    expect(
      validatePlotTransition({ from: "SOLD", to: "AVAILABLE", actorRoles: ["SALES_EXECUTIVE"], reason: "Error" }).allowed
    ).toBe(false);
    expect(
      validatePlotTransition({ from: "SOLD", to: "AVAILABLE", actorRoles: ["ADMIN"], reason: "Data correction" }).allowed
    ).toBe(true);
    expect(
      validatePlotTransition({ from: "BOOKED", to: "ON_HOLD", actorRoles: ["ADMIN"], reason: "Hold" }).allowed
    ).toBe(false);
  });
});

describe("PRD Section 14 Compliance Checker", () => {
  it("flags banned RERA/ASCI promotional terms and placeholder guard tokens", () => {
    const issues = findComplianceIssues("Best lowest price plot with free gift and [PLACEHOLDER — NOT VERIFIED]");
    expect(issues.length).toBeGreaterThanOrEqual(4);
  });
});

describe("Future Spatial Plot Mapping Geometry Engine (Possibilities 1-4)", () => {
  const siteBlock: Array<{ id: string; plotNo: string; x: number; y: number }> = [
    { id: "s1", plotNo: "1", x: 0, y: 0 },
    { id: "s2", plotNo: "2", x: 50, y: 0 },
    { id: "s3", plotNo: "3", x: 100, y: 0 },
    { id: "s4", plotNo: "4", x: 150, y: 0 },
    { id: "s5", plotNo: "5", x: 0, y: 80 },
    { id: "s6", plotNo: "6", x: 50, y: 80 },
    { id: "s7", plotNo: "7", x: 100, y: 80 },
    { id: "s8", plotNo: "8", x: 150, y: 80 },
  ];

  const makeSource = (id: string) => {
    const s = siteBlock.find((x) => x.id === id)!;
    const geometry: PlotGeometry = {
      unit: "ft",
      shapes: [{ kind: "rect", x: s.x, y: s.y, width: 50, height: 80 }],
    };
    return {
      id: s.id,
      plotNo: s.plotNo,
      geometry,
      sizeSqft: 4000,
      pricePerCentPaise: 60000000,
    };
  };

  it("Possibility #1: Split purchase across Site #2 East 25ft + Site #3 West 25ft", () => {
    const res = computeSpatialProposal({
      compositePlotNo: "2E-3W",
      sourcePlots: [makeSource("s2"), makeSource("s3")],
      allocations: [
        { sourcePlotId: "s2", sourcePlotNo: "2", cutRects: [{ kind: "rect", x: 75, y: 0, width: 25, height: 80 }] },
        { sourcePlotId: "s3", sourcePlotNo: "3", cutRects: [{ kind: "rect", x: 100, y: 0, width: 25, height: 80 }] },
      ],
      customRemainderNames: { s2: "2-W", s3: "3-E" },
    });
    expect(res.valid).toBe(true);
    expect(res.totalSourceSqft).toBe(8000);
    expect(res.composite.sizeSqft).toBe(4000);
    expect(res.remainders).toHaveLength(2);
    expect(res.remainders[0].sizeSqft).toBe(2000);
    expect(res.remainders[1].sizeSqft).toBe(2000);
  });

  it("Possibility #4: Site #1 full + 10ft West of #2 + 10ft North of #5 + 10x10 NW corner of #6", () => {
    const res = computeSpatialProposal({
      compositePlotNo: "CUSTOM-P4",
      sourcePlots: [makeSource("s1"), makeSource("s2"), makeSource("s5"), makeSource("s6")],
      allocations: [
        { sourcePlotId: "s1", sourcePlotNo: "1", cutRects: [{ kind: "rect", x: 0, y: 0, width: 50, height: 80 }] },
        { sourcePlotId: "s2", sourcePlotNo: "2", cutRects: [{ kind: "rect", x: 50, y: 0, width: 10, height: 80 }] },
        { sourcePlotId: "s5", sourcePlotNo: "5", cutRects: [{ kind: "rect", x: 0, y: 80, width: 50, height: 10 }] },
        { sourcePlotId: "s6", sourcePlotNo: "6", cutRects: [{ kind: "rect", x: 50, y: 80, width: 10, height: 10 }] },
      ],
      customRemainderNames: { s2: "2-E", s5: "5-S", s6: "6-L" },
    });
    expect(res.valid).toBe(true);
    expect(res.totalSourceSqft).toBe(16000);
    expect(res.composite.sizeSqft).toBe(5400); // 4000 + 800 + 500 + 100
    expect(res.remainders).toHaveLength(3);
    expect(res.remainders.find((r) => r.suggestedPlotNo === "2-E")?.sizeSqft).toBe(3200);
    expect(res.remainders.find((r) => r.suggestedPlotNo === "5-S")?.sizeSqft).toBe(3500);
    expect(res.remainders.find((r) => r.suggestedPlotNo === "6-L")?.sizeSqft).toBe(3900);
  });
});

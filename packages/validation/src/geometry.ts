import type { GeometryShape, PlotGeometry, Point2D, RectShape } from "@star-promoters/types";
import { SQFT_PER_CENT } from "@star-promoters/utils";

const EPSILON = 0.01;

export function rectArea(r: RectShape): number {
  if (r.width <= EPSILON || r.height <= EPSILON) return 0;
  return Math.round(r.width * r.height * 100) / 100;
}

export function polygonArea(points: Point2D[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.round(Math.abs(sum / 2) * 100) / 100;
}

export function shapeArea(shape: GeometryShape): number {
  if (shape.kind === "rect") return rectArea(shape);
  return polygonArea(shape.points);
}

export function geometryArea(geometry: PlotGeometry): number {
  return Math.round(geometry.shapes.reduce((acc, s) => acc + shapeArea(s), 0) * 100) / 100;
}

export function rectsOverlap(a: RectShape, b: RectShape): boolean {
  const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return overlapX > EPSILON && overlapY > EPSILON;
}

export function rectIntersection(a: RectShape, b: RectShape): RectShape | null {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  if (x2 - x1 <= EPSILON || y2 - y1 <= EPSILON) return null;
  return {
    kind: "rect",
    x: roundCoord(x1),
    y: roundCoord(y1),
    width: roundCoord(x2 - x1),
    height: roundCoord(y2 - y1),
  };
}

function roundCoord(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Subtracts a rectangular cut `cut` from an axis-aligned rectangle `base`.
 * Returns disjoint constituent rectangles representing the exact unpurchased leftover area.
 * - Full coverage -> []
 * - Edge strip cut (Possibilities 1, 2, 3, and Site 2/5 in Possibility 4) -> 1 clean rectangle
 * - Corner cut (e.g. 10x10 NW corner of Site #6 in Possibility 4) -> 2 disjoint rectangles forming an L-shape
 */
export function subtractRect(base: RectShape, cutRaw: RectShape): RectShape[] {
  const cut = rectIntersection(base, cutRaw);
  if (!cut) return [base];

  const pieces: RectShape[] = [];
  const bx2 = base.x + base.width;
  const by2 = base.y + base.height;
  const cx2 = cut.x + cut.width;
  const cy2 = cut.y + cut.height;

  // Left strip (full height of base)
  if (cut.x - base.x > EPSILON) {
    pieces.push({
      kind: "rect",
      x: roundCoord(base.x),
      y: roundCoord(base.y),
      width: roundCoord(cut.x - base.x),
      height: roundCoord(base.height),
    });
  }

  // Right strip (full height of base)
  if (bx2 - cx2 > EPSILON) {
    pieces.push({
      kind: "rect",
      x: roundCoord(cx2),
      y: roundCoord(base.y),
      width: roundCoord(bx2 - cx2),
      height: roundCoord(base.height),
    });
  }

  // Top strip between cut.x and cx2
  if (cut.y - base.y > EPSILON) {
    pieces.push({
      kind: "rect",
      x: roundCoord(cut.x),
      y: roundCoord(base.y),
      width: roundCoord(cut.width),
      height: roundCoord(cut.y - base.y),
    });
  }

  // Bottom strip between cut.x and cx2
  if (by2 - cy2 > EPSILON) {
    pieces.push({
      kind: "rect",
      x: roundCoord(cut.x),
      y: roundCoord(cy2),
      width: roundCoord(cut.width),
      height: roundCoord(by2 - cy2),
    });
  }

  return pieces;
}

export function subtractRectFromGeometry(geometry: PlotGeometry, cuts: RectShape[]): RectShape[] {
  let currentRects: RectShape[] = geometry.shapes.filter((s): s is RectShape => s.kind === "rect");
  for (const cut of cuts) {
    const next: RectShape[] = [];
    for (const r of currentRects) {
      next.push(...subtractRect(r, cut));
    }
    currentRects = next;
  }
  return currentRects;
}

export interface SourcePlotInput {
  id: string;
  plotNo: string;
  geometry: PlotGeometry;
  sizeSqft: number;
  pricePerCentPaise: number;
}

export interface PlotSliceAllocation {
  sourcePlotId: string;
  sourcePlotNo: string;
  cutRects: RectShape[];
}

export interface SpatialSplitMergeResult {
  valid: boolean;
  error?: string;
  totalSourceSqft: number;
  composite: {
    plotNo: string;
    sizeSqft: number;
    sizeCents: number;
    geometry: PlotGeometry;
    pricePerCentPaise: number;
    totalPricePaise: number;
    contributions: Array<{
      sourcePlotId: string;
      sourcePlotNo: string;
      takenSqft: number;
      slices: RectShape[];
    }>;
  };
  remainders: Array<{
    sourcePlotId: string;
    sourcePlotNo: string;
    suggestedPlotNo: string;
    sizeSqft: number;
    sizeCents: number;
    geometry: PlotGeometry;
    pricePerCentPaise: number;
    totalPricePaise: number;
  }>;
}

/**
 * Computes and validates a custom split/merge/composite inventory mapping operation
 * supporting all 4 Possibilities from Inventory_Mapping_Possibilities_Input_Sheet.
 * Guarantees exact area preservation and zero overlap across resulting shapes.
 */
export function computeSpatialProposal(params: {
  compositePlotNo: string;
  sourcePlots: SourcePlotInput[];
  allocations: PlotSliceAllocation[];
  otherActivePlotGeometries?: Array<{ plotNo: string; geometry?: PlotGeometry | null }>;
  customRemainderNames?: Record<string, string>;
}): SpatialSplitMergeResult {
  const { compositePlotNo, sourcePlots, allocations, otherActivePlotGeometries = [], customRemainderNames = {} } = params;

  if (sourcePlots.length === 0) {
    return emptyError("At least one source plot must be selected");
  }

  const compositeShapes: RectShape[] = [];
  const contributions: SpatialSplitMergeResult["composite"]["contributions"] = [];
  const remainders: SpatialSplitMergeResult["remainders"] = [];

  let totalSourceSqft = 0;
  let totalCompositeSqft = 0;
  let totalRemainderSqft = 0;
  let weightedPriceSum = 0;

  for (const source of sourcePlots) {
    const sourceRects = source.geometry.shapes.filter((s): s is RectShape => s.kind === "rect");
    if (sourceRects.length === 0) {
      return emptyError(`Source plot ${source.plotNo} does not have rectangular base geometry`);
    }

    const declaredOrGeomSqft = geometryArea(source.geometry) || source.sizeSqft;
    totalSourceSqft += declaredOrGeomSqft;

    const alloc = allocations.find((a) => a.sourcePlotId === source.id);
    if (!alloc || alloc.cutRects.length === 0) {
      return emptyError(`No slice selection provided for source plot ${source.plotNo}`);
    }

    // Intersect cutRects strictly against source geometry so cuts cannot bleed outside source boundary
    const exactSlices: RectShape[] = [];
    for (const sr of sourceRects) {
      for (const cr of alloc.cutRects) {
        const inter = rectIntersection(sr, cr);
        if (inter) exactSlices.push(inter);
      }
    }

    const takenSqft = Math.round(exactSlices.reduce((acc, s) => acc + rectArea(s), 0) * 100) / 100;
    if (takenSqft <= EPSILON) {
      return emptyError(`Selection does not intersect source plot ${source.plotNo}`);
    }

    // Check internal overlap between multiple cut slices on the same source
    for (let i = 0; i < exactSlices.length; i++) {
      for (let j = i + 1; j < exactSlices.length; j++) {
        if (rectsOverlap(exactSlices[i], exactSlices[j])) {
          return emptyError(`Overlapping cut slices inside plot ${source.plotNo}`);
        }
      }
    }

    compositeShapes.push(...exactSlices);
    totalCompositeSqft += takenSqft;
    weightedPriceSum += takenSqft * source.pricePerCentPaise;
    contributions.push({
      sourcePlotId: source.id,
      sourcePlotNo: source.plotNo,
      takenSqft,
      slices: exactSlices,
    });

    const leftoverRects = subtractRectFromGeometry(source.geometry, exactSlices);
    const leftoverSqft = Math.round(leftoverRects.reduce((acc, s) => acc + rectArea(s), 0) * 100) / 100;

    if (leftoverSqft > 0.5) {
      totalRemainderSqft += leftoverSqft;
      const remCents = Math.round((leftoverSqft / SQFT_PER_CENT) * 100) / 100;
      const remTotalPricePaise = Math.round((remCents * source.pricePerCentPaise) / 100) * 100;
      remainders.push({
        sourcePlotId: source.id,
        sourcePlotNo: source.plotNo,
        suggestedPlotNo: customRemainderNames[source.id] || `${source.plotNo}-REM`,
        sizeSqft: leftoverSqft,
        sizeCents: remCents,
        geometry: {
          block: source.geometry.block || "Custom",
          unit: "ft",
          shapes: leftoverRects,
        },
        pricePerCentPaise: source.pricePerCentPaise,
        totalPricePaise: remTotalPricePaise,
      });
    }
  }

  totalSourceSqft = Math.round(totalSourceSqft * 100) / 100;
  totalCompositeSqft = Math.round(totalCompositeSqft * 100) / 100;
  totalRemainderSqft = Math.round(totalRemainderSqft * 100) / 100;

  if (Math.abs(totalSourceSqft - (totalCompositeSqft + totalRemainderSqft)) > 1.0) {
    return emptyError(
      `Area conservation failed: source=${totalSourceSqft} sq.ft vs composite=${totalCompositeSqft} + remainder=${totalRemainderSqft}`
    );
  }

  // Check overlap against all other existing active plots on the project
  for (const other of otherActivePlotGeometries) {
    if (!other.geometry) continue;
    const otherRects = other.geometry.shapes.filter((s): s is RectShape => s.kind === "rect");
    for (const cs of compositeShapes) {
      for (const or of otherRects) {
        if (rectsOverlap(cs, or)) {
          return emptyError(`Composite geometry overlaps existing active plot ${other.plotNo}`);
        }
      }
    }
  }

  const compositeCents = Math.round((totalCompositeSqft / SQFT_PER_CENT) * 100) / 100;
  const avgPricePerCentPaise = Math.round(weightedPriceSum / totalCompositeSqft);
  const compositeTotalPricePaise = Math.round((compositeCents * avgPricePerCentPaise) / 100) * 100;

  return {
    valid: true,
    totalSourceSqft,
    composite: {
      plotNo: compositePlotNo,
      sizeSqft: totalCompositeSqft,
      sizeCents: compositeCents,
      geometry: {
        block: sourcePlots[0]?.geometry.block || "Custom",
        unit: "ft",
        shapes: compositeShapes,
      },
      pricePerCentPaise: avgPricePerCentPaise,
      totalPricePaise: compositeTotalPricePaise,
      contributions,
    },
    remainders,
  };
}

function emptyError(error: string): SpatialSplitMergeResult {
  return {
    valid: false,
    error,
    totalSourceSqft: 0,
    composite: {
      plotNo: "",
      sizeSqft: 0,
      sizeCents: 0,
      geometry: { unit: "ft", shapes: [] },
      pricePerCentPaise: 0,
      totalPricePaise: 0,
      contributions: [],
    },
    remainders: [],
  };
}

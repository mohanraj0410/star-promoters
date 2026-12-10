export type RoleCode =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "PROJECT_COORDINATOR"
  | "SALES_LEAD"
  | "SALES_EXECUTIVE"
  | "APPROVAL_REVIEWER"
  | "PUBLISHER"
  | "MANAGER_BANKING"
  | "FINANCE_MANAGER"
  | "MARKETING"
  | "AUTHORIZED_MANAGEMENT";

export type ProjectStage = "COMING_SOON" | "UPCOMING" | "CURRENT" | "COMPLETED" | "ARCHIVED";
export type PublishState = "DRAFT" | "IN_REVIEW" | "APPROVED" | "PUBLISHED";
export type ProjectType = "PLOTS" | "APARTMENTS" | "VILLAS" | "MIXED";
export type ApprovalStatus = "RERA_REGISTERED" | "APPLIED" | "NOT_APPLIED" | "EXEMPTED";

export type PlotStatus =
  | "AVAILABLE"
  | "BLOCKED"
  | "ON_HOLD"
  | "BOOKED"
  | "SOLD"
  | "SPLIT_REPLACED"
  | "MERGED_REPLACED";

export type PublicPlotStatus = "AVAILABLE" | "BLOCKED" | "ON_HOLD" | "BOOKED" | "SOLD";
export type FacingDirection = "N" | "S" | "E" | "W" | "NE" | "NW" | "SE" | "SW";

export type UnitCategory =
  | "PLOT"
  | "APARTMENT_1BHK"
  | "APARTMENT_2BHK"
  | "APARTMENT_3BHK"
  | "VILLA"
  | "CUSTOM_VILLA";

export type PricingUnit = "PER_CENT" | "PER_HOME" | "ON_REQUEST";

export interface RectShape {
  kind: "rect";
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface PolygonShape {
  kind: "polygon";
  points: Point2D[];
}

export type GeometryShape = RectShape | PolygonShape;

export interface PlotGeometry {
  block?: string;
  unit: "ft";
  shapes: GeometryShape[];
  polygon?: Point2D[];
}

export interface PlotDto {
  id: string;
  projectId: string;
  plotNo: string;
  phase?: string | null;
  unitCategory: UnitCategory;
  pricingUnit: PricingUnit;
  sizeCents: number;
  sizeSqft: number;
  facing: FacingDirection;
  roadWidthFt?: number | null;
  floor?: string | null;
  block?: string | null;
  corner: boolean;
  pricePerCentPaise: number;
  totalPricePaise: number;
  status: PlotStatus;
  isActiveInventory: boolean;
  isComposite: boolean;
  geometryJson?: PlotGeometry | null;
  holdReason?: string | null;
  blockExpiresAt?: string | null;
  version: number;
  lastSyncedAt: string;
}

export interface InventoryCounts {
  available: number;
  blocked: number;
  onHold: number;
  booked: number;
  sold: number;
  total: number;
}

export interface AuthUserDto {
  id: string;
  name: string;
  email: string;
  mobile: string;
  roles: RoleCode[];
  projectIds: string[];
  twoFactorEnabled: boolean;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

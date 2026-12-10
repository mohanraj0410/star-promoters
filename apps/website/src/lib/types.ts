import type { PlotDto, PublicPlotStatus } from "@star-promoters/types";

export interface PublicProjectSummary {
  id: string;
  slug: string;
  name: string;
  phaseName?: string | null;
  stage: "COMING_SOON" | "UPCOMING" | "CURRENT" | "COMPLETED" | "ARCHIVED";
  type: string;
  area: string;
  city: string;
  approvalStatus: string;
  dtcpNo?: string | null;
  reraNo?: string | null;
  expectedLaunchMonth?: string | null;
  yearSoldOut?: number | null;
  homesBuilt?: number | null;
  totalPlots: number;
  featuredHome: boolean;
  launchReservationEnabled: boolean;
  priceHeadline?: string | null;
  pricePerCentFromPaise?: number | null;
  pricePerCentToPaise?: number | null;
  highlights: string[];
  coverMedia?: {
    url: string;
    altText: string;
    kind: string;
    caption: string;
  } | null;
  counts?: {
    available: number;
    booked: number;
    sold: number;
    total: number;
  } | null;
}

export interface PublicSiteSettings {
  companyFacts: {
    legalName: string;
    officeAddress: string;
    establishedYear: number;
    phone: string;
    whatsappNumber: string;
    email: string;
    officeHours: string;
    heroImageUrl: string;
    founderVideoYoutubeId: string;
    founderVideoThumbnailUrl: string;
    founderName: string;
    founderTitle: string;
    visitSlots: string[];
    projectLocations: string[];
    budgetBands: string[];
    entryPriceText: string;
    mapEmbedLat?: number;
    mapEmbedLng?: number;
  };
  homepageStats: {
    items: Array<{ order: number; number: string; label: string; status: string }>;
  };
  seoConfig: {
    allowIndexing: boolean;
  };
  gatewayEnabled: boolean;
}

export interface PublicProjectDetail {
  id: string;
  slug: string;
  name: string;
  promoterName: string;
  phaseName?: string | null;
  stage: "COMING_SOON" | "UPCOMING" | "CURRENT" | "COMPLETED" | "ARCHIVED";
  archived?: boolean;
  message?: string;
  type: string;
  constructionStage: string;
  expectedCompletion?: string | null;
  area: string;
  city: string;
  address: string;
  mapLat?: number | null;
  mapLng?: number | null;
  mapPinUrl?: string | null;
  directionsNote?: string | null;
  approvalStatus: string;
  dtcpNo?: string | null;
  reraNo?: string | null;
  expectedLaunchMonth?: string | null;
  yearSoldOut?: number | null;
  totalPlots: number;
  landAreaText?: string | null;
  homesBuilt?: number | null;
  highlights: string[];
  coverMedia?: { id: string; url: string; altText: string; kind: string; caption: string; capturedOn?: string } | null;
  snapshotVideo?: { id: string; youtubeId?: string | null; url: string; thumbnailUrl?: string | null; caption: string } | null;
  snapshotPhotos: Array<{ id: string; url: string; caption: string; altText: string; kind: string; capturedOn?: string }>;
  priceHeadline?: string | null;
  pricePerCentFromPaise?: number | null;
  pricePerCentToPaise?: number | null;
  rateEffectiveDate?: string | null;
  inclusionsText?: string | null;
  extrasText?: string | null;
  configurationPricesJson?: Array<{
    option: string;
    unit: string;
    fromRupees?: number;
    toRupees?: number;
    sizeRange?: string;
    includesLandAndConstruction?: boolean;
    note?: string;
  }> | null;
  emiEnabled: boolean;
  emiDefaultsJson?: {
    referencePriceRupees?: number;
    downPaymentRupees?: number;
    interestRatePercent?: number;
    termYears?: number;
  } | null;
  emiEstimateNote?: string | null;
  launchReservationEnabled: boolean;
  inventoryConfirmedAt?: string | null;
  inventoryIsStale: boolean;
  gatewayEnabled: boolean;
  counts?: {
    available: number;
    blocked: number;
    onHold: number;
    booked: number;
    sold: number;
    total: number;
  } | null;
  places: Array<{
    id: string;
    category: "ROAD" | "LANDMARK" | "SCHOOL" | "HOSPITAL" | "OTHER";
    name: string;
    distanceKm: number;
    driveMinutes?: number | null;
    directions?: string | null;
    checkedOn?: string | null;
  }>;
  documents: Array<{
    id: string;
    category: string;
    publicTitle: string;
    fileUrl: string;
    revisionDate?: string | null;
  }>;
  gallery: Array<{
    id: string;
    type: "PHOTO" | "VIDEO";
    url: string;
    thumbnailUrl?: string | null;
    youtubeId?: string | null;
    category: string;
    caption: string;
    altText: string;
    kind: "ACTUAL" | "ILLUSTRATION" | "PLANNED";
    capturedOn?: string | null;
  }>;
  buyerActionSettings?: {
    visitSlots?: string[];
    siteVisitConfirmationMessage?: string;
    callbackNumber?: string;
  } | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface LivePlotsPayload {
  projectId: string;
  projectSlug: string;
  inventoryConfirmedAt?: string | null;
  isStale: boolean;
  gatewayEnabled: boolean;
  counts: {
    available: number;
    blocked: number;
    onHold: number;
    booked: number;
    sold: number;
    total: number;
  };
  plots: Array<PlotDto & { status: PublicPlotStatus }>;
}

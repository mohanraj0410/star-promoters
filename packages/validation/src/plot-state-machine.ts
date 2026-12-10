import type { PlotStatus, RoleCode } from "@star-promoters/types";

export interface PlotTransitionRule {
  from: PlotStatus;
  to: PlotStatus;
  allowedActors: Array<RoleCode | "SYSTEM">;
  requiresReason: boolean;
  requiresReference?: boolean;
  description: string;
}

/**
 * Authoritative Plot Status Machine matching Developer Notes Section 4.
 * Every disallowed transition must be rejected by the server.
 */
export const ALLOWED_PLOT_TRANSITIONS: PlotTransitionRule[] = [
  {
    from: "AVAILABLE",
    to: "BLOCKED",
    allowedActors: ["SYSTEM"],
    requiresReason: false,
    description: "Buyer initiates ₹10,000 online reservation (15-min atomic lock)",
  },
  {
    from: "BLOCKED",
    to: "BOOKED",
    allowedActors: ["SYSTEM"],
    requiresReason: false,
    description: "Payment gateway webhook confirms ₹10,000 payment",
  },
  {
    from: "BLOCKED",
    to: "AVAILABLE",
    allowedActors: ["SYSTEM"],
    requiresReason: false,
    description: "15 minutes pass with no confirmed payment or explicit cancellation",
  },
  {
    from: "BOOKED",
    to: "SOLD",
    allowedActors: ["SUPER_ADMIN", "ADMIN", "SALES_LEAD", "SALES_EXECUTIVE", "SYSTEM"],
    requiresReason: false,
    description: "Agreement signed and registration completed",
  },
  {
    from: "BOOKED",
    to: "AVAILABLE",
    allowedActors: ["SYSTEM", "SUPER_ADMIN", "ADMIN", "SALES_LEAD"],
    requiresReason: true,
    description: "Day 6 expiry or cancellation with refund",
  },
  {
    from: "AVAILABLE",
    to: "ON_HOLD",
    allowedActors: ["SUPER_ADMIN", "ADMIN", "SALES_LEAD", "SALES_EXECUTIVE"],
    requiresReason: true,
    description: "Placed On Hold by authorized sales management",
  },
  {
    from: "ON_HOLD",
    to: "AVAILABLE",
    allowedActors: ["SUPER_ADMIN", "ADMIN", "SALES_LEAD", "SALES_EXECUTIVE"],
    requiresReason: false,
    description: "Released from On Hold back to Available",
  },
  {
    from: "AVAILABLE",
    to: "BOOKED",
    allowedActors: ["SUPER_ADMIN", "ADMIN", "SALES_LEAD", "SALES_EXECUTIVE"],
    requiresReason: false,
    requiresReference: true,
    description: "Offline booking recorded at site office with payment reference",
  },
  {
    from: "AVAILABLE",
    to: "SOLD",
    allowedActors: ["SUPER_ADMIN", "ADMIN", "SALES_LEAD", "SALES_EXECUTIVE"],
    requiresReason: true,
    requiresReference: true,
    description: "Direct offline sale recorded with reason and receipt reference",
  },
  {
    from: "SOLD",
    to: "AVAILABLE",
    allowedActors: ["SUPER_ADMIN", "ADMIN"],
    requiresReason: true,
    description: "Admin-only data correction with mandatory audit reason",
  },
];

export interface TransitionCheckResult {
  allowed: boolean;
  error?: string;
  rule?: PlotTransitionRule;
}

export function validatePlotTransition(params: {
  from: PlotStatus;
  to: PlotStatus;
  actorRoles: Array<RoleCode | "SYSTEM">;
  reason?: string | null;
  referenceNo?: string | null;
}): TransitionCheckResult {
  if (params.from === params.to) {
    return { allowed: false, error: `Plot is already in ${params.from} status` };
  }

  const rule = ALLOWED_PLOT_TRANSITIONS.find((r) => r.from === params.from && r.to === params.to);
  if (!rule) {
    return {
      allowed: false,
      error: `Disallowed plot status transition from ${params.from} to ${params.to}`,
    };
  }

  const hasRole = params.actorRoles.some((role) => rule.allowedActors.includes(role));
  if (!hasRole) {
    return {
      allowed: false,
      error: `Your role is not authorized to change plot status from ${params.from} to ${params.to}`,
    };
  }

  if (rule.requiresReason && (!params.reason || params.reason.trim().length < 3)) {
    return {
      allowed: false,
      error: `A reason is required to transition plot from ${params.from} to ${params.to}`,
    };
  }

  if (rule.requiresReference && (!params.referenceNo || params.referenceNo.trim().length < 2)) {
    return {
      allowed: false,
      error: `A payment/receipt reference number is required for ${params.from} -> ${params.to}`,
    };
  }

  return { allowed: true, rule };
}

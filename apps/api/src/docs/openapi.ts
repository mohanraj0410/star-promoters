export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Star Promoters Public Website API (Phase 01)",
    version: "1.1.0",
    description:
      "Authoritative REST API for the Star Promoters Public Website with atomic plot locking, ₹10,000 online reservation webhooks, live inventory, OTP verification, lead capture with Outbox CRM/WhatsApp sync, and future CMS/CRM webhook contracts.",
  },
  servers: [{ url: "http://localhost:4000", description: "Local Development API" }],
  paths: {
    "/health": {
      get: { tags: ["System"], summary: "Database & API health check", responses: { "200": { description: "Healthy" } } },
    },
    "/api/settings/public": {
      get: { tags: ["Public Content"], summary: "Canonical company facts, 8 stats, office details, SEO config", responses: { "200": { description: "Settings" } } },
    },
    "/api/projects": {
      get: {
        tags: ["Projects"],
        summary: "List published projects (unapproved areas return area-only Coming Soon lines)",
        parameters: [
          { name: "stage", in: "query", schema: { type: "string" } },
          { name: "area", in: "query", schema: { type: "string" } },
          { name: "featured", in: "query", schema: { type: "boolean" } },
        ],
        responses: { "200": { description: "Projects list" } },
      },
    },
    "/api/projects/{slug}": {
      get: {
        tags: ["Projects"],
        summary: "Stage-aware project details by immutable slug",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Project detail" }, "404": { description: "Not found" } },
      },
    },
    "/api/projects/{slug}/plots": {
      get: {
        tags: ["Inventory"],
        summary: "Live Redbus-style plot availability, status counts, and freshness timestamp",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Live inventory" } },
      },
    },
    "/api/legal-register": {
      get: { tags: ["Approvals"], summary: "Public DTCP & RERA approval register", responses: { "200": { description: "Register rows" } } },
    },
    "/api/media": {
      get: { tags: ["Media"], summary: "Public media gallery & consented customer testimonials", responses: { "200": { description: "Media items" } } },
    },
    "/api/team/public": {
      get: { tags: ["Team"], summary: "Leadership, construction, sales partners & office team directory", responses: { "200": { description: "Team members" } } },
    },
    "/api/otp/send": {
      post: { tags: ["Reservation"], summary: "Send 6-digit OTP for mobile verification", responses: { "200": { description: "OTP issued" } } },
    },
    "/api/otp/verify": {
      post: { tags: ["Reservation"], summary: "Verify OTP and issue short-lived verification token", responses: { "200": { description: "Token issued" } } },
    },
    "/api/reservations": {
      post: {
        tags: ["Reservation"],
        summary: "Atomically lock plot for 15 minutes and create ₹10,000 gateway order",
        responses: { "201": { description: "Locked & order created" }, "409": { description: "Already blocked or booked" } },
      },
    },
    "/api/reservations/{ref}": {
      get: { tags: ["Reservation"], summary: "Fetch reservation status & masked receipt", responses: { "200": { description: "Receipt details" } } },
    },
    "/api/reservations/{ref}/receipt.pdf": {
      get: { tags: ["Reservation"], summary: "Download PDF reservation receipt", responses: { "200": { description: "PDF stream" } } },
    },
    "/api/reservations/{ref}/cancel-block": {
      post: { tags: ["Reservation"], summary: "Release unpaid 15-min checkout block if buyer aborts", responses: { "200": { description: "Block released" } } },
    },
    "/api/leads": {
      post: { tags: ["Leads"], summary: "Persist Site Visit, Call Back, Enquiry, Notify Me, or Partner lead & queue Outbox", responses: { "201": { description: "Lead saved" } } },
    },
    "/api/webhooks/payment": {
      post: { tags: ["Webhooks"], summary: "HMAC-signed payment gateway webhook (idempotent & conflict safe)", responses: { "200": { description: "Processed" } } },
    },
    "/api/webhooks/whatsapp": {
      post: { tags: ["Webhooks"], summary: "Meta WhatsApp Q&A flow lead webhook", responses: { "201": { description: "Synced" } } },
    },
    "/api/webhooks/cms-revalidate": {
      post: { tags: ["Future Integration Contracts"], summary: "Reserved contract for future CMS publish/inventory cache invalidation", responses: { "200": { description: "Acknowledged" } } },
    },
  },
};

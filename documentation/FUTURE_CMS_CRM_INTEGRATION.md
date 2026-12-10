# Future Phase 02 (CMS) & Phase 03 (CRM) Integration Architecture

Although **Phase 01 delivers only the Public Website and its backend API**, the database and API contracts are structured so future CMS and CRM applications attach cleanly without rebuilding the Public Website.

## 1. Authoritative Inventory & CMS Integration (Phase 02)

- **Single PostgreSQL `Plot` Table**: Future CMS reads and writes `Plot` rows directly through optimistic versioning (`version` column) and `InventoryHistory`.
- **Cache Revalidation Contract**: `POST /api/webhooks/cms-revalidate` provides a dedicated webhook contract so future CMS publish/inventory changes invalidate public caches within 60 seconds.
- **Spatial Plot Mapping Schema Ready**: `Plot.geometryJson`, `PlotRelationship`, and `LayoutChangeProposal` tables are already migrated in PostgreSQL, and `packages/validation/src/geometry.ts` implements exact area-preserving rectilinear split/merge math for Possibilities #1–#4.
- **Stage Lifecycle & Build Guard**: `Project.stage` (`COMING_SOON`, `UPCOMING`, `CURRENT`, `COMPLETED`, `ARCHIVED`) and `PublishState` (`DRAFT`, `IN_REVIEW`, `APPROVED`, `PUBLISHED`) are already enforced on all public queries, ensuring `/projects/[slug]` stays permanent across lifecycle stages.

## 2. Lead, Site Visit & Post-Booking CRM Integration (Phase 03)

- **Save-First + Outbox Queue**: Every website enquiry (`BOOK_SITE_VISIT`, `REQUEST_CALLBACK`, `GENERAL_ENQUIRY`, `NOTIFY_LAUNCH`, `NOTIFY_AREA`, `ONLINE_RESERVATION`, `WHATSAPP_FLOW`) persists to `Lead` / `SiteVisit` / `Reservation` in PostgreSQL first, then enqueues a `CRM` payload in `Outbox` with exponential backoff (`1m, 5m, 15m, 60m`) and failure alerts after 3 failures.
- **External CRM Webhook Bridge**: Setting `EXTERNAL_CRM_WEBHOOK_URL` and `EXTERNAL_CRM_API_KEY` automatically forwards every queued Outbox item to an external CRM endpoint.
- **Post-Booking & 7-Stage Bank Loan Schema Ready**: `Booking`, `LoanApplication`, `LoanDisbursement`, `RegistrationRecord`, `RefundRequest`, and `SensitiveCustomerDocument` models already match all 7 Bank Loan stages and Ready Cash workflows for seamless Phase 03 activation.

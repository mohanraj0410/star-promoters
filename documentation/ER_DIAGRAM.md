# PostgreSQL Database Entity-Relationship Diagram

Designed in `packages/database/prisma/schema.prisma` to serve **Phase 01 (Public Website)** while supporting zero-migration expansion for **Phase 02 (CMS + Spatial Layout Mapping)** and **Phase 03 (CRM + 7-Stage Bank Loan)**.

```mermaid
erDiagram
    Project ||--o{ Plot : "contains active & replaced plots"
    Project ||--o{ ProjectPlace : "has connectivity entries"
    Project ||--o{ MediaItem : "displays approved media"
    Project ||--o{ Document : "serves public downloads"
    Project ||--o{ Reservation : "tracks Rs 10,000 holds"
    Project ||--o{ Lead : "captures attributed leads"
    Project ||--o{ SiteVisit : "schedules site visits"

    Plot ||--o{ Reservation : "atomically locks 15 min"
    Plot ||--o{ InventoryHistory : "logs status changes"
    Plot ||--o{ PlotRelationship : "lineage for split/merge"
    Plot ||--o{ Booking : "future CRM bookings"

    TermsVersion ||--o{ Reservation : "versioned buyer consent"
    Lead ||--o{ LeadEvent : "audit events"
    Lead ||--o{ SiteVisit : "site visit bookings"
    Reservation ||--o{ Payment : "gateway orders & webhooks"
    Reservation ||--o{ RefundRequest : "cancellation & conflict refunds"

    Booking ||--o| LoanApplication : "7-stage bank loan workflow"
    Booking ||--o| RegistrationRecord : "sub-registrar completion"
    LoanApplication ||--o{ LoanDisbursement : "tranches & milestones"
```

## Key Data Integrity Rules

1. **Money & Time**: All monetary fields (`BigInt` paise) store exact integer paise; all timestamps store UTC and format to `Asia/Kolkata` (IST).
2. **Authoritative Locking**: `POST /api/reservations` executes `UPDATE "Plot" SET "status" = 'BLOCKED' ... WHERE "id" = $1 AND "status" = 'AVAILABLE'` inside a database transaction, preventing double-blocking under concurrent load.
3. **Immutable Payments & Audit Trail**: `Payment` records and `AuditLog` entries are never deleted; `gatewayPaymentId` has a unique constraint guaranteeing webhook idempotency.

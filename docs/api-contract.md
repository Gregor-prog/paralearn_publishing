# Parakletus Publishing platform — API contract v0 (shared by frontend and backend)

Source of requirements: PRD v2.0 (10 Dec 2026) and the website workflow. This is the MVP slice
(release 1 + 2): accounts, service catalogue, service requests, quotations, agreements, invoices,
Paystack payments, project milestones, staff inbox. Journals/DOI are stubs only.

## Conventions
- Base path: `/api/v1`. The Next.js frontend proxies `/api/v1/*` to `BACKEND_URL` (rewrite), so
  the browser is same-origin and cookies just work.
- JSON in/out. Errors: `{ "statusCode": 400, "message": "Human readable", "code": "SOME_CODE" }`.
- Money is always integer **kobo** with a currency field (`"NGN"`). ₦5,000 = `500000`.
- Times are ISO-8601 UTC strings.
- IDs are cuid strings. Human references:
  client `PP-CL-000128`, request/project `PP-2026-000341`, invoice `PP-INV-2026-000341`,
  agreement `PP-SLA-2026-000341`.
- Lists: `?page=1&pageSize=20` → `{ "items": [...], "page": 1, "pageSize": 20, "total": 57 }`.

## Auth (cookie sessions)
- Login sets two httpOnly, Secure, SameSite=Lax cookies: `pp_access` (JWT, 15 min) and
  `pp_refresh` (opaque, 30 days, rotated on use, stored hashed server-side).
- `POST /auth/register` `{ firstName, lastName, email, password, phone?, country?, accountType: "individual" | "institution", organisationName? }` → `201 { user }` and sends a verification email. Password ≥ 10 chars.
- `POST /auth/verify-email` `{ token }` → `{ user }`
- `POST /auth/resend-verification` `{ email }` → `204` (always 204, no account enumeration)
- `POST /auth/login` `{ email, password }` → `{ user }` + cookies. Unverified email → `403 EMAIL_NOT_VERIFIED`.
  An account with two-factor on gets `{ mfaRequired: true, mfaToken }` and **no cookies**; finish within 5 minutes with the next call.
- `POST /auth/login/mfa` `{ mfaToken, code }` → `{ user }` + cookies. `code` is six digits or a recovery code. `400 MFA_INVALID_CODE`; five wrong in a row → `429 MFA_LOCKED` for 15 minutes; `401 MFA_TOKEN_EXPIRED` → start again.
- `POST /auth/refresh` → `204` + new cookies (frontend calls this once on a 401, then retries)
- `POST /auth/logout` → `204`, clears cookies, revokes refresh token
- `POST /auth/forgot-password` `{ email }` → `204` (always)
- `POST /auth/reset-password` `{ token, password }` → `204`
- `GET /auth/me` → `{ user }`
- `GET /users/me` → `{ user }` (same as `/auth/me`)
- `PATCH /users/me` `{ firstName?, lastName?, phone?, country? }` → `{ user }`. Names can't be blank; a blank `phone` or `country` clears it (`null`). Email and roles are not editable here.

### Two-factor sign-in (staff, authenticator app)
Required for staff in production (`STAFF_MFA_REQUIRED`). Until it is set up every other staff call returns
`403 MFA_SETUP_REQUIRED`; only `GET /auth/me`, `GET /users/me`, sign-out and the two setup calls work.
- `POST /auth/mfa/setup` `{ password, code? }` → `{ secret, otpauthUrl }` (show as a QR code). `code` is needed when replacing an authenticator (`MFA_CODE_REQUIRED`). `400 WRONG_PASSWORD`. Clients get 403.
- `POST /auth/mfa/enable` `{ code }` → `{ recoveryCodes: string[] }` (ten, shown once) + new cookies. Ends every other session.
- `POST /auth/mfa/recovery-codes` `{ code }` → `{ recoveryCodes }`; the old ones stop working.
- Lost phone: a system admin calls `POST /admin/staff/:id/reset-mfa`. If the only admin is locked out: `npm run admin:reset-mfa -- --email …` on the server.

```ts
type Role = "client" | "institution_admin" | "consultant" | "cx_officer" | "operations_manager"
  | "finance_officer" | "publishing_specialist" | "qa_reviewer" | "legal_officer"
  | "executive" | "system_admin" | "auditor";
interface User {
  id: string; reference: string; email: string; firstName: string; lastName: string;
  phone: string | null; country: string | null; emailVerified: boolean; roles: Role[];
  organisation: { id: string; name: string; role: "admin" | "member" } | null;
  mfa: { enabled: boolean; required: boolean };
  createdAt: string;
}
```
Staff = any role other than `client` / `institution_admin`. The frontend uses roles only to choose
which screens to show; the backend enforces every permission itself.

## Service catalogue (public)
- `GET /services` → `Service[]`
- `GET /services/:slug` → `Service & { formSchema: FormSchema }`

```ts
type Division = "research" | "data-analysis" | "publishing" | "doi-identifiers" | "journal-infrastructure" | "training";
interface Service {
  slug: string; name: string; division: Division; summary: string; deliverables: string[];
  pricingModel: "fixed" | "quote" | "milestone"; basePriceKobo: number | null; currency: "NGN";
  turnaround: string | null;       // e.g. "2 business days after complete metadata"
}
interface FormSchema { steps: { id: string; title: string; description?: string; fields: FormField[] }[] }
interface FormField {
  name: string; label: string; help?: string; required: boolean;
  type: "text" | "textarea" | "email" | "tel" | "number" | "date" | "select" | "multiselect" | "checkbox" | "file";
  options?: { value: string; label: string }[]; min?: number; max?: number;
}
```
Every request form ends with the same declarations step (handled by the frontend, sent as
`declarations`): privacy notice acknowledged, platform terms accepted, authority to share the
documents, academic integrity policy accepted. Marketing opt-in is separate and optional.

## Service requests
```ts
type RequestStatus = "draft" | "submitted" | "under_review" | "awaiting_clarification"
  | "quotation_available" | "awaiting_agreement" | "awaiting_payment" | "confirmed"
  | "in_progress" | "quality_review" | "awaiting_feedback" | "revision_in_progress"
  | "completed" | "on_hold" | "cancelled" | "disputed";
interface RequestSummary {
  id: string; reference: string; title: string; service: { slug: string; name: string; division: Division };
  status: RequestStatus; deadline: string | null; createdAt: string; updatedAt: string;
  client: { id: string; name: string; email: string };   // present for staff views
  progress: { completedMilestones: number; totalMilestones: number; percent: number } | null; // percent from milestone weights only
}
interface RequestDetail extends RequestSummary {
  version: number;                     // goes up on every change; see STALE_VERSION below
  contentErasedAt: string | null;      // files, messages and answers were deleted under the retention schedule
  legalHold?: { since: string; reason: string } | null;   // staff viewers only
  answers: Record<string, unknown>;
  statusHistory: { status: RequestStatus; note: string | null; at: string; by: string }[];
  attachments: Attachment[]; quotations: Quotation[]; agreement: Agreement | null;
  invoices: Invoice[]; milestones: Milestone[]; messages: Message[];
  allowedStatuses?: RequestStatus[];   // staff viewers only: the moves this user may make now (roles + assignments)
  assignments?: Assignment[];          // staff viewers only: active assignments
  payments?: RefundablePayment[];      // finance, operations, executive, auditor only: successful payments
  refunds?: Refund[];                  // same viewers: every refund on this request, oldest first
}
interface Attachment { id: string; fileName: string; sizeBytes: number; contentType: string;
  scanStatus: "pending" | "clean" | "infected" | "skipped"; uploadedBy: string; createdAt: string;
  kind: "brief" | "deliverable" | "agreement" | "invoice" | "other"; }
interface Message { id: string; body: string; author: { id: string; name: string; staff: boolean }; createdAt: string }
interface Milestone { id: string; title: string; weight: number; dueDate: string | null; status: "pending" | "in_progress" | "done" }
```
- `POST /requests` `{ serviceSlug, title, answers, deadline?, declarations: { privacy: true, terms: true, authority: true, integrity: true }, marketingOptIn?: boolean, submit: boolean, submitKey?: string }` → `RequestDetail` (status `draft` or `submitted`). `submitKey` (16 to 64 letters, digits, `-`, `_`) makes a retry safe: the same key and content returns the request already made; the same key with other content is `409 SUBMIT_KEY_REUSED`.
- `PATCH /requests/:id` (draft only) `{ title?, answers?, deadline?, version? }` → `RequestDetail` (`deadline: null` clears it)
- Draft edits, `POST …/status`, `POST …/milestones` and `POST …/quotations` accept the request's `version` as last read, and answer `409 STALE_VERSION` if someone has changed the request since
- `POST /requests/:id/submit` → `RequestDetail` (repeating it on a request that is already `submitted` changes nothing)
- `GET /requests?status=&q=` → paged `RequestSummary` (clients: own; staff: all they may see)
- `GET /requests/:id` → `RequestDetail`
- `POST /requests/:id/attachments` multipart `file` (+ `kind`) → `Attachment`. Max 25 MB; pdf, docx, doc, xlsx, xls, csv, sav, dta, txt, zip, png, jpg.
- `GET /attachments/:id/download` → file stream (only when scanStatus is clean or skipped)
- `POST /requests/:id/messages` `{ body }` → `Message`
- Staff only: `POST /requests/:id/status` `{ status, note? }` → `RequestDetail` (server checks allowed transitions; cannot skip payment/agreement/QA gates)
- Legal: `POST /requests/:id/legal-hold` `{ reason }`, `DELETE /requests/:id/legal-hold` → `RequestDetail` (while on, nothing about the request is deleted; `LEGAL_HOLD_UNCHANGED`)
- Operations manager: `POST /requests/:id/assignments` `{ userId, role: "consultant" | "publishing_specialist" | "qa_reviewer" }` → `Assignment` (the user must hold that role; `ALREADY_ASSIGNED`, `INVALID_ASSIGNEE`) ; `DELETE /assignments/:id` → 204
  `interface Assignment { id; requestId; user: { id; name; email }; role; assignedAt }`. Only an assigned `qa_reviewer` who is not also the consultant can pass or return QA.
- Staff only: `POST /requests/:id/milestones` `{ milestones: { title, weight, dueDate? }[] }` → `Milestone[]` (weights sum to 100; refused with `MILESTONES_STARTED` once any milestone has started) ; `PATCH /milestones/:id` `{ status }` → `Milestone`

## Quotations, agreements, invoices, payments
```ts
interface Quotation { id: string; version: number; status: "sent" | "accepted" | "rejected" | "expired" | "superseded";
  items: { description: string; amountKobo: number }[]; totalKobo: number; currency: "NGN";
  paymentPlan: { label: string; percent: number }[];   // e.g. 50/30/20; one item of 100 for full upfront
  validUntil: string; notes: string | null; createdAt: string; }
interface Agreement { id: string; reference: string; status: "pending_signature" | "signed" | "countersigned" | "void";
  title: string; version: string; contentHash: string; signedAt: string | null; signedName: string | null; downloadUrl: string | null; }
interface Invoice { id: string; reference: string; status: "draft" | "issued" | "paid" | "partially_paid" | "void" | "refunded";
  label: string; amountKobo: number; paidKobo: number; currency: "NGN"; dueDate: string | null; issuedAt: string;
  refundedKobo: number; }              // completed refunds; paidKobo is not reduced by them
```
- Staff: `POST /requests/:id/quotations` `{ items, paymentPlan, validUntil, notes? }` → `Quotation` (new version supersedes the previous open one; sets request to `quotation_available`)
- Client: `POST /quotations/:id/accept` → `{ quotation, agreement }` (generates the project SLA; request → `awaiting_agreement`)
- Client: `POST /quotations/:id/reject` `{ reason }` → `Quotation`
- `GET /agreements/:id` → `Agreement & { content: string }` (the exact text being signed)
- Client: `POST /agreements/:id/sign-code` → `{ sentTo, expiresAt }`. Emails the signer a six-digit code (10 minutes, five tries, a new one retires the last). `429 SIGN_CODE_TOO_SOON` within a minute, `429 SIGN_CODE_LIMIT` after five an hour.
- Client: `POST /agreements/:id/sign` `{ fullName, acceptTerms: true, code }` → `Agreement` (records user, time, IP, user agent, version, SHA-256 of content, and the email that received the code; creates the first instalment invoice; request → `awaiting_payment`). `400 SIGN_CODE_INVALID` | `SIGN_CODE_EXPIRED`.
- `GET /agreements/:id/pdf` → the signed PDF (agreement text plus a signature record). `downloadUrl` points here; it is `null` for a few seconds after signing. `404 PDF_NOT_READY` until then.
- The request becomes `confirmed` only when a payment is verified **and** the signed PDF is stored. PDF creation retries by itself; operations can retry with `POST /agreements/:id/pdf` → `Agreement` (`503 PDF_FAILED`).
- `GET /invoices` (client: own; finance: all) → paged `Invoice & { request: { id, reference, title } }`
- `GET /invoices/:id` → `Invoice`
- Finance: `POST /requests/:id/invoices/next` → `Invoice` (raises the next instalment of the signed agreement's plan; `PLAN_COMPLETE` when all are invoiced)
- Client: `POST /invoices/:id/pay` → `{ authorizationUrl, reference }` (server creates the Paystack transaction; frontend redirects)
- `GET /payments/verify?reference=` → `{ status: "success" | "pending" | "failed", invoice: Invoice }` (the callback page shows this; it never trusts the redirect alone)
- `POST /webhooks/paystack` (Paystack only; HMAC-SHA512 `x-paystack-signature` over the raw body; idempotent on reference; checks amount and currency)

## Refunds (manual in this release)
Asked for and approved here, carried out by finance in the Paystack dashboard, then recorded here with Paystack's refund id.
```ts
interface RefundablePayment { id: string; reference: string; invoice: { id: string; reference: string };
  amountKobo: number; paidAt: string | null; refundableKobo: number; }   // less requested, approved and completed refunds
interface Refund { id: string; reference: string; status: "requested" | "approved" | "completed" | "rejected" | "cancelled";
  amountKobo: number; currency: "NGN"; reason: string;
  request: { id: string; reference: string; title: string }; invoice: { id: string; reference: string };
  payment: { id: string; reference: string; amountKobo: number }; client: { id: string; name: string; email: string };
  requestedBy: { id: string; name: string }; requestedAt: string;
  decidedBy: { id: string; name: string } | null; decidedAt: string | null; decisionNote: string | null;
  completedBy: { id: string; name: string } | null; completedAt: string | null; providerRefundId: string | null; }
```
- `GET /refunds?status=&requestId=` → `Refund[]` (newest first, at most 200); `GET /refunds/:id` → `Refund` (finance, operations, executive, auditor)
- `POST /payments/:id/refunds` `{ amountKobo, reason }` → `201 Refund` (finance, operations; `OVER_REFUND`, `PAYMENT_NOT_REFUNDABLE`)
- `POST /refunds/:id/approve` `{ note? }`, `POST /refunds/:id/reject` `{ note }` → `Refund` (finance, executive; never your own: `SELF_APPROVAL`)
- `POST /refunds/:id/complete` `{ providerRefundId }` → `Refund` (finance; approved refunds only; writes the ledger, emails the client, sets the invoice to `refunded` once everything paid on it is refunded; `REFUND_NOT_APPROVED`, `PROVIDER_REFUND_ID_USED`)
- `POST /refunds/:id/cancel` → `Refund` (whoever asked for it, or finance; before completion only)

## Finance: Paystack reconciliation and exports
Every day (05:00 Lagos) the server compares Paystack's transactions and refunds with its own records. A payment whose webhook was missed is credited as the webhook would have done; every other difference goes in finance's queue. New items are emailed to finance.
```ts
interface ReconciliationRun { id: string; status: "running" | "completed" | "failed"; startedBy: { id: string; name: string } | null;  // null: the daily run
  startedAt: string; finishedAt: string | null; periodFrom: string | null; periodTo: string | null;
  paystack: { count: number; amountKobo: number }; platform: { count: number; amountKobo: number };
  other: { count: number; amountKobo: number };   // on the same Paystack account, not this platform's
  recoveredCount: number; error: string | null; }
interface PaymentException { id: string; reference: string; status: "open" | "resolved";
  kind: "amount_mismatch" | "not_on_platform" | "not_on_paystack" | "payment_reversed" | "overpaid" | "refund_not_recorded" | "refund_not_on_paystack" | "refund_amount_mismatch";
  expectedKobo: number | null; actualKobo: number | null; currency: string; detail: string;
  request: { id: string; reference: string; title: string } | null; occurredAt: string; firstSeenAt: string; lastSeenAt: string;
  resolvedAt: string | null; resolvedBy: { id: string; name: string } | null;   // null on a resolved item: a later check closed it
  resolutionNote: string | null; }
```
- `GET /finance/reconciliation` → `{ paymentsConfigured: boolean; lastCompletedAt: string | null; openExceptions: number; runs: ReconciliationRun[] }` (latest 14; finance, operations, executive, auditor)
- `POST /finance/reconciliation/runs` → `202 ReconciliationRun` (finance; runs in the background, poll the call above; `RECONCILIATION_RUNNING`, `PAYMENTS_NOT_CONFIGURED`)
- `GET /finance/payment-exceptions?status=` → `PaymentException[]` (open first, at most 200; same readers)
- `POST /finance/payment-exceptions/:id/resolve` `{ note }` → `PaymentException` (finance; records what was done, moves no money; `EXCEPTION_RESOLVED`)
- `GET /finance/exports/:report?from=YYYY-MM-DD&to=YYYY-MM-DD` → CSV download; report is `ledger`, `invoices`, `payments` or `refunds`; Lagos days, both included, at most a year (finance, executive, auditor; `INVALID_PERIOD`). Every download is audited.

## Policies
- `GET /policies` → `{ key: "terms" | "privacy" | "refund" | "integrity" | "ai-use" | "cookies"; title: string; version: string; publishedAt: string }[]`
- `GET /policies/:key` → `{ key, title, version, publishedAt, content }` (markdown)

## Staff overview
- `GET /admin/overview` → `{ requestsByStatus: Record<RequestStatus, number>, awaitingReview: number, awaitingPayment: number, overdueMilestones: number, stuckJobs: number, invoicedKobo: number, collectedKobo: number }`
- Background jobs that keep failing (emails, PDFs, payment checks; system admin, operations): `GET /admin/jobs` → `{ id, type, givenUp: boolean, attempts, lastError, createdAt, nextAttemptAt: string | null }[]`; `POST /admin/jobs/retry` → `{ retried: number }`. Jobs retry by themselves for about two days.
- `GET /admin/clients?q=` → paged `User` (staff with CRM access)

## Staff accounts (Team)
```ts
interface StaffMember { id: string; reference: string; email: string; firstName: string; lastName: string; name: string;
  roles: Role[]; status: "invited" | "active" | "suspended"; mfaEnabled: boolean; lastLoginAt: string | null; createdAt: string; }
```
- `GET /admin/staff?role=&q=&includeSuspended=` → `StaffMember[]` (system_admin, operations_manager, executive, auditor; active only unless includeSuspended)
- System admin only:
  - `POST /admin/staff` `{ email, firstName, lastName, roles }` → `StaffMember` (emails a one-time link to `/reset-password?token=…&invite=1`, valid 72 h; `EMAIL_IN_USE`)
  - `PUT /admin/staff/:id/roles` `{ roles }` → `StaffMember` (staff roles only; ends assignments under removed roles)
  - `POST /admin/staff/:id/suspend` | `/reactivate` → `StaffMember` (suspending signs them out and ends their assignments)
  - `POST /admin/staff/:id/reset-mfa` → `StaffMember` (turns two-factor off and signs them out; `MFA_NOT_ENABLED`)
  - `POST /admin/staff/:id/invite` → 204 (resend the invitation)
  - Never on yourself (`SELF_CHANGE`); the last active system admin cannot be removed or suspended (`LAST_ADMIN`).
- First admin on a new environment: `npm run admin:create -- --email … --first … --last …` on the server (prints the link; refuses if an admin exists).

## DOI (advice only; Parakletus has no Crossref membership, so ordering is a stub)
- `GET /doi/quote?count=12` → `{ count, unitKobo: 500000, totalKobo, currency: "NGN" }` (public)
- `GET /journals` / `POST /journals` `{ title, issnPrint?, issnOnline?, publisher, url, contactEmail, frequency }` → journal with `status: "pending_verification" | "verified" | "rejected"`
- `POST /doi/orders` → `501 NOT_IMPLEMENTED` for now

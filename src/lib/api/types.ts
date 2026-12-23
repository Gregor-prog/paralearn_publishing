/**
 * Types for the Parakletus Publishing API, v0. Mirrors docs/api-contract.md exactly.
 * Money is integer kobo; times are ISO-8601 UTC strings.
 */

export type Role =
  | "client"
  | "institution_admin"
  | "consultant"
  | "cx_officer"
  | "operations_manager"
  | "finance_officer"
  | "publishing_specialist"
  | "qa_reviewer"
  | "legal_officer"
  | "executive"
  | "system_admin"
  | "auditor";

export interface User {
  id: string;
  reference: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  country: string | null;
  emailVerified: boolean;
  roles: Role[];
  organisation: { id: string; name: string; role: "admin" | "member" } | null;
  /** Two-factor sign-in. `required`: staff who can't do anything else until it is on. */
  mfa: { enabled: boolean; required: boolean };
  createdAt: string;
}

/** A right password either signs in, or asks for a code from the authenticator app. */
export type LoginResult = { user: User; mfaRequired?: undefined } | { mfaRequired: true; mfaToken: string };

export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  code?: string;
}

export interface Paged<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

// ---------- Auth ----------

export type AccountType = "individual" | "institution";

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  country?: string;
  accountType: AccountType;
  organisationName?: string;
}

// ---------- Catalogue ----------

export type Division =
  | "research"
  | "data-analysis"
  | "publishing"
  | "doi-identifiers"
  | "journal-infrastructure"
  | "training";

export interface Service {
  slug: string;
  name: string;
  division: Division;
  summary: string;
  deliverables: string[];
  pricingModel: "fixed" | "quote" | "milestone";
  basePriceKobo: number | null;
  currency: "NGN";
  turnaround: string | null;
}

export type FormFieldType =
  | "text"
  | "textarea"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "select"
  | "multiselect"
  | "checkbox"
  | "file";

export interface FormField {
  name: string;
  label: string;
  help?: string;
  required: boolean;
  type: FormFieldType;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
}

export interface FormSchema {
  steps: { id: string; title: string; description?: string; fields: FormField[] }[];
}

export type ServiceWithForm = Service & { formSchema: FormSchema };

// ---------- Requests ----------

export type RequestStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "awaiting_clarification"
  | "quotation_available"
  | "awaiting_agreement"
  | "awaiting_payment"
  | "confirmed"
  | "in_progress"
  | "quality_review"
  | "awaiting_feedback"
  | "revision_in_progress"
  | "completed"
  | "on_hold"
  | "cancelled"
  | "disputed";

export interface RequestSummary {
  id: string;
  reference: string;
  title: string;
  service: { slug: string; name: string; division: Division };
  status: RequestStatus;
  deadline: string | null;
  createdAt: string;
  updatedAt: string;
  client: { id: string; name: string; email: string };
  progress: { completedMilestones: number; totalMilestones: number; percent: number } | null;
}

export interface Attachment {
  id: string;
  fileName: string;
  sizeBytes: number;
  contentType: string;
  scanStatus: "pending" | "clean" | "infected" | "skipped";
  uploadedBy: string;
  createdAt: string;
  kind: "brief" | "deliverable" | "agreement" | "invoice" | "other";
}

export interface Message {
  id: string;
  body: string;
  author: { id: string; name: string; staff: boolean };
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  weight: number;
  dueDate: string | null;
  status: "pending" | "in_progress" | "done";
}

export interface StatusHistoryEntry {
  status: RequestStatus;
  note: string | null;
  at: string;
  by: string;
}

export interface RequestDetail extends RequestSummary {
  /** Goes up on every change. Sent back with an edit so a stale page can't overwrite a newer one. */
  version: number;
  /** Set once files, messages and answers were deleted under the retention schedule. */
  contentErasedAt: string | null;
  /** Staff viewers only. While on, nothing about the request is deleted. */
  legalHold?: { since: string; reason: string } | null;
  answers: Record<string, unknown>;
  statusHistory: StatusHistoryEntry[];
  attachments: Attachment[];
  quotations: Quotation[];
  agreement: Agreement | null;
  invoices: Invoice[];
  milestones: Milestone[];
  messages: Message[];
  /** Staff viewers only: the status moves this user may make right now (roles and assignments applied). */
  allowedStatuses?: RequestStatus[];
  /** Staff viewers only: who is working on the request. */
  assignments?: Assignment[];
  /** Finance, operations, executive and auditor viewers only. */
  payments?: RefundablePayment[];
  refunds?: Refund[];
}

// ---------- Staff (Team) ----------

export type AssignmentRole = "consultant" | "publishing_specialist" | "qa_reviewer";

export interface Assignment {
  id: string;
  requestId: string;
  user: { id: string; name: string; email: string };
  role: AssignmentRole;
  assignedAt: string;
}

export interface StaffMember {
  id: string;
  reference: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  roles: Role[];
  /** invited = has not used the invitation yet. */
  status: "invited" | "active" | "suspended";
  mfaEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface Declarations {
  privacy: true;
  terms: true;
  authority: true;
  integrity: true;
}

export interface CreateRequestInput {
  serviceSlug: string;
  title: string;
  answers: Record<string, unknown>;
  deadline?: string;
  declarations: Declarations;
  marketingOptIn?: boolean;
  submit: boolean;
  /** Makes a retry safe: the same key and content returns the request already made. */
  submitKey?: string;
}

// ---------- Commercial ----------

export interface QuotationItem {
  description: string;
  amountKobo: number;
}

export interface PaymentPlanItem {
  label: string;
  percent: number;
}

export interface Quotation {
  id: string;
  version: number;
  status: "sent" | "accepted" | "rejected" | "expired" | "superseded";
  items: QuotationItem[];
  totalKobo: number;
  currency: "NGN";
  paymentPlan: PaymentPlanItem[];
  validUntil: string;
  notes: string | null;
  createdAt: string;
}

export interface Agreement {
  id: string;
  reference: string;
  status: "pending_signature" | "signed" | "countersigned" | "void";
  title: string;
  version: string;
  contentHash: string;
  signedAt: string | null;
  signedName: string | null;
  downloadUrl: string | null;
}

export type AgreementWithContent = Agreement & { content: string };

export interface Invoice {
  id: string;
  reference: string;
  status: "draft" | "issued" | "paid" | "partially_paid" | "void" | "refunded";
  label: string;
  amountKobo: number;
  paidKobo: number;
  currency: "NGN";
  dueDate: string | null;
  issuedAt: string;
  /** Completed refunds. paidKobo is not reduced by them. */
  refundedKobo: number;
}

/** A successful payment, with what can still be refunded on it. */
export interface RefundablePayment {
  id: string;
  reference: string;
  invoice: { id: string; reference: string };
  amountKobo: number;
  paidAt: string | null;
  refundableKobo: number;
}

type RefundPerson = { id: string; name: string };

export interface Refund {
  id: string;
  reference: string;
  status: "requested" | "approved" | "completed" | "rejected" | "cancelled";
  amountKobo: number;
  currency: "NGN";
  reason: string;
  request: { id: string; reference: string; title: string };
  invoice: { id: string; reference: string };
  payment: { id: string; reference: string; amountKobo: number };
  client: { id: string; name: string; email: string };
  requestedBy: RefundPerson;
  requestedAt: string;
  decidedBy: RefundPerson | null;
  decidedAt: string | null;
  decisionNote: string | null;
  completedBy: RefundPerson | null;
  completedAt: string | null;
  providerRefundId: string | null;
}

// ---------- Finance ----------

type CountAndAmount = { count: number; amountKobo: number };

export interface ReconciliationRun {
  id: string;
  status: "running" | "completed" | "failed";
  /** null: the daily check. */
  startedBy: { id: string; name: string } | null;
  startedAt: string;
  finishedAt: string | null;
  periodFrom: string | null;
  periodTo: string | null;
  paystack: CountAndAmount;
  platform: CountAndAmount;
  /** On the same Paystack account, but not this platform's. */
  other: CountAndAmount;
  recoveredCount: number;
  error: string | null;
}

export interface Reconciliation {
  paymentsConfigured: boolean;
  lastCompletedAt: string | null;
  openExceptions: number;
  runs: ReconciliationRun[];
}

export interface PaymentException {
  id: string;
  kind:
    | "amount_mismatch"
    | "not_on_platform"
    | "not_on_paystack"
    | "payment_reversed"
    | "overpaid"
    | "refund_not_recorded"
    | "refund_not_on_paystack"
    | "refund_amount_mismatch";
  reference: string;
  status: "open" | "resolved";
  expectedKobo: number | null;
  actualKobo: number | null;
  currency: string;
  detail: string;
  request: { id: string; reference: string; title: string } | null;
  occurredAt: string;
  firstSeenAt: string;
  lastSeenAt: string;
  resolvedAt: string | null;
  /** null on a resolved item: a later check closed it. */
  resolvedBy: { id: string; name: string } | null;
  resolutionNote: string | null;
}

export type FinanceReport = "ledger" | "invoices" | "payments" | "refunds";

export type InvoiceWithRequest = Invoice & { request: { id: string; reference: string; title: string } };

export interface PaymentVerification {
  status: "success" | "pending" | "failed";
  invoice: Invoice;
}

// ---------- Policies ----------

export type PolicyKey = "terms" | "privacy" | "refund" | "integrity" | "ai-use" | "cookies";

export interface PolicySummary {
  key: PolicyKey;
  title: string;
  version: string;
  publishedAt: string;
}

export type Policy = PolicySummary & { content: string };

// ---------- Staff ----------

export interface AdminOverview {
  requestsByStatus: Record<RequestStatus, number>;
  awaitingReview: number;
  awaitingPayment: number;
  overdueMilestones: number;
  /** Background jobs (emails, PDFs, checks) that keep failing. */
  stuckJobs: number;
  invoicedKobo: number;
  collectedKobo: number;
}

// ---------- DOI & journals ----------

export interface DoiQuote {
  count: number;
  unitKobo: number;
  totalKobo: number;
  currency: "NGN";
}

export interface Journal {
  id: string;
  title: string;
  issnPrint: string | null;
  issnOnline: string | null;
  publisher: string;
  url: string;
  contactEmail: string;
  frequency: string;
  status: "pending_verification" | "verified" | "rejected";
  createdAt: string;
}

export interface JournalInput {
  title: string;
  issnPrint?: string;
  issnOnline?: string;
  publisher: string;
  url: string;
  contactEmail: string;
  frequency: string;
}

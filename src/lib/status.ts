import type { Invoice, Milestone, Quotation, RequestStatus, Role, StatusHistoryEntry, User } from "./api/types";

export type Tone = "neutral" | "action" | "progress" | "done" | "alert" | "muted";

interface StatusInfo {
  /** What the client sees. */
  label: string;
  /** What staff see (more operational). */
  staffLabel: string;
  /** One line for the client, explaining what happens next. */
  hint: string;
  tone: Tone;
}

export const STATUS: Record<RequestStatus, StatusInfo> = {
  draft: { label: "Draft", staffLabel: "Draft", hint: "Not sent yet. Finish and submit when you're ready.", tone: "muted" },
  submitted: { label: "Submitted", staffLabel: "New", hint: "We've received your request and will review it shortly.", tone: "neutral" },
  under_review: { label: "Under review", staffLabel: "Under review", hint: "A consultant is reviewing your brief and scoping the work.", tone: "neutral" },
  awaiting_clarification: {
    label: "We have a question",
    staffLabel: "Awaiting clarification",
    hint: "We need a little more information. Please check your messages.",
    tone: "action",
  },
  quotation_available: {
    label: "Quotation ready",
    staffLabel: "Quotation sent",
    hint: "Your quotation is ready to review. Accept it to receive the agreement.",
    tone: "action",
  },
  awaiting_agreement: {
    label: "Agreement to sign",
    staffLabel: "Awaiting agreement",
    hint: "Please read and sign the service agreement.",
    tone: "action",
  },
  awaiting_payment: {
    label: "Payment due",
    staffLabel: "Awaiting payment",
    hint: "Your first invoice is ready. Work starts once it's paid.",
    tone: "action",
  },
  confirmed: { label: "Confirmed", staffLabel: "Confirmed", hint: "Payment received. Your project team is being assigned.", tone: "progress" },
  in_progress: { label: "In progress", staffLabel: "In progress", hint: "Your project team is working on it.", tone: "progress" },
  quality_review: { label: "Quality review", staffLabel: "QA review", hint: "The work is being checked before it reaches you.", tone: "progress" },
  awaiting_feedback: {
    label: "Ready for your feedback",
    staffLabel: "Awaiting client feedback",
    hint: "Deliverables are ready. Please review them and tell us what you think.",
    tone: "action",
  },
  revision_in_progress: { label: "Revisions in progress", staffLabel: "Revision", hint: "We're making the changes you asked for.", tone: "progress" },
  completed: { label: "Completed", staffLabel: "Completed", hint: "This project is complete.", tone: "done" },
  on_hold: { label: "On hold", staffLabel: "On hold", hint: "This project is paused. We'll message you about next steps.", tone: "muted" },
  cancelled: { label: "Cancelled", staffLabel: "Cancelled", hint: "This request was cancelled.", tone: "muted" },
  disputed: { label: "Under discussion", staffLabel: "Disputed", hint: "We're working through a concern on this project with you.", tone: "alert" },
};

export const ALL_STATUSES = Object.keys(STATUS) as RequestStatus[];

/** The usual path of a project, used to draw the client timeline. */
export const CLIENT_PATH: RequestStatus[] = [
  "submitted",
  "under_review",
  "quotation_available",
  "awaiting_agreement",
  "awaiting_payment",
  "confirmed",
  "in_progress",
  "quality_review",
  "awaiting_feedback",
  "completed",
];

/** Client-facing groups for the status filter. */
export const CLIENT_FILTERS: { label: string; statuses: RequestStatus[] }[] = [
  { label: "All", statuses: [] },
  { label: "Needs you", statuses: ["awaiting_clarification", "quotation_available", "awaiting_agreement", "awaiting_payment", "awaiting_feedback"] },
  { label: "In review", statuses: ["submitted", "under_review"] },
  { label: "In progress", statuses: ["confirmed", "in_progress", "quality_review", "revision_in_progress"] },
  { label: "Drafts", statuses: ["draft"] },
  { label: "Closed", statuses: ["completed", "cancelled"] },
];

export const NEEDS_CLIENT: RequestStatus[] = CLIENT_FILTERS[1].statuses;
export const CLOSED: RequestStatus[] = ["completed", "cancelled"];

/**
 * Status moves a staff member may pick by hand. The server is the authority and also enforces
 * the gates: quotation_available is set by sending a quotation, awaiting_agreement by the client
 * accepting it, awaiting_payment by signing, confirmed by a verified payment. None of those can
 * be chosen here, so the agreement, payment and QA gates can't be skipped from the UI.
 */
const MANUAL_NEXT: Record<RequestStatus, RequestStatus[]> = {
  draft: [],
  submitted: ["under_review", "cancelled"],
  under_review: ["awaiting_clarification", "on_hold", "cancelled"],
  awaiting_clarification: ["under_review", "on_hold", "cancelled"],
  quotation_available: ["under_review", "on_hold", "cancelled"],
  awaiting_agreement: ["on_hold", "cancelled"],
  awaiting_payment: ["on_hold", "cancelled"],
  confirmed: ["in_progress", "on_hold"],
  in_progress: ["quality_review", "on_hold", "disputed"],
  quality_review: ["awaiting_feedback", "in_progress"],
  awaiting_feedback: ["revision_in_progress", "completed", "disputed"],
  revision_in_progress: ["quality_review", "on_hold"],
  completed: ["disputed"],
  on_hold: ["cancelled"],
  cancelled: [],
  disputed: ["in_progress", "completed", "cancelled"],
};

export function allowedNextStatuses(current: RequestStatus, history: StatusHistoryEntry[] = []): RequestStatus[] {
  const base = MANUAL_NEXT[current] ?? [];
  if (current !== "on_hold") return base;
  // Resuming returns to wherever the project was before it was paused.
  const before = [...history].reverse().find((h) => h.status !== "on_hold")?.status;
  return before && before !== "draft" ? [before, ...base.filter((s) => s !== before)] : base;
}

// ---------- Roles ----------

const CLIENT_ROLES: Role[] = ["client", "institution_admin"];

export function isStaff(user: Pick<User, "roles"> | null | undefined): boolean {
  return !!user?.roles.some((r) => !CLIENT_ROLES.includes(r));
}

export const ROLE_LABEL: Record<Role, string> = {
  client: "Client",
  institution_admin: "Institution admin",
  consultant: "Consultant",
  cx_officer: "Client experience",
  operations_manager: "Operations manager",
  finance_officer: "Finance",
  publishing_specialist: "Publishing specialist",
  qa_reviewer: "QA reviewer",
  legal_officer: "Legal",
  executive: "Executive",
  system_admin: "System admin",
  auditor: "Auditor",
};

/** Who may open each staff page. The API enforces the same lists; these only decide what to show. */
export const OVERVIEW_ROLES: Role[] = ["operations_manager", "finance_officer", "executive", "system_admin", "auditor"];
export const CLIENTS_ROLES: Role[] = ["cx_officer", "operations_manager", "finance_officer", "executive"];
export const REFUND_ROLES: Role[] = ["finance_officer", "operations_manager", "executive", "auditor"];
/** Paystack checks and their exceptions; only finance acts on them. */
export const FINANCE_ROLES: Role[] = ["finance_officer", "operations_manager", "executive", "auditor"];
export const JOB_ROLES: Role[] = ["system_admin", "operations_manager"];
export const EXPORT_ROLES: Role[] = ["finance_officer", "executive", "auditor"];

export function hasRole(u: Pick<User, "roles">, roles: Role[]): boolean {
  return u.roles.some((r) => roles.includes(r));
}

export function fullName(u: Pick<User, "firstName" | "lastName">): string {
  return `${u.firstName} ${u.lastName}`.trim();
}

// ---------- Progress & money ----------

/** Progress comes from milestone weights only, never from status or time elapsed. */
export function milestoneProgress(milestones: Milestone[]): { percent: number; done: number; total: number } {
  const total = milestones.length;
  if (!total) return { percent: 0, done: 0, total: 0 };
  const weightSum = milestones.reduce((s, m) => s + m.weight, 0) || 1;
  const doneWeight = milestones.filter((m) => m.status === "done").reduce((s, m) => s + m.weight, 0);
  return {
    percent: Math.round((doneWeight / weightSum) * 100),
    done: milestones.filter((m) => m.status === "done").length,
    total,
  };
}

export function invoiceOutstanding(inv: Invoice): number {
  return Math.max(0, inv.amountKobo - inv.paidKobo);
}

export function isPayable(inv: Invoice): boolean {
  return (inv.status === "issued" || inv.status === "partially_paid") && invoiceOutstanding(inv) > 0;
}

export const INVOICE_STATUS: Record<Invoice["status"], { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "muted" },
  issued: { label: "Due", tone: "action" },
  partially_paid: { label: "Part paid", tone: "action" },
  paid: { label: "Paid", tone: "done" },
  void: { label: "Void", tone: "muted" },
  refunded: { label: "Refunded", tone: "muted" },
};

export const QUOTATION_STATUS: Record<Quotation["status"], { label: string; tone: Tone }> = {
  sent: { label: "Awaiting your decision", tone: "action" },
  accepted: { label: "Accepted", tone: "done" },
  rejected: { label: "Declined", tone: "muted" },
  expired: { label: "Expired", tone: "muted" },
  superseded: { label: "Replaced by a newer version", tone: "muted" },
};

/** Splits a total across a payment plan, putting any rounding remainder on the last instalment. */
export function splitByPlan(totalKobo: number, plan: { label: string; percent: number }[]): { label: string; percent: number; amountKobo: number }[] {
  let allocated = 0;
  return plan.map((p, i) => {
    const amount = i === plan.length - 1 ? totalKobo - allocated : Math.round((totalKobo * p.percent) / 100);
    allocated += amount;
    return { ...p, amountKobo: amount };
  });
}

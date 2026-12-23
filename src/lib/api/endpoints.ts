import { apiDownload, apiFetch } from "./client";
import type {
  AdminOverview,
  Assignment,
  AssignmentRole,
  Agreement,
  AgreementWithContent,
  Attachment,
  CreateRequestInput,
  DoiQuote,
  Invoice,
  InvoiceWithRequest,
  Journal,
  JournalInput,
  Message,
  Milestone,
  Paged,
  PaymentPlanItem,
  PaymentVerification,
  Policy,
  PolicySummary,
  Quotation,
  QuotationItem,
  FinanceReport,
  PaymentException,
  Reconciliation,
  ReconciliationRun,
  Refund,
  RegisterInput,
  RequestDetail,
  Role,
  RequestStatus,
  RequestSummary,
  Service,
  ServiceWithForm,
  LoginResult,
  StaffMember,
  User,
} from "./types";

/** Every call in the contract, typed. Paths are relative to /api/v1. */
export const api = {
  auth: {
    register: (input: RegisterInput) => apiFetch<{ user: User }>("/auth/register", { method: "POST", body: input, auth: "none" }),
    verifyEmail: (token: string) => apiFetch<{ user: User }>("/auth/verify-email", { method: "POST", body: { token }, auth: "none" }),
    resendVerification: (email: string) =>
      apiFetch<void>("/auth/resend-verification", { method: "POST", body: { email }, auth: "none" }),
    login: (email: string, password: string) =>
      apiFetch<LoginResult>("/auth/login", { method: "POST", body: { email, password }, auth: "none" }),
    loginMfa: (mfaToken: string, code: string) =>
      apiFetch<{ user: User }>("/auth/login/mfa", { method: "POST", body: { mfaToken, code }, auth: "none" }),
    mfaSetup: (password: string, code?: string) =>
      apiFetch<{ secret: string; otpauthUrl: string }>("/auth/mfa/setup", { method: "POST", body: { password, code } }),
    mfaEnable: (code: string) => apiFetch<{ recoveryCodes: string[] }>("/auth/mfa/enable", { method: "POST", body: { code } }),
    mfaRecoveryCodes: (code: string) => apiFetch<{ recoveryCodes: string[] }>("/auth/mfa/recovery-codes", { method: "POST", body: { code } }),
    logout: () => apiFetch<void>("/auth/logout", { method: "POST", auth: "none" }),
    forgotPassword: (email: string) => apiFetch<void>("/auth/forgot-password", { method: "POST", body: { email }, auth: "none" }),
    resetPassword: (token: string, password: string) =>
      apiFetch<void>("/auth/reset-password", { method: "POST", body: { token, password }, auth: "none" }),
    /** "optional" so public pages can ask without being bounced to /login. */
    me: (auth: "required" | "optional" = "required") => apiFetch<{ user: User }>("/auth/me", { auth }),
  },

  finance: {
    reconciliation: () => apiFetch<Reconciliation>("/finance/reconciliation"),
    startReconciliation: () => apiFetch<ReconciliationRun>("/finance/reconciliation/runs", { method: "POST" }),
    exceptions: (status?: PaymentException["status"]) => apiFetch<PaymentException[]>("/finance/payment-exceptions", { query: { status } }),
    resolveException: (id: string, note: string) =>
      apiFetch<PaymentException>(`/finance/payment-exceptions/${encodeURIComponent(id)}/resolve`, { method: "POST", body: { note } }),
    /** Lagos calendar days, both included. */
    exportCsv: (report: FinanceReport, from: string, to: string) => apiDownload(`/finance/exports/${report}`, { from, to }),
  },

  refunds: {
    list: (q: { status?: Refund["status"]; requestId?: string } = {}) => apiFetch<Refund[]>("/refunds", { query: q }),
    request: (paymentId: string, input: { amountKobo: number; reason: string }) =>
      apiFetch<Refund>(`/payments/${encodeURIComponent(paymentId)}/refunds`, { method: "POST", body: input }),
    approve: (id: string, note?: string) => apiFetch<Refund>(`/refunds/${encodeURIComponent(id)}/approve`, { method: "POST", body: { note } }),
    reject: (id: string, note: string) => apiFetch<Refund>(`/refunds/${encodeURIComponent(id)}/reject`, { method: "POST", body: { note } }),
    /** After refunding in the Paystack dashboard: record the refund id it shows. */
    complete: (id: string, providerRefundId: string) =>
      apiFetch<Refund>(`/refunds/${encodeURIComponent(id)}/complete`, { method: "POST", body: { providerRefundId } }),
    cancel: (id: string) => apiFetch<Refund>(`/refunds/${encodeURIComponent(id)}/cancel`, { method: "POST" }),
  },

  users: {
    /** Blank phone or country clears it. Email and roles can't be changed here. */
    updateMe: (input: { firstName?: string; lastName?: string; phone?: string; country?: string }) =>
      apiFetch<{ user: User }>("/users/me", { method: "PATCH", body: input }),
  },

  services: {
    list: () => apiFetch<Service[]>("/services", { auth: "none" }),
    get: (slug: string) => apiFetch<ServiceWithForm>(`/services/${encodeURIComponent(slug)}`, { auth: "none" }),
  },

  requests: {
    list: (q: { status?: RequestStatus | ""; q?: string; page?: number; pageSize?: number } = {}) =>
      apiFetch<Paged<RequestSummary>>("/requests", { query: q }),
    get: (id: string) => apiFetch<RequestDetail>(`/requests/${encodeURIComponent(id)}`),
    assign: (id: string, input: { userId: string; role: AssignmentRole }) =>
      apiFetch<Assignment>(`/requests/${encodeURIComponent(id)}/assignments`, { method: "POST", body: input }),
    unassign: (assignmentId: string) => apiFetch<void>(`/assignments/${encodeURIComponent(assignmentId)}`, { method: "DELETE" }),
    nextInvoice: (id: string) => apiFetch<Invoice>(`/requests/${encodeURIComponent(id)}/invoices/next`, { method: "POST" }),
    create: (input: CreateRequestInput) => apiFetch<RequestDetail>("/requests", { method: "POST", body: input }),
    update: (id: string, patch: { title?: string; answers?: Record<string, unknown>; deadline?: string | null; version?: number }) =>
      apiFetch<RequestDetail>(`/requests/${encodeURIComponent(id)}`, { method: "PATCH", body: patch }),
    submit: (id: string) => apiFetch<RequestDetail>(`/requests/${encodeURIComponent(id)}/submit`, { method: "POST" }),
    upload: (id: string, file: File, kind: Attachment["kind"] = "brief") => {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      return apiFetch<Attachment>(`/requests/${encodeURIComponent(id)}/attachments`, { method: "POST", body: form });
    },
    message: (id: string, body: string) =>
      apiFetch<Message>(`/requests/${encodeURIComponent(id)}/messages`, { method: "POST", body: { body } }),
    // Staff only
    placeHold: (id: string, reason: string) =>
      apiFetch<RequestDetail>(`/requests/${encodeURIComponent(id)}/legal-hold`, { method: "POST", body: { reason } }),
    liftHold: (id: string) => apiFetch<RequestDetail>(`/requests/${encodeURIComponent(id)}/legal-hold`, { method: "DELETE" }),
    setStatus: (id: string, status: RequestStatus, note: string | undefined, version: number) =>
      apiFetch<RequestDetail>(`/requests/${encodeURIComponent(id)}/status`, { method: "POST", body: { status, note, version } }),
    setMilestones: (id: string, milestones: { title: string; weight: number; dueDate?: string }[], version: number) =>
      apiFetch<Milestone[]>(`/requests/${encodeURIComponent(id)}/milestones`, { method: "POST", body: { milestones, version } }),
    createQuotation: (
      id: string,
      input: { items: QuotationItem[]; paymentPlan: PaymentPlanItem[]; validUntil: string; notes?: string; version?: number },
    ) => apiFetch<Quotation>(`/requests/${encodeURIComponent(id)}/quotations`, { method: "POST", body: input }),
  },

  milestones: {
    setStatus: (id: string, status: "pending" | "in_progress" | "done") =>
      apiFetch<unknown>(`/milestones/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } }),
  },

  quotations: {
    accept: (id: string) =>
      apiFetch<{ quotation: Quotation; agreement: Agreement }>(`/quotations/${encodeURIComponent(id)}/accept`, { method: "POST" }),
    reject: (id: string, reason: string) =>
      apiFetch<Quotation>(`/quotations/${encodeURIComponent(id)}/reject`, { method: "POST", body: { reason } }),
  },

  agreements: {
    get: (id: string) => apiFetch<AgreementWithContent>(`/agreements/${encodeURIComponent(id)}`),
    /** Emails the signer a one-time code. */
    sendCode: (id: string) =>
      apiFetch<{ sentTo: string; expiresAt: string }>(`/agreements/${encodeURIComponent(id)}/sign-code`, { method: "POST" }),
    sign: (id: string, fullName: string, code: string) =>
      apiFetch<Agreement>(`/agreements/${encodeURIComponent(id)}/sign`, { method: "POST", body: { fullName, acceptTerms: true, code } }),
    /** Operations: make the signed PDF now, if the automatic attempts failed. */
    retryPdf: (id: string) => apiFetch<Agreement>(`/agreements/${encodeURIComponent(id)}/pdf`, { method: "POST" }),
  },

  invoices: {
    list: (q: { page?: number; pageSize?: number; status?: Invoice["status"] | "" } = {}) =>
      apiFetch<Paged<InvoiceWithRequest>>("/invoices", { query: q }),
    get: (id: string) => apiFetch<Invoice>(`/invoices/${encodeURIComponent(id)}`),
    pay: (id: string) =>
      apiFetch<{ authorizationUrl: string; reference: string }>(`/invoices/${encodeURIComponent(id)}/pay`, { method: "POST" }),
  },

  payments: {
    verify: (reference: string) => apiFetch<PaymentVerification>("/payments/verify", { query: { reference } }),
  },

  policies: {
    list: () => apiFetch<PolicySummary[]>("/policies", { auth: "none" }),
    get: (key: string) => apiFetch<Policy>(`/policies/${encodeURIComponent(key)}`, { auth: "none" }),
  },

  admin: {
    /** Try every background job that keeps failing again now. */
    retryJobs: () => apiFetch<{ retried: number }>("/admin/jobs/retry", { method: "POST" }),
    overview: () => apiFetch<AdminOverview>("/admin/overview"),
    clients: (q: { q?: string; page?: number; pageSize?: number } = {}) => apiFetch<Paged<User>>("/admin/clients", { query: q }),
  },

  staff: {
    list: (q: { role?: Role; q?: string; includeSuspended?: boolean } = {}) => apiFetch<StaffMember[]>("/admin/staff", { query: q }),
    invite: (input: { email: string; firstName: string; lastName: string; roles: Role[] }) =>
      apiFetch<StaffMember>("/admin/staff", { method: "POST", body: input }),
    setRoles: (id: string, roles: Role[]) => apiFetch<StaffMember>(`/admin/staff/${encodeURIComponent(id)}/roles`, { method: "PUT", body: { roles } }),
    suspend: (id: string) => apiFetch<StaffMember>(`/admin/staff/${encodeURIComponent(id)}/suspend`, { method: "POST" }),
    reactivate: (id: string) => apiFetch<StaffMember>(`/admin/staff/${encodeURIComponent(id)}/reactivate`, { method: "POST" }),
    resetMfa: (id: string) => apiFetch<StaffMember>(`/admin/staff/${encodeURIComponent(id)}/reset-mfa`, { method: "POST" }),
    resendInvite: (id: string) => apiFetch<void>(`/admin/staff/${encodeURIComponent(id)}/invite`, { method: "POST" }),
  },

  doi: {
    quote: (count: number) => apiFetch<DoiQuote>("/doi/quote", { query: { count }, auth: "none" }),
    order: () => apiFetch<unknown>("/doi/orders", { method: "POST" }),
  },

  journals: {
    list: () => apiFetch<Journal[] | Paged<Journal>>("/journals"),
    create: (input: JournalInput) => apiFetch<Journal>("/journals", { method: "POST", body: input }),
  },
};

/** GET /journals isn't specified as paged or plain; accept either. */
export function journalItems(res: Journal[] | Paged<Journal>): Journal[] {
  return Array.isArray(res) ? res : res.items;
}

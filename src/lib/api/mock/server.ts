/**
 * In-browser mock of the /api/v1 contract. Used only when NEXT_PUBLIC_API_MOCK=1.
 * Data lives in localStorage so a click-through survives reloads; "Reset demo data" restores the seed.
 * The session is a plain `pp_mock_session` cookie so src/proxy.ts can gate /portal and /staff.
 */
import { CATALOGUE, DOI_UNIT_KOBO } from "@/data/catalogue";
import { PLACEHOLDER_POLICIES, POLICY_KEYS } from "@/data/policies";
import { allowedNextStatuses, isStaff, splitByPlan } from "@/lib/status";
import type { Attachment, Invoice, Journal, Paged, PolicyKey, Quotation, RequestDetail, RequestStatus, RequestSummary, User } from "../types";
import { agreementText, createSeed, fakeHash, MOCK_DB_VERSION, mockId, type MockDb } from "./fixtures";

const DB_KEY = "pp_mock_db";
const SESSION_KEY = "pp_mock_user";
export const MOCK_COOKIE = "pp_mock_session";

let db: MockDb | null = null;

function load(): MockDb {
  if (db) return db;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MockDb;
        if (parsed.version === MOCK_DB_VERSION) {
          db = parsed;
          return db;
        }
      }
    } catch {
      /* corrupted: fall through to a fresh seed */
    }
  }
  db = createSeed();
  save();
  return db;
}

function save() {
  if (typeof window === "undefined" || !db) return;
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* storage full or disabled: keep working in memory */
  }
}

export function resetMockData() {
  db = createSeed();
  save();
}

// ---------- session ----------

function currentUserId(): string | null {
  if (typeof window === "undefined") return null;
  const hasCookie = document.cookie.split("; ").some((c) => c.startsWith(`${MOCK_COOKIE}=`));
  if (!hasCookie) return null;
  return window.localStorage.getItem(SESSION_KEY);
}

function setSession(user: User | null) {
  if (typeof window === "undefined") return;
  if (user) {
    window.localStorage.setItem(SESSION_KEY, user.id);
    document.cookie = `${MOCK_COOKIE}=${isStaff(user) ? "staff" : "client"}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
  } else {
    window.localStorage.removeItem(SESSION_KEY);
    document.cookie = `${MOCK_COOKIE}=; path=/; max-age=0; samesite=lax`;
  }
}

// ---------- helpers ----------

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

const json = (status: number, data?: unknown) =>
  new Response(data === undefined ? null : JSON.stringify(data), {
    status,
    headers: data === undefined ? {} : { "content-type": "application/json" },
  });

function requireUser(): User {
  const id = currentUserId();
  const user = id ? load().users.find((u) => u.id === id) : undefined;
  if (!user) throw new HttpError(401, "Please sign in.", "UNAUTHENTICATED");
  return user;
}

function requireStaff(): User {
  const user = requireUser();
  if (!isStaff(user)) throw new HttpError(403, "Staff only.", "FORBIDDEN");
  return user;
}

const nameOf = (u: User) => `${u.firstName} ${u.lastName}`;
const now = () => new Date().toISOString();

function findRequest(id: string, user: User): RequestDetail {
  const r = load().requests.find((x) => x.id === id || x.reference === id);
  if (!r || (!isStaff(user) && r.client.id !== user.id)) throw new HttpError(404, "Request not found.", "NOT_FOUND");
  return r;
}

function settleScans(r: RequestDetail) {
  for (const a of r.attachments) {
    if (a.scanStatus === "pending" && Date.now() - new Date(a.createdAt).getTime() > 4000) a.scanStatus = "clean";
  }
}

function recomputeProgress(r: RequestDetail) {
  if (!r.milestones.length) {
    r.progress = null;
    return;
  }
  const done = r.milestones.filter((m) => m.status === "done");
  r.progress = {
    completedMilestones: done.length,
    totalMilestones: r.milestones.length,
    percent: Math.round((done.reduce((s, m) => s + m.weight, 0) / (r.milestones.reduce((s, m) => s + m.weight, 0) || 1)) * 100),
  };
}

function setStatus(r: RequestDetail, status: RequestStatus, by: string, note: string | null = null) {
  r.status = status;
  r.updatedAt = now();
  r.statusHistory.push({ status, note, at: r.updatedAt, by });
}

function summary(r: RequestDetail): RequestSummary {
  const { id, reference, title, service, status, deadline, createdAt, updatedAt, client, progress } = r;
  return { id, reference, title, service, status, deadline, createdAt, updatedAt, client, progress };
}

function paged<T>(items: T[], url: URL): Paged<T> {
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize")) || 20));
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: items.length };
}

function body<T>(b: unknown): T {
  return (b ?? {}) as T;
}

const ALLOWED_EXT = ["pdf", "docx", "doc", "xlsx", "xls", "csv", "sav", "dta", "txt", "zip", "png", "jpg", "jpeg"];

function nextRef(kind: "request" | "client"): string {
  const d = load();
  d.counters[kind] += 1;
  const n = String(d.counters[kind]).padStart(6, "0");
  return kind === "client" ? `PP-CL-${n}` : `PP-${new Date().getFullYear()}-${n}`;
}

// ---------- routes ----------

type Handler = (ctx: { url: URL; params: string[]; body: unknown; method: string }) => Response | Promise<Response>;
const routes: [string, RegExp, Handler][] = [];
const route = (method: string, pattern: string, handler: Handler) => {
  const re = new RegExp(`^${pattern.replace(/:[a-zA-Z]+/g, "([^/]+)")}$`);
  routes.push([method, re, handler]);
};

// Auth
route("POST", "/auth/login", ({ body: b }) => {
  const { email = "", password = "" } = body<{ email?: string; password?: string }>(b);
  const d = load();
  const user = d.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || d.passwords[user.id] !== password) throw new HttpError(401, "That email and password don't match an account.", "INVALID_CREDENTIALS");
  if (!user.emailVerified) throw new HttpError(403, "Please verify your email address before signing in.", "EMAIL_NOT_VERIFIED");
  setSession(user);
  return json(200, { user });
});

route("POST", "/auth/logout", () => {
  setSession(null);
  return json(204);
});

route("POST", "/auth/refresh", () => (currentUserId() ? json(204) : json(401, { statusCode: 401, message: "No session.", code: "UNAUTHENTICATED" })));

route("GET", "/auth/me", () => json(200, { user: requireUser() }));

route("POST", "/auth/register", ({ body: b }) => {
  const input = body<{ firstName?: string; lastName?: string; email?: string; password?: string; phone?: string; country?: string; accountType?: string; organisationName?: string }>(b);
  const errors: string[] = [];
  if (!input.firstName?.trim()) errors.push("First name is required");
  if (!input.lastName?.trim()) errors.push("Last name is required");
  if (!/^\S+@\S+\.\S+$/.test(input.email ?? "")) errors.push("A valid email is required");
  if ((input.password ?? "").length < 10) errors.push("Password must be at least 10 characters");
  if (input.accountType === "institution" && !input.organisationName?.trim()) errors.push("Organisation name is required for an institution account");
  if (errors.length) throw new HttpError(400, errors.join(". "), "VALIDATION_FAILED");
  const d = load();
  if (d.users.some((u) => u.email.toLowerCase() === input.email!.toLowerCase())) {
    throw new HttpError(409, "An account with this email already exists. Try signing in or resetting your password.", "EMAIL_TAKEN");
  }
  const institution = input.accountType === "institution";
  const user: User = {
    id: mockId("usr"),
    reference: nextRef("client"),
    email: input.email!.trim().toLowerCase(),
    firstName: input.firstName!.trim(),
    lastName: input.lastName!.trim(),
    phone: input.phone?.trim() || null,
    country: input.country?.trim() || null,
    emailVerified: false,
    roles: [institution ? "institution_admin" : "client"],
    organisation: institution ? { id: mockId("org"), name: input.organisationName!.trim(), role: "admin" } : null,
    createdAt: now(),
  };
  d.users.push(user);
  d.passwords[user.id] = input.password!;
  d.tokens[`verify-${user.id}`] = { userId: user.id, kind: "verify" };
  save();
  return json(201, { user });
});

route("POST", "/auth/verify-email", ({ body: b }) => {
  const { token = "" } = body<{ token?: string }>(b);
  const d = load();
  const t = d.tokens[token];
  const user = t?.kind === "verify" ? d.users.find((u) => u.id === t.userId) : undefined;
  if (!user) throw new HttpError(400, "This verification link is invalid or has expired.", "INVALID_TOKEN");
  user.emailVerified = true;
  delete d.tokens[token];
  save();
  return json(200, { user });
});

route("POST", "/auth/resend-verification", ({ body: b }) => {
  const { email = "" } = body<{ email?: string }>(b);
  const d = load();
  const user = d.users.find((u) => u.email === email.trim().toLowerCase() && !u.emailVerified);
  if (user) d.tokens[`verify-${user.id}`] = { userId: user.id, kind: "verify" };
  save();
  return json(204);
});

route("POST", "/auth/forgot-password", ({ body: b }) => {
  const { email = "" } = body<{ email?: string }>(b);
  const d = load();
  const user = d.users.find((u) => u.email === email.trim().toLowerCase());
  if (user) d.tokens[`reset-${user.id}`] = { userId: user.id, kind: "reset" };
  save();
  return json(204);
});

route("POST", "/auth/reset-password", ({ body: b }) => {
  const { token = "", password = "" } = body<{ token?: string; password?: string }>(b);
  const d = load();
  const t = d.tokens[token];
  if (!t || t.kind !== "reset") throw new HttpError(400, "This reset link is invalid or has expired.", "INVALID_TOKEN");
  if (password.length < 10) throw new HttpError(400, "Password must be at least 10 characters.", "VALIDATION_FAILED");
  d.passwords[t.userId] = password;
  delete d.tokens[token];
  save();
  return json(204);
});

// Catalogue
route("GET", "/services", () => json(200, CATALOGUE.map(({ formSchema: _f, ...s }) => s)));
route("GET", "/services/:slug", ({ params }) => {
  const s = CATALOGUE.find((x) => x.slug === params[0]);
  if (!s) throw new HttpError(404, "Service not found.", "NOT_FOUND");
  return json(200, s);
});

// Requests
route("GET", "/requests", ({ url }) => {
  const user = requireUser();
  const status = url.searchParams.get("status") as RequestStatus | null;
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const items = load()
    .requests.filter((r) => isStaff(user) || r.client.id === user.id)
    .filter((r) => !isStaff(user) || r.status !== "draft")
    .filter((r) => !status || r.status === status)
    .filter((r) => !q || [r.title, r.reference, r.client.name, r.client.email, r.service.name].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(summary);
  return json(200, paged(items, url));
});

route("POST", "/requests", ({ body: b }) => {
  const user = requireUser();
  const input = body<{ serviceSlug?: string; title?: string; answers?: Record<string, unknown>; deadline?: string; declarations?: Record<string, boolean>; submit?: boolean }>(b);
  const service = CATALOGUE.find((s) => s.slug === input.serviceSlug);
  if (!service) throw new HttpError(400, "Choose a service.", "VALIDATION_FAILED");
  if (!input.title?.trim()) throw new HttpError(400, "Give your request a title.", "VALIDATION_FAILED");
  const decl = input.declarations ?? {};
  // Same as the backend: every request, drafts included, needs all four declarations
  if (!(decl.privacy && decl.terms && decl.authority && decl.integrity)) {
    throw new HttpError(400, "All four declarations must be accepted.", "VALIDATION_ERROR");
  }
  const ref = nextRef("request");
  const r: RequestDetail = {
    id: mockId("req"),
    reference: ref,
    title: input.title.trim(),
    service: { slug: service.slug, name: service.name, division: service.division },
    status: "draft",
    deadline: input.deadline ?? null,
    createdAt: now(),
    updatedAt: now(),
    client: { id: user.id, name: nameOf(user), email: user.email },
    progress: null,
    answers: input.answers ?? {},
    statusHistory: [],
    attachments: [],
    quotations: [],
    agreement: null,
    invoices: [],
    milestones: [],
    messages: [],
  };
  setStatus(r, "draft", nameOf(user));
  if (input.submit) setStatus(r, "submitted", nameOf(user));
  load().requests.push(r);
  save();
  return json(201, r);
});

route("GET", "/requests/:id", ({ params }) => {
  const r = findRequest(params[0], requireUser());
  settleScans(r);
  save();
  return json(200, r);
});

route("PATCH", "/requests/:id", ({ params, body: b }) => {
  const user = requireUser();
  const r = findRequest(params[0], user);
  if (r.status !== "draft") throw new HttpError(409, "Only drafts can be edited.", "NOT_DRAFT");
  const patch = body<{ title?: string; answers?: Record<string, unknown>; deadline?: string | null }>(b);
  if (patch.title !== undefined) r.title = patch.title;
  if (patch.answers !== undefined) r.answers = patch.answers;
  if (patch.deadline !== undefined) r.deadline = patch.deadline;
  r.updatedAt = now();
  save();
  return json(200, r);
});

route("POST", "/requests/:id/submit", ({ params }) => {
  const user = requireUser();
  const r = findRequest(params[0], user);
  if (r.status !== "draft") throw new HttpError(409, "This request has already been submitted.", "NOT_DRAFT");
  setStatus(r, "submitted", nameOf(user));
  save();
  return json(200, r);
});

route("POST", "/requests/:id/attachments", ({ params, body: b }) => {
  const user = requireUser();
  const r = findRequest(params[0], user);
  if (!(b instanceof FormData)) throw new HttpError(400, "Expected a file upload.", "VALIDATION_FAILED");
  const file = b.get("file");
  if (!(file instanceof File)) throw new HttpError(400, "Choose a file to upload.", "VALIDATION_FAILED");
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXT.includes(ext)) throw new HttpError(400, `.${ext} files aren't accepted.`, "FILE_TYPE");
  if (file.size > 25 * 1024 * 1024) throw new HttpError(413, "Files must be 25 MB or smaller.", "FILE_TOO_LARGE");
  const kind = (b.get("kind") as Attachment["kind"]) || "brief";
  const a: Attachment = {
    id: mockId("att"),
    fileName: file.name,
    sizeBytes: file.size,
    contentType: file.type || "application/octet-stream",
    scanStatus: "pending",
    uploadedBy: nameOf(user),
    createdAt: now(),
    kind,
  };
  r.attachments.push(a);
  r.updatedAt = now();
  load().attachmentOwners[a.id] = r.id;
  save();
  return json(201, a);
});

route("GET", "/attachments/:id/download", ({ params }) => {
  const user = requireUser();
  const d = load();
  const reqId = d.attachmentOwners[params[0]];
  const r = reqId ? findRequest(reqId, user) : null;
  const a = r?.attachments.find((x) => x.id === params[0]);
  if (!a) throw new HttpError(404, "File not found.", "NOT_FOUND");
  if (a.scanStatus !== "clean" && a.scanStatus !== "skipped") throw new HttpError(409, "This file is still being scanned.", "SCAN_PENDING");
  return new Response(`Demo placeholder for ${a.fileName}.\nIn mock mode no real files are stored.\n`, {
    status: 200,
    headers: { "content-type": "text/plain", "content-disposition": `attachment; filename="${a.fileName}.txt"` },
  });
});

route("POST", "/requests/:id/messages", ({ params, body: b }) => {
  const user = requireUser();
  const r = findRequest(params[0], user);
  const text = body<{ body?: string }>(b).body?.trim();
  if (!text) throw new HttpError(400, "Write a message first.", "VALIDATION_FAILED");
  const m = { id: mockId("msg"), body: text, author: { id: user.id, name: nameOf(user), staff: isStaff(user) }, createdAt: now() };
  r.messages.push(m);
  r.updatedAt = now();
  save();
  return json(201, m);
});

route("POST", "/requests/:id/status", ({ params, body: b }) => {
  const user = requireStaff();
  const r = findRequest(params[0], user);
  const { status, note } = body<{ status?: RequestStatus; note?: string }>(b);
  if (!status || !allowedNextStatuses(r.status, r.statusHistory).includes(status)) {
    throw new HttpError(409, `Can't move from ${r.status} to ${status}.`, "INVALID_TRANSITION");
  }
  setStatus(r, status, nameOf(user), note?.trim() || null);
  save();
  return json(200, r);
});

route("POST", "/requests/:id/milestones", ({ params, body: b }) => {
  const user = requireStaff();
  const r = findRequest(params[0], user);
  const { milestones = [] } = body<{ milestones?: { title: string; weight: number; dueDate?: string }[] }>(b);
  if (!milestones.length) throw new HttpError(400, "Add at least one milestone.", "VALIDATION_FAILED");
  if (milestones.some((m) => !m.title?.trim() || !Number.isInteger(m.weight) || m.weight <= 0)) {
    throw new HttpError(400, "Every milestone needs a title and a whole-number weight above zero.", "VALIDATION_FAILED");
  }
  if (milestones.reduce((s, m) => s + m.weight, 0) !== 100) throw new HttpError(400, "Milestone weights must add up to 100.", "WEIGHTS_NOT_100");
  // Same rule as the backend: once any milestone has started, the plan is fixed.
  if (r.milestones.some((m) => m.status !== "pending")) {
    throw new HttpError(409, "Milestones already started cannot be re-planned", "MILESTONES_STARTED");
  }
  r.milestones = milestones.map((m) => ({ id: mockId("ms"), title: m.title.trim(), weight: m.weight, dueDate: m.dueDate ?? null, status: "pending" as const }));
  recomputeProgress(r);
  r.updatedAt = now();
  save();
  // Like the backend, return only the milestones.
  return json(200, r.milestones);
});

route("PATCH", "/milestones/:id", ({ params, body: b }) => {
  const user = requireStaff();
  const { status } = body<{ status?: "pending" | "in_progress" | "done" }>(b);
  if (!status || !["pending", "in_progress", "done"].includes(status)) throw new HttpError(400, "Invalid status.", "VALIDATION_FAILED");
  const r = load().requests.find((x) => x.milestones.some((m) => m.id === params[0]));
  if (!r) throw new HttpError(404, "Milestone not found.", "NOT_FOUND");
  findRequest(r.id, user);
  const m = r.milestones.find((x) => x.id === params[0])!;
  m.status = status;
  recomputeProgress(r);
  r.updatedAt = now();
  save();
  return json(200, m);
});

// Quotations
route("POST", "/requests/:id/quotations", ({ params, body: b }) => {
  const user = requireStaff();
  const r = findRequest(params[0], user);
  if (!["under_review", "awaiting_clarification", "quotation_available", "submitted"].includes(r.status)) {
    throw new HttpError(409, "A quotation can only be sent while the request is being reviewed.", "INVALID_STATE");
  }
  const input = body<{ items?: { description: string; amountKobo: number }[]; paymentPlan?: { label: string; percent: number }[]; validUntil?: string; notes?: string }>(b);
  const items = input.items ?? [];
  const plan = input.paymentPlan ?? [];
  if (!items.length || items.some((i) => !i.description?.trim() || !Number.isInteger(i.amountKobo) || i.amountKobo <= 0)) {
    throw new HttpError(400, "Every line needs a description and an amount above zero (in kobo).", "VALIDATION_FAILED");
  }
  if (!plan.length || plan.reduce((s, p) => s + p.percent, 0) !== 100) throw new HttpError(400, "The payment plan must add up to 100%.", "PLAN_NOT_100");
  if (!input.validUntil || new Date(input.validUntil).getTime() < Date.now()) throw new HttpError(400, "Valid-until must be in the future.", "VALIDATION_FAILED");
  for (const q of r.quotations) if (q.status === "sent") q.status = "superseded";
  const q: Quotation = {
    id: mockId("quo"),
    version: r.quotations.reduce((m, x) => Math.max(m, x.version), 0) + 1,
    status: "sent",
    items,
    totalKobo: items.reduce((s, i) => s + i.amountKobo, 0),
    currency: "NGN",
    paymentPlan: plan,
    validUntil: input.validUntil,
    notes: input.notes?.trim() || null,
    createdAt: now(),
  };
  r.quotations.push(q);
  setStatus(r, "quotation_available", nameOf(user), `Quotation v${q.version} sent.`);
  save();
  return json(201, q);
});

function findQuotation(id: string, user: User) {
  const r = load().requests.find((x) => x.quotations.some((q) => q.id === id));
  if (!r || r.client.id !== user.id) throw new HttpError(404, "Quotation not found.", "NOT_FOUND");
  return { r, q: r.quotations.find((q) => q.id === id)! };
}

route("POST", "/quotations/:id/accept", ({ params }) => {
  const user = requireUser();
  const { r, q } = findQuotation(params[0], user);
  if (q.status !== "sent") throw new HttpError(409, "This quotation can no longer be accepted.", "INVALID_STATE");
  if (new Date(q.validUntil).getTime() < Date.now()) {
    q.status = "expired";
    save();
    throw new HttpError(409, "This quotation has expired. Message us for an updated one.", "QUOTATION_EXPIRED");
  }
  q.status = "accepted";
  const ref = r.reference.replace("PP-", "PP-SLA-");
  const content = agreementText(r, q, ref);
  const agreement = {
    id: mockId("agr"),
    reference: ref,
    status: "pending_signature" as const,
    title: `Project service agreement: ${r.title}`,
    version: "SLA-2026.1",
    contentHash: fakeHash(content),
    signedAt: null,
    signedName: null,
    downloadUrl: null,
  };
  load().agreementContent[agreement.id] = content;
  r.agreement = agreement;
  setStatus(r, "awaiting_agreement", nameOf(user), `Accepted quotation v${q.version}.`);
  save();
  return json(200, { quotation: q, agreement });
});

route("POST", "/quotations/:id/reject", ({ params, body: b }) => {
  const user = requireUser();
  const { r, q } = findQuotation(params[0], user);
  const reason = body<{ reason?: string }>(b).reason?.trim();
  if (!reason) throw new HttpError(400, "Tell us why, so we can revise it.", "VALIDATION_FAILED");
  if (q.status !== "sent") throw new HttpError(409, "This quotation can no longer be declined.", "INVALID_STATE");
  q.status = "rejected";
  setStatus(r, "under_review", nameOf(user), `Declined quotation v${q.version}: ${reason}`);
  save();
  return json(200, q);
});

// Agreements
function findAgreement(id: string, user: User) {
  const r = load().requests.find((x) => x.agreement?.id === id);
  if (!r || (!isStaff(user) && r.client.id !== user.id)) throw new HttpError(404, "Agreement not found.", "NOT_FOUND");
  return r;
}

route("GET", "/agreements/:id", ({ params }) => {
  const r = findAgreement(params[0], requireUser());
  return json(200, { ...r.agreement!, content: load().agreementContent[params[0]] ?? "" });
});

route("POST", "/agreements/:id/sign", ({ params, body: b }) => {
  const user = requireUser();
  const r = findAgreement(params[0], user);
  if (r.client.id !== user.id) throw new HttpError(403, "Only the client can sign.", "FORBIDDEN");
  const { fullName, acceptTerms } = body<{ fullName?: string; acceptTerms?: boolean }>(b);
  if (acceptTerms !== true) throw new HttpError(400, "You need to accept the agreement to sign it.", "VALIDATION_FAILED");
  if (!fullName || fullName.trim().split(/\s+/).length < 2) throw new HttpError(400, "Type your full legal name (first and last name).", "VALIDATION_FAILED");
  const a = r.agreement!;
  if (a.status !== "pending_signature") throw new HttpError(409, "This agreement has already been signed.", "INVALID_STATE");
  a.status = "signed";
  a.signedAt = now();
  a.signedName = fullName.trim();
  const q = r.quotations.find((x) => x.status === "accepted");
  if (q) {
    const first = splitByPlan(q.totalKobo, q.paymentPlan)[0];
    const n = r.invoices.length;
    const invoice: Invoice = {
      id: mockId("inv"),
      reference: `${r.reference.replace("PP-", "PP-INV-")}${n ? `-${n + 1}` : ""}`,
      status: "issued",
      label: `${first.label} (${first.percent}%)`,
      amountKobo: first.amountKobo,
      paidKobo: 0,
      currency: "NGN",
      dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      issuedAt: now(),
    };
    r.invoices.push(invoice);
  }
  setStatus(r, "awaiting_payment", nameOf(user), "Agreement signed.");
  save();
  return json(200, a);
});

// Invoices & payments
function invoiceScope(user: User) {
  return load().requests.filter((r) => isStaff(user) || r.client.id === user.id);
}

route("GET", "/invoices", ({ url }) => {
  const user = requireUser();
  const status = url.searchParams.get("status");
  const items = invoiceScope(user)
    .flatMap((r) => r.invoices.map((i) => ({ ...i, request: { id: r.id, reference: r.reference, title: r.title } })))
    .filter((i) => !status || i.status === status)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  return json(200, paged(items, url));
});

function findInvoice(id: string, user: User) {
  for (const r of invoiceScope(user)) {
    const i = r.invoices.find((x) => x.id === id);
    if (i) return { r, i };
  }
  throw new HttpError(404, "Invoice not found.", "NOT_FOUND");
}

route("GET", "/invoices/:id", ({ params }) => json(200, findInvoice(params[0], requireUser()).i));

route("POST", "/invoices/:id/pay", ({ params }) => {
  const user = requireUser();
  const { i } = findInvoice(params[0], user);
  if (!["issued", "partially_paid"].includes(i.status)) throw new HttpError(409, "This invoice isn't payable.", "INVALID_STATE");
  const reference = `PSK-MOCK-${Date.now().toString(36).toUpperCase()}`;
  load().payments[reference] = i.id;
  save();
  // A real server returns Paystack's checkout URL; Paystack then redirects back to the callback page.
  return json(200, { authorizationUrl: `/portal/payments/callback?reference=${encodeURIComponent(reference)}&trxref=${encodeURIComponent(reference)}`, reference });
});

route("GET", "/payments/verify", ({ url }) => {
  const user = requireUser();
  const reference = url.searchParams.get("reference") ?? "";
  const invoiceId = load().payments[reference];
  if (!invoiceId) throw new HttpError(404, "We couldn't find that payment reference.", "NOT_FOUND");
  const { r, i } = findInvoice(invoiceId, user);
  if (i.status !== "paid") {
    i.paidKobo = i.amountKobo;
    i.status = "paid";
    if (r.status === "awaiting_payment") setStatus(r, "confirmed", "System", `Payment ${reference} verified.`);
    r.updatedAt = now();
    save();
  }
  return json(200, { status: "success", invoice: i });
});

// Policies
route("GET", "/policies", () => json(200, POLICY_KEYS.map((k) => {
  const { content: _c, ...rest } = PLACEHOLDER_POLICIES[k];
  return rest;
})));
route("GET", "/policies/:key", ({ params }) => {
  const p = PLACEHOLDER_POLICIES[params[0] as PolicyKey];
  if (!p) throw new HttpError(404, "Policy not found.", "NOT_FOUND");
  return json(200, p);
});

// Staff
route("GET", "/admin/overview", () => {
  requireStaff();
  const reqs = load().requests;
  const requestsByStatus = Object.fromEntries(
    (["draft", "submitted", "under_review", "awaiting_clarification", "quotation_available", "awaiting_agreement", "awaiting_payment", "confirmed", "in_progress", "quality_review", "awaiting_feedback", "revision_in_progress", "completed", "on_hold", "cancelled", "disputed"] as RequestStatus[]).map((s) => [s, reqs.filter((r) => r.status === s).length]),
  ) as Record<RequestStatus, number>;
  const invoices = reqs.flatMap((r) => r.invoices).filter((i) => i.status !== "void" && i.status !== "draft");
  return json(200, {
    requestsByStatus,
    awaitingReview: requestsByStatus.submitted + requestsByStatus.under_review,
    awaitingPayment: requestsByStatus.awaiting_payment,
    overdueMilestones: reqs.flatMap((r) => r.milestones).filter((m) => m.status !== "done" && m.dueDate && new Date(m.dueDate).getTime() < Date.now()).length,
    invoicedKobo: invoices.reduce((s, i) => s + i.amountKobo, 0),
    collectedKobo: invoices.reduce((s, i) => s + i.paidKobo, 0),
  });
});

route("GET", "/admin/clients", ({ url }) => {
  requireStaff();
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const items = load()
    .users.filter((u) => !isStaff(u))
    .filter((u) => !q || [u.firstName, u.lastName, u.email, u.reference, u.organisation?.name ?? ""].some((v) => v.toLowerCase().includes(q)));
  return json(200, paged(items, url));
});

// DOI & journals
route("GET", "/doi/quote", ({ url }) => {
  const count = Math.floor(Number(url.searchParams.get("count")));
  if (!Number.isFinite(count) || count < 1) throw new HttpError(400, "Count must be at least 1.", "VALIDATION_FAILED");
  return json(200, { count, unitKobo: DOI_UNIT_KOBO, totalKobo: count * DOI_UNIT_KOBO, currency: "NGN" });
});

route("POST", "/doi/orders", () => {
  requireUser();
  throw new HttpError(501, "DOI ordering isn't available yet.", "NOT_IMPLEMENTED");
});

route("GET", "/journals", () => {
  const user = requireUser();
  const items = load()
    .journals.filter((j) => isStaff(user) || j.ownerId === user.id)
    .map(({ ownerId: _o, ...j }) => j);
  return json(200, items);
});

route("POST", "/journals", ({ body: b }) => {
  const user = requireUser();
  const input = body<Partial<Journal>>(b);
  const missing = (["title", "publisher", "url", "contactEmail", "frequency"] as const).filter((k) => !String(input[k] ?? "").trim());
  if (missing.length) throw new HttpError(400, `Missing: ${missing.join(", ")}.`, "VALIDATION_FAILED");
  const j = {
    id: mockId("jnl"),
    ownerId: user.id,
    title: input.title!.trim(),
    issnPrint: input.issnPrint?.trim() || null,
    issnOnline: input.issnOnline?.trim() || null,
    publisher: input.publisher!.trim(),
    url: input.url!.trim(),
    contactEmail: input.contactEmail!.trim(),
    frequency: input.frequency!.trim(),
    status: "pending_verification" as const,
    createdAt: now(),
  };
  load().journals.push(j);
  save();
  const { ownerId: _o, ...out } = j;
  return json(201, out);
});

// ---------- transport ----------

export async function mockFetch(method: string, rawUrl: string, payload: unknown, signal?: AbortSignal): Promise<Response> {
  const url = new URL(rawUrl, "http://mock.local");
  const path = url.pathname.replace(/^\/api\/v1/, "") || "/";
  await new Promise((resolve) => setTimeout(resolve, 180 + Math.random() * 220));
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  for (const [m, re, handler] of routes) {
    if (m !== method) continue;
    const match = path.match(re);
    if (!match) continue;
    try {
      return await handler({ url, params: match.slice(1).map(decodeURIComponent), body: payload, method });
    } catch (err) {
      if (err instanceof HttpError) return json(err.status, { statusCode: err.status, message: err.message, code: err.code });
      console.error("[mock api]", err);
      return json(500, { statusCode: 500, message: "Mock server error.", code: "INTERNAL" });
    }
  }
  return json(404, { statusCode: 404, message: `No mock for ${method} ${path}`, code: "NOT_FOUND" });
}

/** Mock-mode helper for the verify/reset screens: the "email" we would have sent. */
export function mockTokenFor(email: string, kind: "verify" | "reset"): string | null {
  const d = load();
  const user = d.users.find((u) => u.email === email.trim().toLowerCase());
  if (!user) return null;
  const token = `${kind}-${user.id}`;
  return d.tokens[token] ? token : null;
}

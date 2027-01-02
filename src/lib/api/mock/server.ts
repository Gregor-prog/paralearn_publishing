/**
 * In-browser mock of the /api/v1 contract. Used only when NEXT_PUBLIC_API_MOCK=1.
 * Data lives in localStorage so a click-through survives reloads; "Reset demo data" restores the seed.
 * The session is a plain `pp_mock_session` cookie so src/proxy.ts can gate /portal and /staff.
 */
import { CATALOGUE, DOI_UNIT_KOBO } from "@/data/catalogue";
import { PLACEHOLDER_POLICIES, POLICY_KEYS } from "@/data/policies";
import { isoToLagosDate } from "@/lib/format";
import { allowedNextStatuses, CLIENTS_ROLES, EXPORT_ROLES, FINANCE_ROLES, isStaff, OVERVIEW_ROLES, REFUND_ROLES, splitByPlan } from "@/lib/status";
import type { Assignment, Attachment, Invoice, Journal, Paged, PolicyKey, Quotation, ReconciliationRun, Refund, RefundablePayment, RequestDetail, RequestStatus, RequestSummary, StaffMember, User } from "../types";
import { DEMO_PASSWORD } from "./demo";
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

/** Same answer as the backend for an edit made from an out-of-date page. */
function assertCurrent(r: RequestDetail, version: number | undefined) {
  if (version !== undefined && version !== r.version)
    throw new HttpError(409, "This request has changed since you opened it. Reload the page, then try again.", "STALE_VERSION");
}

function setStatus(r: RequestDetail, status: RequestStatus, by: string, note: string | null = null) {
  r.status = status;
  r.version++;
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

// ---------- staff, assignments, QA rule (mirrors the backend) ----------

const has = (u: User, ...roles: User["roles"]) => roles.some((r) => u.roles.includes(r));
const STAFF_ROLE_KEYS: User["roles"] = ["cx_officer", "operations_manager", "finance_officer", "consultant", "qa_reviewer", "publishing_specialist", "legal_officer", "executive", "auditor", "system_admin"];

function activeAssignments(r: RequestDetail) {
  return (r.assignments ??= []);
}

/** The moves this staff user may make: the status graph, with QA passed/returned only by an independent assigned reviewer. */
function movesFor(r: RequestDetail, user: User): RequestStatus[] {
  if (!isStaff(user) || has(user, "executive", "auditor") || (user.roles.length === 1 && has(user, "system_admin"))) return [];
  const mine = activeAssignments(r).filter((a) => a.user.id === user.id).map((a) => a.role);
  const independentQa = mine.includes("qa_reviewer") && has(user, "qa_reviewer") && !mine.includes("consultant") && !mine.includes("publishing_specialist");
  return allowedNextStatuses(r.status, r.statusHistory).filter((s) => {
    if (r.status === "quality_review" && (s === "awaiting_feedback" || s === "revision_in_progress")) return independentQa;
    return has(user, "operations_manager", "cx_officer") || mine.length > 0;
  });
}

/** What a viewer gets back: staff see assignments and their allowed moves; clients see neither. */
function view(r: RequestDetail, user: User): RequestDetail {
  if (!isStaff(user)) {
    const { assignments: _a, allowedStatuses: _s, payments: _p, refunds: _r, legalHold: _h, ...rest } = r;
    return rest;
  }
  const money = has(user, ...REFUND_ROLES) ? { payments: refundablePayments(r), refunds: load().refunds.filter((x) => x.request.id === r.id) } : {};
  return { ...r, assignments: activeAssignments(r), allowedStatuses: movesFor(r, user), ...money };
}

// ---------- refunds (mirrors the backend: maker/checker, no over-refund) ----------

const holds = (x: Refund) => x.status !== "rejected" && x.status !== "cancelled";

/** The demo has one payment per paid invoice. */
function refundablePayments(r: RequestDetail): RefundablePayment[] {
  return r.invoices
    .filter((i) => i.paidKobo > 0)
    .map((i) => {
      const id = `pay_${i.id}`;
      const held = load().refunds.filter((x) => x.payment.id === id && holds(x)).reduce((s, x) => s + x.amountKobo, 0);
      return { id, reference: `demo-${i.reference}`, invoice: { id: i.id, reference: i.reference }, amountKobo: i.paidKobo, paidAt: i.issuedAt, refundableKobo: i.paidKobo - held };
    });
}

function refundFor(id: string): Refund {
  const x = load().refunds.find((y) => y.id === id);
  if (!x) throw new HttpError(404, "Refund not found", "NOT_FOUND");
  return x;
}

function requireRole(roles: User["roles"]): User {
  const user = requireStaff();
  if (!has(user, ...roles)) throw new HttpError(403, "You do not have permission to do that", "FORBIDDEN");
  return user;
}

function staffMember(u: User): StaffMember {
  const meta = load().staffMeta[u.id] ?? { status: "active", lastLoginAt: null };
  return {
    id: u.id,
    reference: u.reference,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    name: nameOf(u),
    roles: u.roles,
    status: meta.status === "suspended" ? "suspended" : meta.lastLoginAt ? "active" : "invited",
    mfaEnabled: u.mfa.enabled,
    lastLoginAt: meta.lastLoginAt,
    createdAt: u.createdAt,
  };
}

function requireAdmin(): User {
  const user = requireStaff();
  if (!has(user, "system_admin")) throw new HttpError(403, "Only a system admin can do that.", "FORBIDDEN");
  return user;
}

function findStaff(id: string, actor: User): User {
  if (id === actor.id) throw new HttpError(403, "You cannot change your own account here", "SELF_CHANGE");
  const u = load().users.find((x) => x.id === id && isStaff(x));
  if (!u) throw new HttpError(404, "Staff member not found.", "NOT_FOUND");
  return u;
}

function assertAnotherAdmin(exceptId: string) {
  const d = load();
  const others = d.users.filter((u) => u.id !== exceptId && u.roles.includes("system_admin") && d.staffMeta[u.id]?.status !== "suspended");
  if (!others.length) throw new HttpError(409, "There must always be at least one active system admin", "LAST_ADMIN");
}

function endAssignments(userId: string, roles?: string[]) {
  for (const r of load().requests) {
    if (r.assignments) r.assignments = r.assignments.filter((a) => a.user.id !== userId || (roles ? !roles.includes(a.role) : false));
  }
}

function checkStaffRoles(roles: unknown): User["roles"] {
  const list = Array.isArray(roles) ? [...new Set(roles as User["roles"])] : [];
  if (!list.length) throw new HttpError(400, "Choose at least one role", "VALIDATION_ERROR");
  if (list.some((r) => !STAFF_ROLE_KEYS.includes(r))) throw new HttpError(400, "Not a staff role", "VALIDATION_ERROR");
  return list;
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
  const meta = d.staffMeta[user.id];
  if (meta?.status === "suspended") throw new HttpError(403, "This account is suspended", "ACCOUNT_SUSPENDED");
  if (user.mfa.enabled) return json(200, { mfaRequired: true, mfaToken: `demo-mfa-${user.id}` });
  if (meta) meta.lastLoginAt = now();
  save();
  setSession(user);
  return json(200, { user });
});

// Two-factor (demo): the authenticator code is always 123456; recovery codes work once.
const DEMO_CODE = "123456";
const DEMO_SECRET = "PARAKLETUSDEMOPARAKLETUSDEMO2345";
function checkMfaCode(user: User, input: string | undefined) {
  const code = (input ?? "").replace(/[\s-]/g, "").toUpperCase();
  if (code === DEMO_CODE) return;
  const left = load().recoveryCodes[user.id] ?? [];
  const i = left.findIndex((c) => c.replace("-", "") === code);
  if (i < 0) throw new HttpError(400, "That code is not right or was already used", "MFA_INVALID_CODE");
  left.splice(i, 1);
}
function newRecoveryCodes(user: User): string[] {
  const part = () => Array.from({ length: 5 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
  const codes = Array.from({ length: 10 }, () => `${part()}-${part()}`);
  load().recoveryCodes[user.id] = [...codes];
  return codes;
}

route("POST", "/auth/login/mfa", ({ body: b }) => {
  const { mfaToken = "", code } = body<{ mfaToken?: string; code?: string }>(b);
  const d = load();
  const user = d.users.find((u) => `demo-mfa-${u.id}` === mfaToken);
  if (!user?.mfa.enabled) throw new HttpError(401, "That took too long. Sign in again.", "MFA_TOKEN_EXPIRED");
  checkMfaCode(user, code);
  const meta = d.staffMeta[user.id];
  if (meta) meta.lastLoginAt = now();
  save();
  setSession(user);
  return json(200, { user });
});

route("POST", "/auth/mfa/setup", ({ body: b }) => {
  const user = requireStaff();
  const { password, code } = body<{ password?: string; code?: string }>(b);
  if (load().passwords[user.id] !== password) throw new HttpError(400, "That password is not right", "WRONG_PASSWORD");
  if (user.mfa.enabled) checkMfaCode(user, code);
  save();
  return json(200, { secret: DEMO_SECRET, otpauthUrl: `otpauth://totp/Parakletus%20Publishing%20(demo):${encodeURIComponent(user.email)}?secret=${DEMO_SECRET}&issuer=Parakletus%20Publishing%20(demo)` });
});

route("POST", "/auth/mfa/enable", ({ body: b }) => {
  const user = requireStaff();
  if (body<{ code?: string }>(b).code?.replace(/\s/g, "") !== DEMO_CODE) throw new HttpError(400, "That code is not right", "MFA_INVALID_CODE");
  user.mfa = { ...user.mfa, enabled: true };
  const recoveryCodes = newRecoveryCodes(user);
  save();
  return json(200, { recoveryCodes });
});

route("POST", "/auth/mfa/recovery-codes", ({ body: b }) => {
  const user = requireStaff();
  if (!user.mfa.enabled) throw new HttpError(400, "That code is not right or was already used", "MFA_INVALID_CODE");
  checkMfaCode(user, body<{ code?: string }>(b).code);
  const recoveryCodes = newRecoveryCodes(user);
  save();
  return json(200, { recoveryCodes });
});

route("POST", "/auth/logout", () => {
  setSession(null);
  return json(204);
});

route("POST", "/auth/refresh", () => (currentUserId() ? json(204) : json(401, { statusCode: 401, message: "No session.", code: "UNAUTHENTICATED" })));

route("GET", "/auth/me", () => json(200, { user: requireUser() }));
route("GET", "/users/me", () => json(200, { user: requireUser() }));

route("PATCH", "/users/me", ({ body: b }) => {
  const user = requireUser();
  const input = body<{ firstName?: string; lastName?: string; phone?: string | null; country?: string | null }>(b);
  const name = (v: unknown, label: string) => {
    const t = typeof v === "string" ? v.trim() : "";
    if (!t || t.length > 100) throw new HttpError(400, `${label} must be 1–100 characters`, "VALIDATION_ERROR");
    return t;
  };
  const optional = (v: unknown, max: number, label: string) => {
    const t = typeof v === "string" ? v.trim() : "";
    if (t.length > max) throw new HttpError(400, `${label} must be at most ${max} characters`, "VALIDATION_ERROR");
    return t || null;
  };
  if (input.firstName !== undefined) user.firstName = name(input.firstName, "firstName");
  if (input.lastName !== undefined) user.lastName = name(input.lastName, "lastName");
  if (input.phone !== undefined) user.phone = optional(input.phone, 30, "phone");
  if (input.country !== undefined) user.country = optional(input.country, 60, "country");
  save();
  return json(200, { user });
});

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
    throw new HttpError(409, "An account with this email already exists. Try signing in or resetting your password.", "EMAIL_IN_USE");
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
    mfa: { enabled: false, required: false },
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
    version: 1,
    contentErasedAt: null,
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
  const user = requireUser();
  const r = findRequest(params[0], user);
  settleScans(r);
  save();
  return json(200, view(r, user));
});

route("PATCH", "/requests/:id", ({ params, body: b }) => {
  const user = requireUser();
  const r = findRequest(params[0], user);
  if (r.status !== "draft") throw new HttpError(409, "Only drafts can be edited.", "NOT_DRAFT");
  const patch = body<{ title?: string; answers?: Record<string, unknown>; deadline?: string | null; version?: number }>(b);
  assertCurrent(r, patch.version);
  r.version++;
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
  if (r.status === "submitted") return json(200, r);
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

for (const method of ["POST", "DELETE"] as const)
  route(method, "/requests/:id/legal-hold", ({ params, body: b }) => {
    const user = requireRole(["legal_officer"]);
    const r = findRequest(params[0], user);
    if (!!r.legalHold === (method === "POST")) throw new HttpError(409, r.legalHold ? "This request is already on hold" : "This request is not on hold", "LEGAL_HOLD_UNCHANGED");
    const reason = body<{ reason?: string }>(b)?.reason?.trim() ?? "";
    if (method === "POST" && reason.length < 5) throw new HttpError(400, "Give the reason", "VALIDATION_ERROR");
    r.legalHold = method === "POST" ? { since: now(), reason } : null;
    r.version++;
    save();
    return json(200, view(r, user));
  });

route("POST", "/requests/:id/status", ({ params, body: b }) => {
  const user = requireStaff();
  const r = findRequest(params[0], user);
  const { status, note, version } = body<{ status?: RequestStatus; note?: string; version?: number }>(b);
  assertCurrent(r, version);
  if (!status || !allowedNextStatuses(r.status, r.statusHistory).includes(status)) {
    throw new HttpError(409, `Can't move from ${r.status} to ${status}.`, "INVALID_TRANSITION");
  }
  if (!movesFor(r, user).includes(status)) throw new HttpError(403, `You cannot move this request to ${status}`, "FORBIDDEN_TRANSITION");
  setStatus(r, status, nameOf(user), note?.trim() || null);
  save();
  return json(200, view(r, user));
});

route("POST", "/requests/:id/milestones", ({ params, body: b }) => {
  const user = requireStaff();
  const r = findRequest(params[0], user);
  const { milestones = [], version } = body<{ milestones?: { title: string; weight: number; dueDate?: string }[]; version?: number }>(b);
  assertCurrent(r, version);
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
  r.version++;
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
  const input = body<{ items?: { description: string; amountKobo: number }[]; paymentPlan?: { label: string; percent: number }[]; validUntil?: string; notes?: string; version?: number }>(b);
  assertCurrent(r, input.version);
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

route("POST", "/agreements/:id/sign-code", ({ params }) => {
  const user = requireUser();
  const r = findAgreement(params[0], user);
  if (r.client.id !== user.id) throw new HttpError(403, "Only the client can sign.", "FORBIDDEN");
  if (r.agreement!.status !== "pending_signature") throw new HttpError(409, "This agreement has already been signed.", "AGREEMENT_NOT_PENDING");
  return json(200, { sentTo: user.email, expiresAt: new Date(Date.now() + 10 * 60_000).toISOString() });
});

// The demo has no server to make a PDF, so its agreements never offer a download.
route("POST", "/agreements/:id/pdf", () => {
  throw new HttpError(503, "PDFs aren't made in the demo.", "PDF_FAILED");
});

route("POST", "/agreements/:id/sign", ({ params, body: b }) => {
  const user = requireUser();
  const r = findAgreement(params[0], user);
  if (r.client.id !== user.id) throw new HttpError(403, "Only the client can sign.", "FORBIDDEN");
  const { fullName, acceptTerms, code } = body<{ fullName?: string; acceptTerms?: boolean; code?: string }>(b);
  if (acceptTerms !== true) throw new HttpError(400, "You need to accept the agreement to sign it.", "VALIDATION_FAILED");
  if (!fullName || fullName.trim().split(/\s+/).length < 2) throw new HttpError(400, "Type your full legal name (first and last name).", "VALIDATION_FAILED");
  const a = r.agreement!;
  if (a.status !== "pending_signature") throw new HttpError(409, "This agreement has already been signed.", "INVALID_STATE");
  if (code !== DEMO_CODE) throw new HttpError(400, "That code is not right", "SIGN_CODE_INVALID");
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
      refundedKobo: 0,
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
  if (!has(requireStaff(), ...OVERVIEW_ROLES)) throw new HttpError(403, "Forbidden.", "FORBIDDEN");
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
    stuckJobs: 0,
    invoicedKobo: invoices.reduce((s, i) => s + i.amountKobo, 0),
    collectedKobo: invoices.reduce((s, i) => s + i.paidKobo - i.refundedKobo, 0),
  });
});

route("GET", "/admin/clients", ({ url }) => {
  if (!has(requireStaff(), ...CLIENTS_ROLES)) throw new HttpError(403, "Forbidden.", "FORBIDDEN");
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

// Staff accounts (Team)
route("GET", "/admin/staff", ({ url }) => {
  const user = requireStaff();
  if (!has(user, "system_admin", "operations_manager", "executive", "auditor")) throw new HttpError(403, "Forbidden.", "FORBIDDEN");
  const d = load();
  const role = url.searchParams.get("role") as User["roles"][number] | null;
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const withSuspended = url.searchParams.get("includeSuspended") === "true";
  const list = d.users
    .filter((u) => isStaff(u))
    .filter((u) => !role || u.roles.includes(role))
    .filter((u) => withSuspended || d.staffMeta[u.id]?.status !== "suspended")
    .filter((u) => !q || `${u.email} ${u.firstName} ${u.lastName}`.toLowerCase().includes(q))
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  return json(200, list.map(staffMember));
});

route("POST", "/admin/staff", ({ body: b }) => {
  requireAdmin();
  const d = load();
  const { email = "", firstName = "", lastName = "", roles } = body<{ email?: string; firstName?: string; lastName?: string; roles?: unknown }>(b);
  const list = checkStaffRoles(roles);
  const clean = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean) || !firstName.trim() || !lastName.trim()) throw new HttpError(400, "Name and a valid email are required", "VALIDATION_ERROR");
  if (d.users.some((u) => u.email.toLowerCase() === clean)) throw new HttpError(409, "An account with that email already exists", "EMAIL_IN_USE");
  d.counters.staff += 1;
  const u: User = {
    id: mockId("usr"),
    reference: `PP-ST-${String(d.counters.staff).padStart(6, "0")}`,
    email: clean,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    phone: null,
    country: null,
    emailVerified: true,
    mfa: { enabled: false, required: false },
    roles: list,
    organisation: null,
    createdAt: now(),
  };
  d.users.push(u);
  d.passwords[u.id] = DEMO_PASSWORD; // demo only: invited staff sign in with the demo password
  d.staffMeta[u.id] = { status: "active", lastLoginAt: null };
  save();
  return json(201, staffMember(u));
});

route("PUT", "/admin/staff/:id/roles", ({ params, body: b }) => {
  const actor = requireAdmin();
  const u = findStaff(params[0], actor);
  const roles = checkStaffRoles(body<{ roles?: unknown }>(b).roles);
  if (u.roles.includes("system_admin") && !roles.includes("system_admin")) assertAnotherAdmin(u.id);
  endAssignments(u.id, u.roles.filter((r) => !roles.includes(r)));
  u.roles = roles;
  save();
  return json(200, staffMember(u));
});

route("POST", "/admin/staff/:id/suspend", ({ params }) => {
  const actor = requireAdmin();
  const u = findStaff(params[0], actor);
  if (u.roles.includes("system_admin")) assertAnotherAdmin(u.id);
  const d = load();
  d.staffMeta[u.id] = { ...(d.staffMeta[u.id] ?? { lastLoginAt: null }), status: "suspended" };
  endAssignments(u.id);
  save();
  return json(200, staffMember(u));
});

route("POST", "/admin/staff/:id/reactivate", ({ params }) => {
  const actor = requireAdmin();
  const u = findStaff(params[0], actor);
  const d = load();
  d.staffMeta[u.id] = { ...(d.staffMeta[u.id] ?? { lastLoginAt: null }), status: "active" };
  save();
  return json(200, staffMember(u));
});

route("POST", "/admin/staff/:id/reset-mfa", ({ params }) => {
  const u = findStaff(params[0], requireAdmin());
  if (!u.mfa.enabled) throw new HttpError(409, "Two-factor sign-in is not on for this person", "MFA_NOT_ENABLED");
  u.mfa = { ...u.mfa, enabled: false };
  delete load().recoveryCodes[u.id];
  save();
  return json(200, staffMember(u));
});

route("POST", "/admin/staff/:id/invite", ({ params }) => {
  findStaff(params[0], requireAdmin());
  return json(204);
});

// Assignments and instalments
route("POST", "/requests/:id/assignments", ({ params, body: b }) => {
  const user = requireStaff();
  if (!has(user, "operations_manager")) throw new HttpError(403, "Only an operations manager can assign.", "FORBIDDEN");
  const r = findRequest(params[0], user);
  if (r.status === "draft" || r.status === "cancelled") throw new HttpError(409, "This request cannot be assigned", "NOT_ASSIGNABLE");
  const { userId, role } = body<{ userId?: string; role?: Assignment["role"] }>(b);
  const target = load().users.find((u) => u.id === userId);
  if (!target || !role || !target.roles.includes(role) || load().staffMeta[target.id]?.status === "suspended") {
    throw new HttpError(400, `That user does not hold the ${role} role`, "INVALID_ASSIGNEE");
  }
  const list = activeAssignments(r);
  if (list.some((a) => a.user.id === target.id && a.role === role)) throw new HttpError(409, "Already assigned", "ALREADY_ASSIGNED");
  const a: Assignment = { id: mockId("asg"), requestId: r.id, user: { id: target.id, name: nameOf(target), email: target.email }, role, assignedAt: now() };
  list.push(a);
  save();
  return json(201, a);
});

route("DELETE", "/assignments/:id", ({ params }) => {
  const user = requireStaff();
  if (!has(user, "operations_manager")) throw new HttpError(403, "Only an operations manager can unassign.", "FORBIDDEN");
  const r = load().requests.find((x) => x.assignments?.some((a) => a.id === params[0]));
  if (!r) throw new HttpError(404, "Assignment not found.", "NOT_FOUND");
  r.assignments = r.assignments!.filter((a) => a.id !== params[0]);
  save();
  return json(204);
});

// Finance: reconciliation, exceptions, exports
route("GET", "/finance/reconciliation", () => {
  requireRole(FINANCE_ROLES);
  const d = load();
  // A check "runs" for a moment, like the real one in the background.
  for (const r of d.reconciliationRuns)
    if (r.status === "running" && Date.now() - new Date(r.startedAt).getTime() > 1500) Object.assign(r, { status: "completed", finishedAt: now() });
  save();
  return json(200, {
    paymentsConfigured: true,
    lastCompletedAt: d.reconciliationRuns.find((r) => r.status === "completed")?.finishedAt ?? null,
    openExceptions: d.paymentExceptions.filter((e) => e.status === "open").length,
    runs: d.reconciliationRuns.slice(0, 14),
  });
});

route("POST", "/finance/reconciliation/runs", () => {
  const user = requireRole(["finance_officer"]);
  const d = load();
  if (d.reconciliationRuns.some((r) => r.status === "running")) throw new HttpError(409, "A check is already running", "RECONCILIATION_RUNNING");
  const paid = d.requests.flatMap((r) => r.invoices).filter((i) => i.paidKobo > 0);
  const platform = { count: paid.length, amountKobo: paid.reduce((s, i) => s + i.paidKobo, 0) };
  const missing = d.paymentExceptions.filter((e) => e.kind === "not_on_platform");
  const run: ReconciliationRun = {
    id: mockId("run"),
    status: "running",
    startedBy: { id: user.id, name: nameOf(user) },
    startedAt: now(),
    finishedAt: null,
    periodFrom: new Date(Date.now() - 7 * 86_400_000).toISOString(),
    periodTo: now(),
    paystack: { count: platform.count + missing.length, amountKobo: platform.amountKobo + missing.reduce((s, e) => s + (e.actualKobo ?? 0), 0) },
    platform,
    other: { count: 0, amountKobo: 0 },
    recoveredCount: 0,
    error: null,
  };
  d.reconciliationRuns.unshift(run);
  save();
  return json(202, run);
});

route("GET", "/finance/payment-exceptions", ({ url }) => {
  requireRole(FINANCE_ROLES);
  const status = url.searchParams.get("status");
  return json(200, load().paymentExceptions.filter((e) => !status || e.status === status));
});

route("POST", "/finance/payment-exceptions/:id/resolve", ({ params, body: b }) => {
  const user = requireRole(["finance_officer"]);
  const e = load().paymentExceptions.find((x) => x.id === params[0]);
  if (!e) throw new HttpError(404, "Payment exception not found", "NOT_FOUND");
  const note = body<{ note?: string }>(b).note?.trim() ?? "";
  if (note.length < 5) throw new HttpError(400, "Say what was done", "VALIDATION_ERROR");
  if (e.status === "resolved") throw new HttpError(409, "This has already been resolved", "EXCEPTION_RESOLVED");
  Object.assign(e, { status: "resolved", resolvedAt: now(), resolvedBy: { id: user.id, name: nameOf(user) }, resolutionNote: note });
  save();
  return json(200, e);
});

/** The demo's files have fewer columns than the real ones. */
route("GET", "/finance/exports/:report", ({ params, url }) => {
  requireRole(EXPORT_ROLES);
  const [from, to] = [url.searchParams.get("from") ?? "", url.searchParams.get("to") ?? ""];
  if (!from || !to || to < from) throw new HttpError(400, "The end date is before the start date", "INVALID_PERIOD");
  const d = load();
  const naira = (kobo: number) => (kobo / 100).toFixed(2);
  const cell = (v: string) => `"${(/^\s*[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const report = params[0];
  const invoices = d.requests.flatMap((r) => r.invoices.map((i) => ({ r, i })));
  const inPeriod = (iso: string) => isoToLagosDate(iso) >= from && isoToLagosDate(iso) <= to;
  let rows: string[][];
  if (report === "refunds") {
    rows = [["Requested", "Refund", "Status", "Amount", "Client", "Invoice"], ...d.refunds.filter((x) => inPeriod(x.requestedAt)).map((x) => [isoToLagosDate(x.requestedAt), x.reference, x.status, naira(x.amountKobo), x.client.name, x.invoice.reference])];
  } else if (["ledger", "invoices", "payments"].includes(report)) {
    const wanted = invoices.filter(({ i }) => inPeriod(i.issuedAt) && (report !== "payments" || i.paidKobo > 0));
    rows = [["Issued", "Invoice", "Client", "Request", "Status", "Amount", "Paid"], ...wanted.map(({ r, i }) => [isoToLagosDate(i.issuedAt), i.reference, r.client.name, r.reference, i.status, naira(i.amountKobo), naira(i.paidKobo)])];
  } else throw new HttpError(400, "Unknown report", "VALIDATION_ERROR");
  return new Response(`\uFEFF${rows.map((r) => `${r.map(cell).join(",")}\r\n`).join("")}`, {
    status: 200,
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="parakletus-${report}-${from}-to-${to}.csv"` },
  });
});

// Refunds
route("GET", "/refunds", ({ url }) => {
  requireRole(REFUND_ROLES);
  const status = url.searchParams.get("status");
  const requestId = url.searchParams.get("requestId");
  return json(200, [...load().refunds].reverse().filter((x) => (!status || x.status === status) && (!requestId || x.request.id === requestId)));
});

route("POST", "/payments/:id/refunds", ({ params, body: b }) => {
  const user = requireRole(["finance_officer", "operations_manager"]);
  const { amountKobo = 0, reason = "" } = body<{ amountKobo?: number; reason?: string }>(b);
  const d = load();
  const r = d.requests.find((x) => refundablePayments(x).some((p) => p.id === params[0]));
  const payment = r && refundablePayments(r).find((p) => p.id === params[0]);
  if (!r || !payment) throw new HttpError(404, "Payment not found", "NOT_FOUND");
  if (!Number.isInteger(amountKobo) || amountKobo <= 0 || reason.trim().length < 5) throw new HttpError(400, "An amount and a reason are required", "VALIDATION_ERROR");
  if (amountKobo > payment.refundableKobo) throw new HttpError(409, "That is more than can be refunded on this payment", "OVER_REFUND");
  const refund: Refund = {
    id: mockId("rf"),
    reference: `PP-RF-${new Date().getFullYear()}-${String(d.refunds.length + 1).padStart(6, "0")}`,
    status: "requested",
    amountKobo,
    currency: "NGN",
    reason: reason.trim(),
    request: { id: r.id, reference: r.reference, title: r.title },
    invoice: payment.invoice,
    payment: { id: payment.id, reference: payment.reference, amountKobo: payment.amountKobo },
    client: r.client,
    requestedBy: { id: user.id, name: nameOf(user) },
    requestedAt: now(),
    decidedBy: null,
    decidedAt: null,
    decisionNote: null,
    completedBy: null,
    completedAt: null,
    providerRefundId: null,
  };
  d.refunds.push(refund);
  save();
  return json(201, refund);
});

for (const decision of ["approve", "reject"] as const) {
  route("POST", `/refunds/:id/${decision}`, ({ params, body: b }) => {
    const user = requireRole(["finance_officer", "executive"]);
    const x = refundFor(params[0]);
    const note = body<{ note?: string }>(b).note?.trim() || null;
    if (decision === "reject" && !note) throw new HttpError(400, "Say why the refund is rejected", "NOTE_REQUIRED");
    if (x.status !== "requested") throw new HttpError(409, `This refund is already ${x.status}`, "REFUND_NOT_PENDING");
    if (x.requestedBy.id === user.id) throw new HttpError(403, "Someone other than the person who asked for this refund must decide it", "SELF_APPROVAL");
    Object.assign(x, { status: decision === "approve" ? "approved" : "rejected", decidedBy: { id: user.id, name: nameOf(user) }, decidedAt: now(), decisionNote: note });
    save();
    return json(200, x);
  });
}

route("POST", "/refunds/:id/complete", ({ params, body: b }) => {
  const user = requireRole(["finance_officer"]);
  const x = refundFor(params[0]);
  const providerRefundId = body<{ providerRefundId?: string }>(b).providerRefundId?.trim() ?? "";
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(providerRefundId)) throw new HttpError(400, "Enter the Paystack refund ID", "VALIDATION_ERROR");
  if (x.status !== "approved") throw new HttpError(409, "This refund is not approved", "REFUND_NOT_APPROVED");
  if (load().refunds.some((y) => y.providerRefundId === providerRefundId)) throw new HttpError(409, "That Paystack refund is already recorded", "PROVIDER_REFUND_ID_USED");
  Object.assign(x, { status: "completed", providerRefundId, completedBy: { id: user.id, name: nameOf(user) }, completedAt: now() });
  const inv = load().requests.flatMap((r) => r.invoices).find((i) => i.id === x.invoice.id);
  if (inv) {
    inv.refundedKobo += x.amountKobo;
    if (inv.refundedKobo >= inv.paidKobo) inv.status = "refunded";
  }
  save();
  return json(200, x);
});

route("POST", "/refunds/:id/cancel", ({ params }) => {
  const user = requireRole(["finance_officer", "operations_manager"]);
  const x = refundFor(params[0]);
  if (x.status !== "requested" && x.status !== "approved") throw new HttpError(409, `This refund is already ${x.status}`, "REFUND_CLOSED");
  if (x.requestedBy.id !== user.id && !has(user, "finance_officer")) throw new HttpError(403, "Only the person who asked for this refund, or finance, can cancel it", "FORBIDDEN");
  x.status = "cancelled";
  save();
  return json(200, x);
});

route("POST", "/requests/:id/invoices/next", ({ params }) => {
  const user = requireStaff();
  if (!has(user, "finance_officer")) throw new HttpError(403, "Only finance can issue invoices.", "FORBIDDEN");
  const r = findRequest(params[0], user);
  const q = r.quotations.find((x) => x.status === "accepted");
  if (!r.agreement || r.agreement.status === "pending_signature" || !q) throw new HttpError(409, "There is no signed agreement for this request", "NO_AGREEMENT");
  const steps = splitByPlan(q.totalKobo, q.paymentPlan);
  const index = r.invoices.filter((i) => i.status !== "void").length;
  const step = steps[index];
  if (!step) throw new HttpError(409, "Every instalment of this plan has already been invoiced", "PLAN_COMPLETE");
  const invoice: Invoice = {
    id: mockId("inv"),
    reference: `${r.reference.replace("PP-", "PP-INV-")}-${index + 1}`,
    status: "issued",
    label: `${step.label} (${step.percent}%) — instalment ${index + 1} of ${steps.length}`,
    amountKobo: step.amountKobo,
    paidKobo: 0,
    refundedKobo: 0,
    currency: "NGN",
    dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString(),
    issuedAt: now(),
  };
  r.invoices.push(invoice);
  save();
  return json(201, invoice);
});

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

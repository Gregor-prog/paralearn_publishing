import type { ApiErrorBody } from "./types";

export const API_BASE = "/api/v1";
export const MOCK_MODE = process.env.NEXT_PUBLIC_API_MOCK === "1";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }

  static fromBody(status: number, body: Partial<ApiErrorBody> | null): ApiError {
    const raw = body?.message;
    const message = Array.isArray(raw) ? raw.join(". ") : raw || defaultMessage(status);
    return new ApiError(status, message, body?.code);
  }
}

function defaultMessage(status: number): string {
  if (status === 0) return "We couldn't reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has ended. Please sign in again.";
  if (status === 403) return "You don't have access to this.";
  if (status === 404) return "We couldn't find that.";
  if (status === 413) return "That file is too large.";
  if (status === 429) return "Too many attempts. Please wait a minute and try again.";
  if (status === 501) return "This isn't available yet.";
  if (status >= 500) return "Something went wrong on our side. Please try again shortly.";
  return "That didn't work. Please check and try again.";
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  /**
   * "required" (default): on a 401 we refresh once, retry, then send the person to /login?next=.
   * "optional": on a 401 we refresh once, retry, then throw (for public pages that peek at the session).
   * "none": never refresh (login, register, refresh itself).
   */
  auth?: "required" | "optional" | "none";
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

let refreshing: Promise<boolean> | null = null;

/** POST /auth/refresh, de-duplicated so parallel 401s share one refresh. */
async function refreshSession(): Promise<boolean> {
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await transport("POST", buildUrl("/auth/refresh"), undefined);
        return res.ok;
      } catch {
        return false;
      } finally {
        setTimeout(() => (refreshing = null), 0);
      }
    })();
  }
  return refreshing;
}

export function loginUrl(next?: string): string {
  const target =
    next ?? (typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "/portal");
  return `/login?next=${encodeURIComponent(target)}`;
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (window.location.pathname === "/login") return;
  window.location.assign(loginUrl());
}

type Transport = (method: string, url: string, body: unknown, signal?: AbortSignal) => Promise<Response>;

let mockTransport: Transport | null = null;

async function transport(method: string, url: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  if (MOCK_MODE) {
    if (!mockTransport) {
      const mod = await import("./mock/server");
      mockTransport = mod.mockFetch;
    }
    return mockTransport(method, url, body, signal);
  }
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  return fetch(url, {
    method,
    credentials: "include",
    headers: body === undefined || isForm ? { accept: "application/json" } : { accept: "application/json", "content-type": "application/json" },
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    signal,
  });
}

/** Sends a request, refreshing the session once if it has run out. Throws ApiError unless it succeeds. */
async function request(path: string, opts: RequestOptions): Promise<Response> {
  const method = opts.method ?? "GET";
  const auth = opts.auth ?? "required";
  const url = buildUrl(path, opts.query);

  const send = async () => {
    try {
      return await transport(method, url, opts.body, opts.signal);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") throw err;
      throw new ApiError(0, defaultMessage(0), "NETWORK_ERROR");
    }
  };

  let res = await send();
  if (res.status === 401 && auth !== "none") {
    const ok = await refreshSession();
    if (ok) res = await send();
    if (res.status === 401) {
      if (auth === "required") redirectToLogin();
      throw ApiError.fromBody(401, (await readJson(res)) as Partial<ApiErrorBody> | null);
    }
  }

  if (!res.ok) throw ApiError.fromBody(res.status, (await readJson(res)) as Partial<ApiErrorBody> | null);
  return res;
}

export async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const res = await request(path, opts);
  if (res.status === 204) return undefined as T;
  return (await readJson(res)) as T;
}

/** Saves a generated file, under the name the server gives it. Unlike a plain link, a refusal is shown on the page. */
export async function apiDownload(path: string, query?: RequestOptions["query"]): Promise<void> {
  const res = await request(path, { query });
  const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "download";
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function readJson(res: Response): Promise<unknown> {
  const text = await res.text().catch(() => "");
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Where the browser should go to download an attachment. */
export function attachmentDownloadUrl(id: string): string {
  return `${API_BASE}/attachments/${encodeURIComponent(id)}/download`;
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return "Something went wrong. Please try again.";
}

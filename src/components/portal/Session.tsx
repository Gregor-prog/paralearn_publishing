"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api/endpoints";
import { ApiError, errorMessage, loginUrl } from "@/lib/api/client";
import type { User } from "@/lib/api/types";

interface SessionValue {
  user: User;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}

export async function signOutEverywhere() {
  try {
    await api.auth.logout();
  } catch {
    /* the cookies are cleared server-side either way */
  }
  window.location.assign("/login?signedOut=1");
}

/**
 * Loads the signed-in user (GET /auth/me) for the portal and staff areas. A 401 is handled by the
 * API client (refresh once, then /login?next=). Renders `fallback` until the user is known.
 */
export function SessionProvider({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      api.auth.me().then(
        ({ user }) => {
          setUser(user);
          setError(null);
        },
        (err) => {
          if (err instanceof ApiError && err.status === 401) return; // the client is redirecting to /login
          setError(errorMessage(err));
        },
      ),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = useCallback(async () => {
    setError(null);
    await load();
  }, [load]);

  if (error) {
    return (
      <div className="wrap" style={{ padding: "96px var(--gutter)" }}>
        <p className="form-note form-note--error" role="alert">
          {error}
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
          <button type="button" className="btn btn--primary" onClick={() => void refresh()}>
            Try again
          </button>
          <a className="btn btn--ghost" href={loginUrl()}>
            Sign in again
          </a>
        </div>
      </div>
    );
  }
  if (!user) return <>{fallback}</>;
  return <SessionContext.Provider value={{ user, refresh, signOut: signOutEverywhere }}>{children}</SessionContext.Provider>;
}

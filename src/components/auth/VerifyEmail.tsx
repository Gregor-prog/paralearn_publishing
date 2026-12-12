"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { Loading } from "@/components/ui/bits";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";

export default function VerifyEmail() {
  const token = useSearchParams().get("token") ?? "";
  const [state, setState] = useState<{ status: "working" | "ok" | "error"; message?: string; email?: string }>(
    token ? { status: "working" } : { status: "error", message: "This link is missing its verification code. Open the link from your email again, or request a new one." },
  );
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true; // tokens are single-use; don't post twice in StrictMode
    api.auth.verifyEmail(token).then(
      ({ user }) => setState({ status: "ok", email: user.email }),
      (err) => setState({ status: "error", message: errorMessage(err) }),
    );
  }, [token]);

  if (state.status === "working") {
    return (
      <>
        <h1>Verifying your email…</h1>
        <Loading lines={2} label="Verifying" />
      </>
    );
  }

  if (state.status === "ok") {
    return (
      <div role="status">
        <h1>Email verified</h1>
        <p className="muted">Your account is active. Sign in to send requests and follow your projects.</p>
        <p className="form-note form-note--info" style={{ marginBottom: 24 }}>
          Started a request before registering? Go back to the tab where you began it and sign in there, so your answers come with you.
        </p>
        <Link href={`/login?verified=1${state.email ? `&email=${encodeURIComponent(state.email)}` : ""}`} className="btn btn--primary">
          Sign in <Arrow />
        </Link>
      </div>
    );
  }

  return (
    <div role="alert">
      <h1>We couldn&apos;t verify that link</h1>
      <p className="form-note form-note--error" style={{ marginBottom: 24 }}>
        {state.message} Links expire, and each one works only once.
      </p>
      <Link href="/resend-verification" className="btn btn--primary">
        Send a new link <Arrow />
      </Link>
      <p className="auth__alt">
        Already verified? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}

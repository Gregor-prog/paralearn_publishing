"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/ui/fields";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import { EMAIL_RE } from "@/lib/nav";
import MockEmailLink from "./MockEmailLink";

/** Resend-verification and forgot-password: both always succeed (no account enumeration). */
export default function EmailOnlyForm({ kind }: { kind: "verify" | "reset" }) {
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const emailErr = touched && !EMAIL_RE.test(email.trim()) ? "Enter a valid email address." : null;
  const copy =
    kind === "verify"
      ? { title: "Resend verification email", lede: "Enter the email you registered with and we'll send a fresh link.", button: "Send link", done: "If there's an unverified account for that address, a new verification link is on its way." }
      : { title: "Reset your password", lede: "Enter your account email. We'll send a link to choose a new password.", button: "Send reset link", done: "If there's an account for that address, a reset link is on its way. It expires after a short time." };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!EMAIL_RE.test(email.trim())) return;
    setBusy(true);
    try {
      const addr = email.trim().toLowerCase();
      if (kind === "verify") await api.auth.resendVerification(addr);
      else await api.auth.forgotPassword(addr);
      setSentTo(addr);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <div role="status">
        <h1>Check your email</h1>
        <p className="muted">{copy.done}</p>
        <MockEmailLink email={sentTo} kind={kind} />
        <p className="auth__alt">
          <Link href={`/login?email=${encodeURIComponent(sentTo)}`}>Back to sign in</Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <h1>{copy.title}</h1>
      <p className="muted">{copy.lede}</p>
      <form className="auth__form" onSubmit={submit} noValidate>
        <TextField label="Email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={emailErr} />
        {error && (
          <p className="form-note form-note--error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Sending…" : copy.button} {!busy && <Arrow />}
        </button>
      </form>
      <p className="auth__alt">
        Remembered it? <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}

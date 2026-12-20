"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PasswordField, TextField } from "@/components/ui/fields";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { ApiError, MOCK_MODE, errorMessage } from "@/lib/api/client";
import { isStaff } from "@/lib/status";
import { EMAIL_RE, safeNext } from "@/lib/nav";
import { DEMO_ADMIN_EMAIL, DEMO_CLIENT_EMAIL, DEMO_PASSWORD, DEMO_QA_EMAIL, DEMO_STAFF_EMAIL } from "@/lib/api/mock/demo";

export default function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; unverified?: boolean } | null>(null);

  const emailErr = touched && !EMAIL_RE.test(email.trim()) ? "Enter the email address you registered with." : null;
  const pwErr = touched && !password ? "Enter your password." : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!EMAIL_RE.test(email.trim()) || !password) return;
    setBusy(true);
    try {
      const { user } = await api.auth.login(email.trim(), password);
      window.location.assign(next || (isStaff(user) ? "/staff" : "/portal"));
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        setError({ message: "Your email address isn't verified yet. Use the link we emailed you, or send a new one.", unverified: true });
      } else if (err instanceof ApiError && err.status === 401) {
        setError({ message: "That email and password don't match an account. Check them and try again." });
      } else {
        setError({ message: errorMessage(err) });
      }
    }
  };

  const fillDemo = (who: "client" | "staff" | "qa" | "admin") => {
    setEmail({ client: DEMO_CLIENT_EMAIL, staff: DEMO_STAFF_EMAIL, qa: DEMO_QA_EMAIL, admin: DEMO_ADMIN_EMAIL }[who]);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  const notice =
    params.get("signedOut") ? "You've signed out." :
    params.get("verified") ? "Email verified. You can sign in now." :
    params.get("reset") ? "Password updated. Sign in with your new password." :
    next.startsWith("/request") ? "Sign in to send your request. Your answers are saved." :
    next ? "Please sign in to continue." : null;

  return (
    <>
      <h1>Sign in</h1>
      <p className="muted">To your Parakletus account: requests, quotations, invoices and messages.</p>

      {notice && (
        <p className="form-note form-note--ok" role="status" style={{ marginBottom: 20 }}>
          {notice}
        </p>
      )}

      <form className="auth__form" onSubmit={submit} noValidate>
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={emailErr} />
        <PasswordField label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={pwErr} />
        <div style={{ marginTop: -8 }}>
          <Link href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`} className="text-link" style={{ fontSize: "0.875rem" }}>
            Forgot your password?
          </Link>
        </div>

        {error && (
          <div className="form-note form-note--error" role="alert" style={{ display: "block" }}>
            {error.message}{" "}
            {error.unverified && (
              <Link href={`/resend-verification?email=${encodeURIComponent(email.trim())}`} className="text-link">
                Resend verification email
              </Link>
            )}
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"} {!busy && <Arrow />}
        </button>
      </form>

      {MOCK_MODE && (
        <div className="form-note form-note--info" style={{ display: "block", marginTop: 24 }}>
          <strong>Demo accounts</strong> (password <code>{DEMO_PASSWORD}</code>):
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            <button type="button" className="btn btn--ghost" onClick={() => fillDemo("client")}>
              Use demo client
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => fillDemo("staff")}>
              Use demo staff
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => fillDemo("qa")}>
              Use demo QA reviewer
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => fillDemo("admin")}>
              Use demo admin
            </button>
          </div>
        </div>
      )}

      <p className="auth__alt">
        New here?{" "}
        <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link>
      </p>
    </>
  );
}

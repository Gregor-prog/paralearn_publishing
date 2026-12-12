"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PasswordField } from "@/components/ui/fields";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";

export default function ResetPassword() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pwErr = touched && password.length < 10 ? "Use at least 10 characters." : null;
  const confirmErr = touched && confirm !== password ? "The passwords don't match." : null;

  if (!token) {
    return (
      <div role="alert">
        <h1>This reset link is incomplete</h1>
        <p className="form-note form-note--error" style={{ marginBottom: 24 }}>
          Open the link from your email again, or ask for a new one.
        </p>
        <Link href="/forgot-password" className="btn btn--primary">
          Send a new link <Arrow />
        </Link>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (password.length < 10 || confirm !== password) return;
    setBusy(true);
    try {
      await api.auth.resetPassword(token, password);
      window.location.assign("/login?reset=1");
    } catch (err) {
      setBusy(false);
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <h1>Choose a new password</h1>
      <p className="muted">You&apos;ll be signed out on other devices.</p>
      <form className="auth__form" onSubmit={submit} noValidate>
        <PasswordField label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={pwErr} help="At least 10 characters." />
        <PasswordField label="Confirm new password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={confirmErr} />
        {error && (
          <div className="form-note form-note--error" role="alert" style={{ display: "block" }}>
            {error} <Link href="/forgot-password" className="text-link">Get a new link</Link>
          </div>
        )}
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Saving…" : "Save new password"} {!busy && <Arrow />}
        </button>
      </form>
    </>
  );
}

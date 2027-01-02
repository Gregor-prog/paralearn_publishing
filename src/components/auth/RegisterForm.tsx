"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PasswordField, TextField } from "@/components/ui/fields";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { ApiError, MOCK_MODE, errorMessage } from "@/lib/api/client";
import type { AccountType } from "@/lib/api/types";
import { EMAIL_RE, safeNext } from "@/lib/nav";
import { tellTeamAboutSignUp } from "@/lib/team-email";
import MockEmailLink from "./MockEmailLink";

type Form = {
  accountType: AccountType;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  organisationName: string;
  password: string;
  confirm: string;
  agree: boolean;
};

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (!f.firstName.trim()) e.firstName = "Enter your first name.";
  if (!f.lastName.trim()) e.lastName = "Enter your last name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid email address. We'll send a link to verify it.";
  if (f.phone.trim() && !/^\+?[\d\s()-]{7,20}$/.test(f.phone.trim())) e.phone = "Use digits only, e.g. +234 803 000 0000.";
  if (f.accountType === "institution" && !f.organisationName.trim()) e.organisationName = "Enter the institution's name.";
  if (f.password.length < 10) e.password = "Use at least 10 characters.";
  if (f.confirm !== f.password) e.confirm = "The passwords don't match.";
  if (!f.agree) e.agree = "You need to accept the terms and privacy notice to create an account.";
  return e;
}

export default function RegisterForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [form, setForm] = useState<Form>({
    accountType: params.get("type") === "institution" ? "institution" : "individual",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    country: "Nigeria",
    organisationName: "",
    password: "",
    confirm: "",
    agree: false,
  });
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const errors = touched ? validate(form) : {};
  const set = <K extends keyof Form>(k: K) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (Object.keys(validate(form)).length) return;
    setBusy(true);
    try {
      await api.auth.register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim() || undefined,
        country: form.country.trim() || undefined,
        accountType: form.accountType,
        organisationName: form.accountType === "institution" ? form.organisationName.trim() : undefined,
      });
      tellTeamAboutSignUp({
        name: `${form.firstName.trim()} ${form.lastName.trim()}`,
        email: form.email.trim().toLowerCase(),
        country: form.country.trim(),
        organisation: form.accountType === "institution" ? form.organisationName.trim() : undefined,
      });
      setDone(form.email.trim().toLowerCase());
    } catch (err) {
      setError(err instanceof ApiError && err.code === "EMAIL_IN_USE" ? "An account with this email already exists. Sign in, or reset your password." : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div role="status">
        <h1>Check your email</h1>
        <p className="muted">
          We&apos;ve sent a verification link to <strong>{done}</strong>. Open it on this device to activate your account, then sign in.
        </p>
        {next.startsWith("/request") && (
          <p className="form-note form-note--ok">Your request is saved in this browser. You&apos;ll be taken back to it after you sign in.</p>
        )}
        <MockEmailLink email={done} kind="verify" />
        <p className="auth__alt">
          Nothing arrived after a few minutes? Check spam, or{" "}
          <Link href={`/resend-verification?email=${encodeURIComponent(done)}`}>send a new link</Link>.
          <br />
          Already verified? <Link href={`/login?email=${encodeURIComponent(done)}${next ? `&next=${encodeURIComponent(next)}` : ""}`}>Sign in</Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <h1>Create an account</h1>
      <p className="muted">For authors, researchers and institutions. It takes a minute, and you can save requests as drafts.</p>

      <form className="auth__form" onSubmit={submit} noValidate>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="sr-only">Account type</legend>
          <div className="segmented">
            <label>
              <input type="radio" name="accountType" value="individual" checked={form.accountType === "individual"} onChange={() => setForm((f) => ({ ...f, accountType: "individual" }))} />
              <strong>Individual</strong>
              <span>Author, student or researcher</span>
            </label>
            <label>
              <input type="radio" name="accountType" value="institution" checked={form.accountType === "institution"} onChange={() => setForm((f) => ({ ...f, accountType: "institution" }))} />
              <strong>Institution</strong>
              <span>University, library or journal</span>
            </label>
          </div>
        </fieldset>

        {form.accountType === "institution" && (
          <TextField label="Institution name" autoComplete="organization" value={form.organisationName} onChange={set("organisationName")} error={errors.organisationName} help="You'll be the account administrator and can invite colleagues later." />
        )}

        <div className="form-grid" style={{ gap: 20 }}>
          <TextField label="First name" autoComplete="given-name" value={form.firstName} onChange={set("firstName")} error={errors.firstName} />
          <TextField label="Last name" autoComplete="family-name" value={form.lastName} onChange={set("lastName")} error={errors.lastName} />
        </div>
        <TextField label={form.accountType === "institution" ? "Your work email" : "Email"} type="email" inputMode="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <div className="form-grid" style={{ gap: 20 }}>
          <TextField label="Phone" optional type="tel" inputMode="tel" autoComplete="tel" placeholder="+234…" value={form.phone} onChange={set("phone")} error={errors.phone} />
          <TextField label="Country" optional autoComplete="country-name" value={form.country} onChange={set("country")} />
        </div>
        <PasswordField label="Password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} help="At least 10 characters. A short sentence is easy to remember." />
        <PasswordField label="Confirm password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />

        <div>
          <label className="check" style={{ borderTop: 0 }}>
            <input type="checkbox" checked={form.agree} onChange={(e) => setForm((f) => ({ ...f, agree: e.target.checked }))} aria-invalid={errors.agree ? true : undefined} aria-describedby={errors.agree ? "agree-err" : undefined} />
            <span>
              I accept the <Link href="/policies/terms" target="_blank">platform terms</Link> and have read the{" "}
              <Link href="/policies/privacy" target="_blank">privacy notice</Link>.
            </span>
          </label>
          {errors.agree && (
            <span id="agree-err" className="field-error">
              {errors.agree}
            </span>
          )}
        </div>

        {error && (
          <p className="form-note form-note--error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Creating your account…" : "Create account"} {!busy && <Arrow />}
        </button>
      </form>

      {MOCK_MODE && (
        <p className="form-note form-note--info" style={{ marginTop: 20 }}>
          Demo mode: the account is stored in this browser and the verification email is shown on screen.
        </p>
      )}

      <p className="auth__alt">
        Already have an account? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Sign in</Link>
      </p>
    </>
  );
}

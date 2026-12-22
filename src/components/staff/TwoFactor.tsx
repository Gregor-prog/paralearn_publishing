"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AppTitle } from "@/components/ui/bits";
import { PasswordField, TextField } from "@/components/ui/fields";
import { useSession } from "@/components/portal/Session";
import { api } from "@/lib/api/endpoints";
import { ApiError, MOCK_MODE, errorMessage } from "@/lib/api/client";

type Step =
  | { at: "password" }
  | { at: "scan"; secret: string; otpauthUrl: string }
  | { at: "codes"; codes: string[]; renewed: boolean };

const codeInput = { inputMode: "numeric" as const, autoComplete: "one-time-code", maxLength: 7 };
const isCode = (v: string) => /^\d{6}$/.test(v.replace(/\s/g, ""));

function DemoHint() {
  if (!MOCK_MODE) return null;
  return (
    <p className="form-note form-note--info" style={{ margin: 0 }}>
      Demo: no phone needed. The code is always 123456.
    </p>
  );
}

function Failure({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
      {message}
    </p>
  );
}

/** Shown once. The person has to say they kept them before moving on. */
function RecoveryCodes({ codes, renewed, onDone }: { codes: string[]; renewed: boolean; onDone: () => void }) {
  const [kept, setKept] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codes.join("\n"));
      setCopied("Copied.");
    } catch {
      setCopied("Couldn't copy. Select the codes and copy them yourself.");
    }
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h3 ref={heading} tabIndex={-1} style={{ margin: "0 0 6px", outline: "none" }}>
          Save your recovery codes
        </h3>
        <p className="muted" style={{ margin: 0, maxWidth: "60ch" }}>
          {renewed ? "Your old codes no longer work. " : "Two-factor sign-in is on. "}
          If you lose your phone, each code lets you sign in once. We won&apos;t show them again.
        </p>
      </div>
      <ul className="recovery-codes" aria-label="Recovery codes">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="btn btn--ghost" onClick={() => void copy()}>
          Copy codes
        </button>
        <span role="status" className="faint">
          {copied}
        </span>
      </div>
      <label style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}>
        <input type="checkbox" checked={kept} onChange={(e) => setKept(e.target.checked)} />
        I&apos;ve saved these somewhere safe
      </label>
      <div>
        <button type="button" className="btn btn--primary" disabled={!kept} onClick={onDone}>
          Done
        </button>
      </div>
    </div>
  );
}

/** Password → scan → code → recovery codes. Also used to move to a new phone. */
function Setup({ replacing, onDone, onCancel }: { replacing: boolean; onDone: () => void; onCancel?: () => void }) {
  const [step, setStep] = useState<Step>({ at: "password" });
  const [password, setPassword] = useState("");
  const [current, setCurrent] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<{ password?: string; current?: string; code?: string }>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const start = async (e: FormEvent) => {
    e.preventDefault();
    const found = {
      password: password ? undefined : "Enter your password.",
      current: replacing && !current.trim() ? "Enter a code from your current app, or a recovery code." : undefined,
    };
    setErrors(found);
    setFailure(null);
    if (found.password || found.current) return;
    setBusy(true);
    try {
      const r = await api.auth.mfaSetup(password, replacing ? current.trim() : undefined);
      setPassword("");
      setCurrent("");
      setStep({ at: "scan", ...r });
    } catch (err) {
      if (err instanceof ApiError && err.code === "WRONG_PASSWORD") setErrors({ password: "That password isn't right." });
      else if (err instanceof ApiError && err.code === "MFA_INVALID_CODE") setErrors({ current: "That code isn't right or was already used." });
      else setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (e: FormEvent) => {
    e.preventDefault();
    setFailure(null);
    if (!isCode(code)) return setErrors({ code: "Enter the six digits from the app." });
    setBusy(true);
    try {
      const { recoveryCodes } = await api.auth.mfaEnable(code);
      setStep({ at: "codes", codes: recoveryCodes, renewed: false });
    } catch (err) {
      if (err instanceof ApiError && err.code === "MFA_INVALID_CODE")
        setErrors({ code: "That code isn't right. Check your phone's time is set automatically, then use the newest code." });
      else setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const cancel = onCancel && (
    <button type="button" className="btn btn--ghost" disabled={busy} onClick={onCancel}>
      Cancel
    </button>
  );

  if (step.at === "codes") return <RecoveryCodes codes={step.codes} renewed={step.renewed} onDone={onDone} />;

  if (step.at === "scan")
    return (
      <form onSubmit={confirm} noValidate style={{ display: "grid", gap: 20 }}>
        <p style={{ margin: 0, maxWidth: "60ch" }}>
          Open an authenticator app on your phone (Google Authenticator, Microsoft Authenticator or similar), add an account and scan this code.
        </p>
        <div className="qr">
          <QRCodeSVG value={step.otpauthUrl} size={184} marginSize={2} title="QR code for your authenticator app" />
          <div>
            <p className="field-help" style={{ margin: "0 0 6px" }}>
              Can&apos;t scan? Enter this key by hand:
            </p>
            <code className="qr__key">{step.secret.match(/.{1,4}/g)?.join(" ")}</code>
          </div>
        </div>
        <TextField
          label="Code from the app"
          help="Six digits. It changes every 30 seconds."
          value={code}
          error={errors.code}
          onChange={(e) => {
            setCode(e.target.value);
            setErrors({});
          }}
          style={{ maxWidth: 200 }}
          {...codeInput}
        />
        <DemoHint />
        <Failure message={failure} />
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? "Checking…" : "Turn on"}
          </button>
          {cancel}
        </div>
      </form>
    );

  return (
    <form onSubmit={start} noValidate style={{ display: "grid", gap: 16, maxWidth: 420 }}>
      <PasswordField
        label="Your password"
        autoComplete="current-password"
        value={password}
        error={errors.password}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrors((x) => ({ ...x, password: undefined }));
        }}
      />
      {replacing && (
        <TextField
          label="Current code"
          help="From the app you use now, or a recovery code."
          autoComplete="one-time-code"
          value={current}
          error={errors.current}
          onChange={(e) => {
            setCurrent(e.target.value);
            setErrors((x) => ({ ...x, current: undefined }));
          }}
        />
      )}
      {replacing && <DemoHint />}
      <Failure message={failure} />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Checking…" : "Continue"}
        </button>
        {cancel}
      </div>
    </form>
  );
}

function RenewCodes({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (codes) return <RecoveryCodes codes={codes} renewed onDone={onDone} />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isCode(code)) return setError("Enter the six digits from the app.");
    setBusy(true);
    setError(null);
    try {
      setCodes((await api.auth.mfaRecoveryCodes(code)).recoveryCodes);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 16, maxWidth: 420 }}>
      <TextField label="Code from the app" help="Your old recovery codes stop working." value={code} error={error} onChange={(e) => { setCode(e.target.value); setError(null); }} {...codeInput} />
      <DemoHint />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Checking…" : "Get new codes"}
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Profile section for staff. */
export function TwoFactorPanel() {
  const { user, refresh } = useSession();
  const [mode, setMode] = useState<"idle" | "setup" | "renew">("idle");
  const on = user.mfa.enabled;
  const done = async () => {
    await refresh();
    setMode("idle");
  };
  return (
    <section className="panel" aria-labelledby="pr-2fa">
      <div className="panel__head">
        <h2 id="pr-2fa">Two-factor sign-in</h2>
      </div>
      {mode === "idle" && (
        <>
          <p style={{ marginTop: 0, maxWidth: "60ch" }}>
            {on
              ? "On. You enter a code from your authenticator app each time you sign in."
              : "Off. Add a code from your phone to your password, so a stolen password isn't enough to get in."}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <button type="button" className={`btn ${on ? "btn--ghost" : "btn--primary"}`} onClick={() => setMode("setup")}>
              {on ? "Use a different phone" : "Set up two-factor sign-in"}
            </button>
            {on && (
              <button type="button" className="btn btn--ghost" onClick={() => setMode("renew")}>
                New recovery codes
              </button>
            )}
          </div>
        </>
      )}
      {mode === "setup" && <Setup replacing={on} onDone={() => void done()} onCancel={() => setMode("idle")} />}
      {mode === "renew" && <RenewCodes onDone={() => setMode("idle")} onCancel={() => setMode("idle")} />}
    </section>
  );
}

/** Stands in for every page until a staff member who must have two-factor has set it up. */
export function TwoFactorGate() {
  const { refresh } = useSession();
  return (
    <div className="wrap" style={{ maxWidth: 720 }}>
      <AppTitle
        kicker="Staff desk"
        title="Set up two-factor sign-in"
        lede="Staff accounts can see client work and payments, so each one needs a code from your phone as well as a password. It takes about two minutes."
      />
      <Setup replacing={false} onDone={() => void refresh()} />
    </div>
  );
}

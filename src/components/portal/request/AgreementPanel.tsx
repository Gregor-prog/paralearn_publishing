"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Badge, Loading } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/Markdown";
import { api } from "@/lib/api/endpoints";
import { ApiError, MOCK_MODE, errorMessage } from "@/lib/api/client";
import type { Agreement, AgreementWithContent } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

const STATUS: Record<Agreement["status"], { text: string; tone: "action" | "done" | "progress" | "muted" }> = {
  pending_signature: { text: "Awaiting your signature", tone: "action" },
  signed: { text: "Signed", tone: "done" },
  countersigned: { text: "Signed by both parties", tone: "done" },
  void: { text: "Void", tone: "muted" },
};

const RESEND_SECONDS = 60;

/** Second step of signing: the code we emailed, which completes the signature. */
function CodeStep({ agreementId, fullName, sentTo, onSigned, onBack }: { agreementId: string; fullName: string; sentTo: string; onSigned: () => void; onBack: () => void }) {
  const id = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), []);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setNote(null);
    const digits = code.replace(/\s/g, "");
    if (!/^\d{6}$/.test(digits)) return setError("Enter the six digits from the email.");
    setBusy(true);
    setError(null);
    try {
      await api.agreements.sign(agreementId, fullName, digits);
      onSigned();
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && err.code === "SIGN_CODE_INVALID") setError("That code isn't right. Check the newest email from us.");
      else if (err instanceof ApiError && err.code === "SIGN_CODE_EXPIRED") setError("That code no longer works. Send a new one.");
      else setError(errorMessage(err));
    }
  };

  const resend = async () => {
    setError(null);
    setNote(null);
    try {
      await api.agreements.sendCode(agreementId);
      setCode("");
      setWait(RESEND_SECONDS);
      setNote("New code sent. The old one no longer works.");
      input.current?.focus();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 16, maxWidth: 560 }}>
      <p style={{ margin: 0 }}>
        We emailed a six-digit code to <strong style={{ overflowWrap: "anywhere" }}>{sentTo}</strong>. Enter it to sign as <strong>{fullName}</strong>.
      </p>
      <div className="field" style={{ maxWidth: 220 }}>
        <label htmlFor={`${id}-code`}>Code from the email</label>
        <input
          ref={input}
          id={`${id}-code`}
          className="input"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help${error ? ` ${id}-err` : ""}`}
        />
        <p id={`${id}-help`} className="field-help">
          Works for 10 minutes. Check your spam folder too.
        </p>
      </div>
      {MOCK_MODE && (
        <p className="form-note form-note--info" style={{ margin: 0 }}>
          Demo: no email is sent. The code is always 123456.
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}
      {note && (
        <p className="form-note form-note--ok" role="status" style={{ margin: 0 }}>
          {note}
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Signing…" : "Sign agreement"}
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy || wait > 0} onClick={() => void resend()}>
          {wait > 0 ? `Send again in ${wait}s` : "Send a new code"}
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={onBack}>
          Back
        </button>
      </div>
    </form>
  );
}

export default function AgreementPanel({ agreement, canSign, canRetryPdf = false, onChanged }: { agreement: Agreement; canSign: boolean; canRetryPdf?: boolean; onChanged: () => void }) {
  const id = useId();
  const [doc, setDoc] = useState<AgreementWithContent | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const pending = agreement.status === "pending_signature";
  const signed = agreement.status === "signed" || agreement.status === "countersigned";
  const preparing = signed && !agreement.downloadUrl;

  // The PDF follows the signature by a few seconds: look again a few times, then leave it.
  const refreshRef = useRef(onChanged);
  useEffect(() => {
    refreshRef.current = onChanged;
  });
  useEffect(() => {
    if (!preparing || MOCK_MODE) return;
    const timers = [3000, 8000, 20000].map((ms) => setTimeout(() => refreshRef.current(), ms));
    return () => timers.forEach(clearTimeout);
  }, [preparing]);

  const retry = async () => {
    setRetrying(true);
    setError(null);
    try {
      await api.agreements.retryPdf(agreement.id);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRetrying(false);
    }
  };

  const load = async () => {
    setOpen(true);
    if (doc) return;
    setLoading(true);
    try {
      setDoc(await api.agreements.get(agreement.id));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const nameErr = touched && name.trim().split(/\s+/).filter(Boolean).length < 2 ? "Type your full legal name, as on your ID (first and last name)." : null;
  const agreeErr = touched && !agree ? "Tick to confirm you've read and accept the agreement." : null;

  const requestCode = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (name.trim().split(/\s+/).filter(Boolean).length < 2 || !agree) return;
    if (!doc) {
      setError("Please open and read the agreement before signing.");
      return;
    }
    setBusy(true);
    try {
      setSentTo((await api.agreements.sendCode(agreement.id)).sentTo);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", alignItems: "center" }}>
        <strong>{agreement.reference}</strong>
        <Badge tone={STATUS[agreement.status].tone}>{STATUS[agreement.status].text}</Badge>
        <span className="faint" style={{ fontSize: "0.875rem" }}>Version {agreement.version}</span>
      </div>
      <p style={{ margin: 0 }}>{agreement.title}</p>
      {agreement.signedAt && (
        <p className="faint" style={{ margin: 0, fontSize: "0.875rem" }}>
          Signed by <strong style={{ color: "var(--ink)" }}>{agreement.signedName}</strong> on {formatDateTime(agreement.signedAt)}. Document fingerprint (SHA-256){" "}
          <code style={{ overflowWrap: "anywhere" }}>{agreement.contentHash.slice(0, 16)}…</code>
        </p>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {!open && (
          <button type="button" className="btn btn--ghost" onClick={load}>
            Read the agreement
          </button>
        )}
        {agreement.downloadUrl && (
          <a className="btn btn--ghost" href={agreement.downloadUrl}>
            Download PDF
          </a>
        )}
        {preparing && canRetryPdf && !MOCK_MODE && (
          <button type="button" className="btn btn--ghost" disabled={retrying} onClick={() => void retry()}>
            {retrying ? "Making the PDF…" : "Make the PDF now"}
          </button>
        )}
      </div>
      {preparing && (
        <p className="faint" role="status" style={{ margin: 0, fontSize: "0.875rem" }}>
          {MOCK_MODE
            ? "Demo: the real site makes a signed PDF here a few seconds after signing."
            : canRetryPdf
            ? "The signed PDF isn't ready yet. It's made automatically, and the project can't be confirmed without it."
            : "Your signed PDF is being prepared. We'll email you when it's ready."}
        </p>
      )}

      {open && (
        <div>
          {loading ? (
            <Loading lines={6} label="Loading the agreement" />
          ) : doc ? (
            <div
              tabIndex={0}
              role="document"
              aria-label="Agreement text"
              className="prose prose--policy"
              style={{ maxHeight: 420, overflow: "auto", padding: "20px 22px", border: "1px solid var(--rule)", borderRadius: 6, background: "oklch(99.6% 0.004 75)", fontSize: "0.9875rem" }}
            >
              <Markdown source={doc.content} />
            </div>
          ) : null}
        </div>
      )}

      {canSign && pending && sentTo && (
        <CodeStep agreementId={agreement.id} fullName={name.trim().replace(/\s+/g, " ")} sentTo={sentTo} onSigned={onChanged} onBack={() => setSentTo(null)} />
      )}
      {canSign && pending && !sentTo && (
        <form onSubmit={requestCode} noValidate style={{ display: "grid", gap: 16, maxWidth: 560 }}>
          <div className="field">
            <label htmlFor={`${id}-name`}>Your full legal name</label>
            <input id={`${id}-name`} className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={nameErr ? true : undefined} aria-describedby={`${id}-name-help${nameErr ? ` ${id}-name-err` : ""}`} />
            <p id={`${id}-name-help`} className="field-help">
              Next we email you a code. Your name and the code together are your signature, recorded with the date, time and a fingerprint of the exact text.
            </p>
            {nameErr && (
              <span id={`${id}-name-err`} className="field-error">
                {nameErr}
              </span>
            )}
          </div>
          <div>
            <label className="check">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={agreeErr ? true : undefined} aria-describedby={agreeErr ? `${id}-agree-err` : undefined} />
              <span>I have read this agreement and accept its terms.</span>
            </label>
            {agreeErr && (
              <span id={`${id}-agree-err`} className="field-error">
                {agreeErr}
              </span>
            )}
          </div>
          <div>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? "Sending the code…" : "Email me a code to sign"}
            </button>
          </div>
        </form>
      )}
      {error && (
        <p className="form-note form-note--error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

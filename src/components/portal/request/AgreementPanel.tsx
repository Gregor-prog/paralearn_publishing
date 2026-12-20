"use client";

import { useId, useState, type FormEvent } from "react";
import { Badge, Loading } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/Markdown";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { Agreement, AgreementWithContent } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

const STATUS: Record<Agreement["status"], { text: string; tone: "action" | "done" | "progress" | "muted" }> = {
  pending_signature: { text: "Awaiting your signature", tone: "action" },
  signed: { text: "Signed", tone: "done" },
  countersigned: { text: "Signed by both parties", tone: "done" },
  void: { text: "Void", tone: "muted" },
};

export default function AgreementPanel({ agreement, canSign, onChanged }: { agreement: Agreement; canSign: boolean; onChanged: () => void }) {
  const id = useId();
  const [doc, setDoc] = useState<AgreementWithContent | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const pending = agreement.status === "pending_signature";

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

  const sign = async (e: FormEvent) => {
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
      await api.agreements.sign(agreement.id, name.trim().replace(/\s+/g, " "));
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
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
      </div>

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

      {canSign && pending && (
        <form onSubmit={sign} noValidate style={{ display: "grid", gap: 16, maxWidth: 560 }}>
          <div className="field">
            <label htmlFor={`${id}-name`}>Your full legal name</label>
            <input id={`${id}-name`} className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={nameErr ? true : undefined} aria-describedby={`${id}-name-help${nameErr ? ` ${id}-name-err` : ""}`} />
            <p id={`${id}-name-help`} className="field-help">
              Typing your name is your signature. We record it with the date, time and a fingerprint of the exact text you signed.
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
              {busy ? "Signing…" : "Sign agreement"}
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

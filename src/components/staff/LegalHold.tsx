"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "@/components/ui/fields";
import { errorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/endpoints";
import type { RequestDetail } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

/** Everyone on staff sees a hold; only legal can place or lift one. */
export default function LegalHold({ detail, canManage, onChanged }: { detail: RequestDetail; canManage: boolean; onChanged: (r: RequestDetail) => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hold = detail.legalHold;
  if (detail.status === "draft" || (!hold && !canManage)) return null;

  const run = async (fn: () => Promise<RequestDetail>) => {
    setBusy(true);
    setError(null);
    try {
      onChanged(await fn());
      setOpen(false);
      setReason("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) return setError("Give the reason, in a few words.");
    void run(() => api.requests.placeHold(detail.id, reason.trim()));
  };

  return (
    <section className="panel" aria-labelledby="s-hold">
      <div className="panel__head">
        <h2 id="s-hold">Legal hold</h2>
      </div>
      {hold ? (
        <p style={{ margin: 0 }}>
          On since {formatDate(hold.since)}: {hold.reason}. Nothing about this request will be deleted.
        </p>
      ) : (
        <p className="muted" style={{ margin: 0 }}>
          Off. Put a hold on if this request&apos;s files and messages must be kept, for example for a dispute.
        </p>
      )}
      {canManage && hold && (
        <button
          type="button"
          className="btn btn--ghost"
          style={{ marginTop: 14 }}
          disabled={busy}
          onClick={() => {
            if (window.confirm("Lift the hold? The normal deletion schedule will apply to this request again.")) void run(() => api.requests.liftHold(detail.id));
          }}
        >
          Lift hold
        </button>
      )}
      {canManage && !hold && !open && (
        <button type="button" className="btn btn--ghost" style={{ marginTop: 14 }} onClick={() => setOpen(true)}>
          Place a hold
        </button>
      )}
      {canManage && !hold && open && (
        <form onSubmit={submit} noValidate style={{ display: "grid", gap: 12, marginTop: 14, maxWidth: 520 }}>
          <TextField label="Reason for the hold" value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} error={error ?? undefined} help="Staff can see it. The client can't." />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="submit" className="btn btn--ink" disabled={busy}>
              {busy ? "Saving…" : "Place hold"}
            </button>
            <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setOpen(false)}>
              Back
            </button>
          </div>
        </form>
      )}
      {error && !open && (
        <p className="form-note form-note--error" role="alert" style={{ margin: "12px 0 0" }}>
          {error}
        </p>
      )}
    </section>
  );
}

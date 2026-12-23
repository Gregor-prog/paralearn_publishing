"use client";

import { useId, useState, type FormEvent } from "react";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { RequestDetail, RequestStatus } from "@/lib/api/types";
import { STATUS, allowedNextStatuses } from "@/lib/status";

const GATES: Partial<Record<RequestStatus, string>> = {
  under_review: "Sending a quotation moves this to “Quotation sent”.",
  awaiting_clarification: "Sending a quotation moves this to “Quotation sent”.",
  quotation_available: "The client accepting the quotation moves this to “Awaiting agreement”.",
  awaiting_agreement: "The client signing moves this to “Awaiting payment”.",
  awaiting_payment: "A verified Paystack payment moves this to “Confirmed”.",
};

export default function StatusChanger({ detail, onChanged }: { detail: RequestDetail; onChanged: (r: RequestDetail) => void }) {
  const id = useId();
  // Prefer the server's list (it knows this user's roles and assignments); fall back to the status graph.
  const graph = allowedNextStatuses(detail.status, detail.statusHistory);
  const options = detail.allowedStatuses ? graph.filter((s) => detail.allowedStatuses!.includes(s)) : graph;
  const [status, setStatus] = useState<RequestStatus | "">("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const needsNote = status === "cancelled" || status === "on_hold" || status === "disputed" || status === "awaiting_clarification";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!status) {
      setError("Choose the new status.");
      return;
    }
    if (needsNote && !note.trim()) {
      setError("Add a short note explaining this change. Clients see the timeline.");
      return;
    }
    setBusy(true);
    try {
      const r = await api.requests.setStatus(detail.id, status, note.trim() || undefined, detail.version);
      setStatus("");
      setNote("");
      onChanged(r);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 16, maxWidth: 640 }}>
      <p style={{ margin: 0 }}>
        Currently <strong>{STATUS[detail.status].staffLabel}</strong>. {GATES[detail.status] ?? ""}
      </p>
      {options.length === 0 ? (
        <p className="muted" style={{ margin: 0 }}>
          {graph.length
            ? detail.status === "quality_review"
              ? "Waiting for the assigned QA reviewer. Only they can pass this work or send it back."
              : "You can't change this status. The next step needs a different role or an assignment on this request."
            : "No manual changes are available from this status."}
        </p>
      ) : (
        <>
          <fieldset className="chips">
            <legend>Move to</legend>
            {options.map((s) => (
              <label className="chip" key={s}>
                <input type="radio" name={`${id}-status`} value={s} checked={status === s} onChange={() => setStatus(s)} />
                <span>{STATUS[s].staffLabel}</span>
              </label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor={`${id}-note`}>
              Note {!needsNote && <span>(optional)</span>}
            </label>
            <textarea id={`${id}-note`} className="input" style={{ minHeight: 90 }} value={note} onChange={(e) => setNote(e.target.value)} />
            <p className="field-help">Shown on the request timeline, including to the client.</p>
          </div>
          <div>
            <button type="submit" className="btn btn--ink" disabled={busy || !status}>
              {busy ? "Updating…" : status ? `Move to ${STATUS[status].staffLabel}` : "Update status"}
            </button>
          </div>
          <p className="faint" style={{ margin: 0, fontSize: "0.8125rem" }}>
            Only moves allowed from the current status are listed. The server checks every change again, and payment, agreement
            and QA steps can&apos;t be skipped.
          </p>
        </>
      )}
      {error && (
        <p className="form-note form-note--error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

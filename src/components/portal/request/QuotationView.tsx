"use client";

import { useId, useState } from "react";
import { Badge } from "@/components/ui/bits";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { Quotation } from "@/lib/api/types";
import { formatDate, formatNaira } from "@/lib/format";
import { QUOTATION_STATUS, splitByPlan } from "@/lib/status";

export default function QuotationView({ quotation, canRespond, onChanged }: { quotation: Quotation; canRespond: boolean; onChanged: () => void }) {
  const id = useId();
  const [mode, setMode] = useState<"idle" | "rejecting">("idle");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const plan = splitByPlan(quotation.totalKobo, quotation.paymentPlan);
  const [now] = useState(() => Date.now());
  const expired = new Date(quotation.validUntil).getTime() < now;
  const open = quotation.status === "sent" && !expired;
  const st = expired && quotation.status === "sent" ? { label: "Expired", tone: "muted" as const } : QUOTATION_STATUS[quotation.status];

  const accept = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.quotations.accept(quotation.id);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const reject = async () => {
    if (!reason.trim()) {
      setError("Tell us what to change, so we can send a better quotation.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.quotations.reject(quotation.id, reason.trim());
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", alignItems: "center" }}>
        <strong>Version {quotation.version}</strong>
        <Badge tone={st.tone}>{st.label}</Badge>
        <span className="faint" style={{ fontSize: "0.875rem" }}>
          Sent {formatDate(quotation.createdAt)} · valid until {formatDate(quotation.validUntil)}
        </span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="lines">
          <caption className="sr-only">Quotation items</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {quotation.items.map((it, i) => (
              <tr key={i}>
                <td>{it.description}</td>
                <td className="num">{formatNaira(it.amountKobo)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td className="num">{formatNaira(quotation.totalKobo)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div>
        <p style={{ fontWeight: 700, margin: "0 0 8px" }}>Payment plan</p>
        <table className="lines">
          <caption className="sr-only">Payment plan</caption>
          <tbody>
            {plan.map((p, i) => (
              <tr key={i}>
                <td>
                  {p.label} <span className="faint">({p.percent}%)</span>
                </td>
                <td className="num">{formatNaira(p.amountKobo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {quotation.notes && (
        <p className="form-note form-note--info" style={{ display: "block" }}>
          <strong>Notes:</strong> {quotation.notes}
        </p>
      )}
      <p className="faint" style={{ fontSize: "0.8125rem", margin: 0 }}>
        Prices in naira. Excludes onboarding fees, taxes or discounts unless listed above.
      </p>

      {canRespond && open && (
        <div style={{ display: "grid", gap: 14 }}>
          {mode === "rejecting" ? (
            <div className="field" style={{ maxWidth: 560 }}>
              <label htmlFor={`${id}-reason`}>What should we change?</label>
              <textarea id={`${id}-reason`} className="input" style={{ minHeight: 110 }} value={reason} onChange={(e) => setReason(e.target.value)} aria-describedby={error ? `${id}-err` : undefined} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button type="button" className="btn btn--ink" onClick={reject} disabled={busy}>
                  {busy ? "Sending…" : "Decline and ask for changes"}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => setMode("idle")} disabled={busy}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button type="button" className="btn btn--primary" onClick={accept} disabled={busy}>
                {busy ? "Accepting…" : `Accept quotation · ${formatNaira(quotation.totalKobo)}`}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setMode("rejecting")} disabled={busy}>
                Decline
              </button>
            </div>
          )}
          <p className="faint" style={{ fontSize: "0.8125rem", margin: 0 }}>
            Accepting doesn&apos;t charge you. Next you&apos;ll read and sign the service agreement, then pay the first instalment.
          </p>
        </div>
      )}
      {error && (
        <p id={`${id}-err`} className="form-note form-note--error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

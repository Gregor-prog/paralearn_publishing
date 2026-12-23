"use client";

import { useState } from "react";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { RequestDetail } from "@/lib/api/types";
import { formatNaira } from "@/lib/format";

/**
 * Finance: raise the next instalment of the signed agreement's payment plan (e.g. the 30% after the
 * deposit). The server works out the amount from the plan; this only shows what comes next.
 */
export default function NextInstalment({ detail, onIssued }: { detail: RequestDetail; onIssued: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const signed = detail.agreement && (detail.agreement.status === "signed" || detail.agreement.status === "countersigned");
  const accepted = detail.quotations.find((q) => q.status === "accepted");
  if (!signed || !accepted || detail.status === "cancelled") return null;

  const raised = detail.invoices.filter((i) => i.status !== "void").length;
  const plan = accepted.paymentPlan;
  const next = plan[raised];
  const outstanding = detail.invoices.filter((i) => i.status === "issued" || i.status === "partially_paid");

  if (!next) {
    return (
      <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
        {done && (
          <p className="form-note form-note--ok" role="status" style={{ margin: 0 }}>
            {done}
          </p>
        )}
        <p className="faint" style={{ margin: 0, fontSize: "0.875rem" }}>
          Every instalment of the agreed plan has been invoiced.
        </p>
      </div>
    );
  }

  const estimate = Math.round((accepted.totalKobo * next.percent) / 100);

  const issue = async () => {
    const unpaid = outstanding.length ? `\n\nNote: ${outstanding.length === 1 ? "an earlier invoice is" : `${outstanding.length} earlier invoices are`} still unpaid.` : "";
    if (!window.confirm(`Issue “${next.label}” (${next.percent}%, about ${formatNaira(estimate)}) to ${detail.client.name}? They'll be emailed and can pay it straight away.${unpaid}`)) return;
    setBusy(true);
    setError(null);
    try {
      const inv = await api.requests.nextInvoice(detail.id);
      setDone(`${inv.reference} issued for ${formatNaira(inv.amountKobo)}.`);
      onIssued();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn btn--ink" onClick={() => void issue()} disabled={busy}>
          {busy ? "Issuing…" : `Issue next invoice: ${next.label} (${next.percent}%)`}
        </button>
        <span className="faint" style={{ fontSize: "0.875rem" }}>
          Instalment {raised + 1} of {plan.length} · about {formatNaira(estimate)}
        </span>
      </div>
      {done && (
        <p className="form-note form-note--ok" role="status" style={{ margin: 0 }}>
          {done}
        </p>
      )}
      {error && (
        <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}

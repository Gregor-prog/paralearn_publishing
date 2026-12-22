"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { useSession } from "@/components/portal/Session";
import { AppTitle, Badge, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { TextField } from "@/components/ui/fields";
import { errorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/endpoints";
import type { Refund, RequestDetail, Role, User } from "@/lib/api/types";
import { formatDate, formatNaira, nairaToKobo } from "@/lib/format";
import { useApi } from "@/lib/useApi";

/** Roles that see refunds at all; the server applies the same lists. */
export const REFUND_READERS: Role[] = ["finance_officer", "operations_manager", "executive", "auditor"];

const has = (u: User, ...roles: Role[]) => u.roles.some((r) => roles.includes(r));

const REFUND_STATUS = {
  requested: ["action", "Needs approval"],
  approved: ["action", "Approved, not yet refunded"],
  completed: ["done", "Refunded"],
  rejected: ["muted", "Rejected"],
  cancelled: ["muted", "Cancelled"],
} as const;

/** One refund with the actions this person may take. Whoever asked for it can't approve it. */
function RefundRow({ r, showRequest, onChanged }: { r: Refund; showRequest?: boolean; onChanged: () => void }) {
  const { user } = useSession();
  const id = useId();
  const [form, setForm] = useState<"reject" | "complete" | null>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mine = r.requestedBy.id === user.id;
  const decider = has(user, "finance_officer", "executive");
  const finance = has(user, "finance_officer");
  const canDecide = r.status === "requested" && decider && !mine;
  const canComplete = r.status === "approved" && finance;
  const canCancel = (r.status === "requested" || r.status === "approved") && (finance || (mine && has(user, "operations_manager")));
  const [tone, label] = REFUND_STATUS[r.status];
  const amount = formatNaira(r.amountKobo);

  const run = async (fn: () => Promise<Refund>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setForm(null);
      setValue("");
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (form === "reject") {
      if (!v) return setError("Say why the refund is rejected.");
      void run(() => api.refunds.reject(r.id, v));
    } else if (form === "complete") {
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(v)) return setError("Enter the refund ID exactly as Paystack shows it.");
      void run(() => api.refunds.complete(r.id, v));
    }
  };

  const open = (which: "reject" | "complete") => {
    setForm(which);
    setValue("");
    setError(null);
  };

  return (
    <li>
      <div className="ledger__row">
        <div>
          <span className="ledger__ref">{r.reference}</span>
          <span className="ledger__title">{r.reason}</span>
          <span className="ledger__meta">
            {showRequest && (
              <Link href={`/staff/requests/${r.request.id}`} className="text-link">
                {r.request.reference}
              </Link>
            )}
            {showRequest && <span>{r.client.name}</span>}
            <span>Invoice {r.invoice.reference}</span>
            <span>
              Asked for by {mine ? "you" : r.requestedBy.name}, {formatDate(r.requestedAt)}
            </span>
            {r.decidedBy && (
              <span>
                {r.status === "rejected" ? "Rejected" : "Approved"} by {r.decidedBy.name}
                {r.decisionNote ? `: ${r.decisionNote}` : ""}
              </span>
            )}
            {r.providerRefundId && <span>Paystack refund {r.providerRefundId}</span>}
          </span>
        </div>
        <div className="ledger__side">
          <span className="ledger__amount">{amount}</span>
          <Badge tone={tone}>{label}</Badge>
        </div>
      </div>

      {!form && (canDecide || canComplete || canCancel) && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
          {canDecide && (
            <>
              <button
                type="button"
                className="btn btn--ink"
                disabled={busy}
                onClick={() => {
                  if (window.confirm(`Approve a refund of ${amount} to ${r.client.name}?`)) void run(() => api.refunds.approve(r.id));
                }}
              >
                Approve
              </button>
              <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => open("reject")}>
                Reject
              </button>
            </>
          )}
          {canComplete && (
            <button type="button" className="btn btn--ink" disabled={busy} onClick={() => open("complete")}>
              Record Paystack refund
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              className="btn btn--ghost"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Cancel refund ${r.reference}? Only do this if the money has not been sent back.`)) void run(() => api.refunds.cancel(r.id));
              }}
            >
              Cancel refund
            </button>
          )}
        </div>
      )}
      {r.status === "requested" && mine && decider && (
        <p className="faint" style={{ margin: "10px 0 0", fontSize: "0.875rem" }}>
          You asked for this refund, so someone else in finance or an executive has to approve it.
        </p>
      )}

      {form && (
        <form onSubmit={submit} noValidate style={{ display: "grid", gap: 12, marginTop: 14, maxWidth: 520 }}>
          <TextField
            id={`${id}-v`}
            label={form === "reject" ? "Reason for rejecting" : "Paystack refund ID"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={form === "reject" ? 1000 : 64}
            autoComplete="off"
            help={form === "complete" ? `First refund ${amount} on payment ${r.payment.reference} in the Paystack dashboard, then enter the refund ID it shows. The client is emailed.` : undefined}
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="submit" className="btn btn--ink" disabled={busy}>
              {busy ? "Saving…" : form === "reject" ? "Reject refund" : "Mark as refunded"}
            </button>
            <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setForm(null)}>
              Back
            </button>
          </div>
        </form>
      )}
      {error && (
        <p className="form-note form-note--error" role="alert" style={{ margin: "12px 0 0" }}>
          {error}
        </p>
      )}
    </li>
  );
}

function AskForm({ detail, onDone, onClose }: { detail: RequestDetail; onDone: () => void; onClose: () => void }) {
  const id = useId();
  const payments = (detail.payments ?? []).filter((p) => p.refundableKobo > 0);
  const [paymentId, setPaymentId] = useState(payments[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const payment = payments.find((p) => p.id === paymentId) ?? payments[0];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!payment) return;
    const kobo = nairaToKobo(amount);
    const found: typeof errors = {};
    if (!kobo || kobo <= 0) found.amount = "Enter an amount in naira.";
    else if (kobo > payment.refundableKobo) found.amount = `At most ${formatNaira(payment.refundableKobo)} can be refunded on this payment.`;
    if (reason.trim().length < 5) found.reason = "Give the reason, in at least a few words.";
    setErrors(found);
    if (!kobo || Object.keys(found).length) return;
    setBusy(true);
    setFailure(null);
    try {
      await api.refunds.request(payment.id, { amountKobo: kobo, reason: reason.trim() });
      onDone();
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 16, marginTop: 20, maxWidth: 560 }}>
      <div className="field">
        <label htmlFor={`${id}-p`}>Payment</label>
        <select id={`${id}-p`} className="input" value={payment?.id ?? ""} onChange={(e) => setPaymentId(e.target.value)}>
          {payments.map((p) => (
            <option key={p.id} value={p.id}>
              {p.invoice.reference} · paid {formatNaira(p.amountKobo)} · {formatNaira(p.refundableKobo)} refundable
            </option>
          ))}
        </select>
      </div>
      <TextField label="Amount to refund (₦)" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} error={errors.amount} />
      <TextField label="Reason" value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} error={errors.reason} help="Kept with the refund record. The client doesn't see it." />
      {failure && (
        <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
          {failure}
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button type="submit" className="btn btn--ink" disabled={busy}>
          {busy ? "Sending…" : "Send for approval"}
        </button>
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** On a request: its refunds, and (finance, operations) a form to ask for one. */
export function RefundsPanel({ detail, onChanged }: { detail: RequestDetail; onChanged: () => void }) {
  const { user } = useSession();
  const [asking, setAsking] = useState(false);
  if (!detail.payments || !detail.refunds) return null; // this viewer has no refund access
  if (!detail.payments.length && !detail.refunds.length) return null; // nothing has been paid yet
  const canAsk = has(user, "finance_officer", "operations_manager") && detail.payments.some((p) => p.refundableKobo > 0);
  return (
    <section className="panel" aria-labelledby="s-refunds">
      <div className="panel__head">
        <h2 id="s-refunds">Refunds</h2>
        {canAsk && !asking && (
          <button type="button" className="btn btn--ghost" onClick={() => setAsking(true)}>
            Ask for a refund
          </button>
        )}
      </div>
      {detail.refunds.length ? (
        <ul className="ledger" aria-label="Refunds">
          {detail.refunds.map((r) => (
            <RefundRow key={r.id} r={r} onChanged={onChanged} />
          ))}
        </ul>
      ) : (
        !asking && (
          <p className="muted" style={{ margin: 0 }}>
            No refunds on this request.
          </p>
        )
      )}
      {asking && (
        <AskForm
          detail={detail}
          onClose={() => setAsking(false)}
          onDone={() => {
            setAsking(false);
            onChanged();
          }}
        />
      )}
    </section>
  );
}

/** Every refund, with the open ones first. */
export default function RefundsPage() {
  const { user } = useSession();
  const allowed = has(user, ...REFUND_READERS);
  const { data, error, loading, reload } = useApi(() => (allowed ? api.refunds.list() : Promise.resolve([] as Refund[])), [allowed]);
  const open = (data ?? []).filter((r) => r.status === "requested" || r.status === "approved");
  const closed = (data ?? []).filter((r) => !open.includes(r));
  return (
    <div className="wrap">
      <AppTitle kicker="Staff desk" title="Refunds" lede="One person asks, another approves, then finance refunds it in the Paystack dashboard and records the refund ID here." />
      {!allowed ? (
        <Empty>Refunds are visible to finance, operations, executives and auditors.</Empty>
      ) : !data ? (
        loading ? <Loading lines={6} label="Loading refunds" /> : <ErrorNote message={error ?? "Couldn't load refunds."} onRetry={() => void reload()} />
      ) : data.length === 0 ? (
        <Empty>No refunds yet. Ask for one from the request it belongs to.</Empty>
      ) : (
        <div style={{ display: "grid", gap: 32 }}>
          <section aria-labelledby="rf-open">
            <h2 id="rf-open">Open</h2>
            {open.length ? (
              <ul className="ledger" aria-label="Open refunds">
                {open.map((r) => (
                  <RefundRow key={r.id} r={r} showRequest onChanged={() => void reload()} />
                ))}
              </ul>
            ) : (
              <p className="muted">Nothing is waiting.</p>
            )}
          </section>
          {closed.length > 0 && (
            <section aria-labelledby="rf-closed">
              <h2 id="rf-closed">Closed</h2>
              <ul className="ledger" aria-label="Closed refunds">
                {closed.map((r) => (
                  <RefundRow key={r.id} r={r} showRequest onChanged={() => void reload()} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useSession } from "@/components/portal/Session";
import { AppTitle, Badge, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { TextField } from "@/components/ui/fields";
import { errorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/endpoints";
import type { FinanceReport, PaymentException, ReconciliationRun } from "@/lib/api/types";
import { formatDate, formatDateTime, formatNaira, pluralise, todayInLagos } from "@/lib/format";
import { EXPORT_ROLES, FINANCE_ROLES, hasRole } from "@/lib/status";
import { useApi } from "@/lib/useApi";

/** What each difference is, and what finance does about it. */
const KIND: Record<PaymentException["kind"], { label: string; todo: string }> = {
  amount_mismatch: { label: "Wrong amount", todo: "Refund it in Paystack and ask the client to pay again, or agree the difference with them." },
  not_on_platform: { label: "Not in our records", todo: "Find the client from the Paystack dashboard, then refund it or tell the technical team." },
  not_on_paystack: { label: "Not at Paystack", todo: "Don't rely on this payment until Paystack support explains it." },
  payment_reversed: { label: "Reversed by Paystack", todo: "Look for a dispute in Paystack. The invoice still shows as paid here." },
  overpaid: { label: "Overpaid", todo: "Ask for a refund of the difference from the request page." },
  refund_not_recorded: { label: "Refund not recorded", todo: "Ask for the refund on the request page, have it approved, then record this Paystack refund ID." },
  refund_not_on_paystack: { label: "Refund not at Paystack", todo: "Check the refund ID, and that the money really was sent back." },
  refund_amount_mismatch: { label: "Refund amount differs", todo: "Compare the refund here with the one in Paystack." },
};

function ExceptionRow({ e, canResolve, onChanged }: { e: PaymentException; canResolve: boolean; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kind = KIND[e.kind];

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (note.trim().length < 5) return setError("Say what was done, in a few words.");
    setBusy(true);
    setError(null);
    try {
      await api.finance.resolveException(e.id, note.trim());
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <li>
      <div className="ledger__row">
        <div>
          <span className="ledger__ref">{e.reference}</span>
          <span className="ledger__title">{e.detail}</span>
          <span className="ledger__meta">
            {e.request && (
              <Link href={`/staff/requests/${e.request.id}`} className="text-link">
                {e.request.reference}
              </Link>
            )}
            {e.expectedKobo !== null && <span>Expected {formatNaira(e.expectedKobo)}</span>}
            <span>{formatDate(e.occurredAt)}</span>
            {e.status === "resolved" && (
              <span>
                {e.resolvedBy ? `Resolved by ${e.resolvedBy.name}` : "Closed by a later check"}, {formatDate(e.resolvedAt)}
                {e.resolvedBy && e.resolutionNote ? `: ${e.resolutionNote}` : ""}
              </span>
            )}
          </span>
        </div>
        <div className="ledger__side">
          {e.actualKobo !== null && <span className="ledger__amount">{formatNaira(e.actualKobo)}</span>}
          <Badge tone={e.status === "open" ? "action" : "muted"}>{kind.label}</Badge>
        </div>
      </div>
      {e.status === "open" && (
        <p className="faint" style={{ margin: "10px 0 0", fontSize: "0.875rem" }}>
          {kind.todo}
        </p>
      )}
      {e.status === "open" && canResolve && !open && (
        <button type="button" className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setOpen(true)}>
          Mark as resolved
        </button>
      )}
      {e.status === "open" && open && (
        <form onSubmit={submit} noValidate style={{ display: "grid", gap: 12, marginTop: 14, maxWidth: 520 }}>
          <TextField label="What was done" value={note} maxLength={1000} onChange={(ev) => setNote(ev.target.value)} error={error ?? undefined} help="Kept with your name. This moves no money and changes no invoice." />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="submit" className="btn btn--ink" disabled={busy}>
              {busy ? "Saving…" : "Resolve"}
            </button>
            <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setOpen(false)}>
              Back
            </button>
          </div>
        </form>
      )}
    </li>
  );
}

function RunRow({ r }: { r: ReconciliationRun }) {
  const gap = r.paystack.amountKobo !== r.platform.amountKobo;
  return (
    <li>
      <div className="ledger__row">
        <div>
          <span className="ledger__title">{formatDateTime(r.startedAt)}</span>
          <span className="ledger__meta">
            <span>{r.startedBy ? `Started by ${r.startedBy.name}` : "Daily check"}</span>
            {r.status === "completed" && (
              <>
                <span>
                  Paystack {formatNaira(r.paystack.amountKobo)} ({r.paystack.count})
                </span>
                <span>
                  Our records {formatNaira(r.platform.amountKobo)} ({r.platform.count})
                </span>
                {r.recoveredCount > 0 && <span>{pluralise(r.recoveredCount, "missed payment")} credited</span>}
                {r.other.count > 0 && (
                  <span>
                    {pluralise(r.other.count, "other payment")} on the account, {formatNaira(r.other.amountKobo)}
                  </span>
                )}
              </>
            )}
            {r.status === "failed" && <span>{r.error ?? "It couldn't finish."} Nothing was changed on the strength of it.</span>}
          </span>
        </div>
        <div className="ledger__side">
          {r.status === "running" ? (
            <Badge tone="progress">Running</Badge>
          ) : r.status === "failed" ? (
            <Badge tone="action">Didn&apos;t finish</Badge>
          ) : (
            <Badge tone={gap ? "action" : "done"}>{gap ? "Totals differ" : "Totals agree"}</Badge>
          )}
        </div>
      </div>
    </li>
  );
}

const REPORTS: { value: FinanceReport; label: string }[] = [
  { value: "ledger", label: "Ledger: invoices, payments and refunds as they happened" },
  { value: "invoices", label: "Invoices" },
  { value: "payments", label: "Payments, including unfinished attempts" },
  { value: "refunds", label: "Refunds" },
];

function Exports() {
  const id = useId();
  const [report, setReport] = useState<FinanceReport>("ledger");
  const [from, setFrom] = useState(() => `${todayInLagos().slice(0, 8)}01`);
  const [to, setTo] = useState(() => todayInLagos());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!from || !to) return setError("Choose both dates.");
    if (to < from) return setError("The end date is before the start date.");
    setBusy(true);
    setError(null);
    try {
      await api.finance.exportCsv(report, from, to);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel" aria-labelledby="fn-export">
      <div className="panel__head">
        <h2 id="fn-export">For the accountant</h2>
      </div>
      <form onSubmit={submit} noValidate style={{ display: "grid", gap: 20, maxWidth: 560 }}>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor={`${id}-r`}>File</label>
            <select id={`${id}-r`} className="input" value={report} onChange={(e) => setReport(e.target.value as FinanceReport)}>
              {REPORTS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <TextField label="From" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <TextField label="To" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        </div>
        {error && (
          <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}
        <div>
          <button type="submit" className="btn btn--ink" disabled={busy}>
            {busy ? "Preparing…" : "Download CSV"}
          </button>
          <p className="field-help" style={{ marginTop: 10 }}>
            Opens in Excel or Google Sheets. It holds client names, so each download is logged.
          </p>
        </div>
      </form>
    </section>
  );
}

const STALE_MS = 36 * 60 * 60 * 1000;

export default function FinancePage() {
  const { user } = useSession();
  const allowed = hasRole(user, FINANCE_ROLES);
  const finance = hasRole(user, ["finance_officer"]);
  const { data, error, loading, reload } = useApi(
    () => (allowed ? Promise.all([api.finance.reconciliation(), api.finance.exceptions()]) : Promise.resolve(null)),
    [allowed],
  );
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const running = data?.[0].runs.some((r) => r.status === "running") ?? false;

  const reloadRef = useRef(reload);
  useEffect(() => {
    reloadRef.current = reload;
  });
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => void reloadRef.current(), 2000);
    return () => clearInterval(t);
  }, [running]);

  const check = async () => {
    setBusy(true);
    setFailure(null);
    try {
      await api.finance.startReconciliation();
      await reload();
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!allowed || !data) {
    return (
      <div className="wrap">
        <AppTitle kicker="Staff desk" title="Finance" />
        {!allowed ? (
          <Empty>Finance pages are visible to finance, operations, executives and auditors.</Empty>
        ) : loading ? (
          <Loading lines={8} label="Loading finance" />
        ) : (
          <ErrorNote message={error ?? "Couldn't load the finance page."} onRetry={() => void reload()} />
        )}
      </div>
    );
  }

  const [recon, exceptions] = data;
  const open = exceptions.filter((e) => e.status === "open");
  const closed = exceptions.filter((e) => e.status === "resolved");
  return (
    <div className="wrap">
      <AppTitle
        kicker="Staff desk"
        title="Finance"
        lede="Every morning our records are checked against Paystack. Payments we missed are credited; anything else that doesn't add up is listed here."
        actions={
          finance &&
          recon.paymentsConfigured && (
            <button type="button" className="btn btn--primary" disabled={busy || running} onClick={() => void check()}>
              {running ? "Checking…" : "Check now"}
            </button>
          )
        }
      />
      <div style={{ display: "grid", gap: 32 }}>
        {failure && (
          <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
            {failure}
          </p>
        )}
        {!recon.paymentsConfigured ? (
          <p className="form-note form-note--info" style={{ margin: 0 }}>
            Paystack isn&apos;t connected yet, so there is nothing to check.
          </p>
        ) : (
          <LastChecked at={recon.lastCompletedAt} />
        )}
        <section className="panel" aria-labelledby="fn-open">
          <div className="panel__head">
            <h2 id="fn-open">Needs attention</h2>
          </div>
          {open.length ? (
            <ul className="ledger" aria-label="Needs attention">
              {open.map((e) => (
                <ExceptionRow key={e.id} e={e} canResolve={finance} onChanged={() => void reload()} />
              ))}
            </ul>
          ) : (
            <p className="muted" style={{ margin: 0 }}>
              {recon.lastCompletedAt ? "Everything adds up." : "Nothing listed yet."}
            </p>
          )}
        </section>
        {hasRole(user, EXPORT_ROLES) && <Exports />}
        <section className="panel" aria-labelledby="fn-runs">
          <div className="panel__head">
            <h2 id="fn-runs">Checks</h2>
          </div>
          {recon.runs.length ? (
            <ul className="ledger" aria-label="Checks">
              {recon.runs.map((r) => (
                <RunRow key={r.id} r={r} />
              ))}
            </ul>
          ) : (
            <p className="muted" style={{ margin: 0 }}>
              No checks yet.
            </p>
          )}
        </section>
        {closed.length > 0 && (
          <section className="panel" aria-labelledby="fn-closed">
            <div className="panel__head">
              <h2 id="fn-closed">Resolved</h2>
            </div>
            <ul className="ledger" aria-label="Resolved">
              {closed.map((e) => (
                <ExceptionRow key={e.id} e={e} canResolve={false} onChanged={() => void reload()} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/** Says so when the daily check has stopped, rather than leaving an old "all fine" on screen. */
function LastChecked({ at }: { at: string | null }) {
  const [now] = useState(() => Date.now());
  const stale = !at || now - new Date(at).getTime() > STALE_MS;
  return (
    <p className={`form-note ${stale ? "form-note--error" : "form-note--ok"}`} role="status" style={{ margin: 0 }}>
      {at ? `Last full check: ${formatDateTime(at)}.` : "No check has finished yet."}
      {at && stale ? " The daily check has not finished since, so newer payments may be missing here." : ""}
    </p>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { AppTitle, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { errorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/endpoints";
import { formatNaira, pluralise } from "@/lib/format";
import { ALL_STATUSES, hasRole, JOB_ROLES, OVERVIEW_ROLES, STATUS } from "@/lib/status";
import { useApi } from "@/lib/useApi";
import { useSession } from "@/components/portal/Session";
import RequestRow from "@/components/portal/RequestRow";

export default function Overview() {
  const { user } = useSession();
  return hasRole(user, OVERVIEW_ROLES) ? <BusinessOverview /> : <MyWork />;
}

/** Home for roles without the business figures: the requests they can work on. */
function MyWork() {
  const { user } = useSession();
  const { data, error, loading, reload } = useApi(() => api.requests.list({ pageSize: 10 }), []);
  return (
    <div className="wrap">
      <AppTitle
        kicker="Staff desk"
        title={<>Good day, {user.firstName}.</>}
        actions={
          <Link href="/staff/requests" className="btn btn--primary">
            All your requests <Arrow />
          </Link>
        }
      />
      <section className="panel" aria-labelledby="o-mine">
        <div className="panel__head">
          <h2 id="o-mine">Recently updated</h2>
        </div>
        {!data ? (
          loading ? <Loading lines={6} label="Loading your requests" /> : <ErrorNote message={error ?? "Couldn't load your requests."} onRetry={() => void reload()} />
        ) : data.items.length === 0 ? (
          <Empty>Nothing yet. Requests appear here when an operations manager adds you to them.</Empty>
        ) : (
          <ul className="ledger">
            {data.items.map((r) => (
              <RequestRow key={r.id} r={r} href={`/staff/requests/${r.id}`} staff />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StuckJobs({ count, canRetry, onRetried }: { count: number; canRetry: boolean; onRetried: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const retry = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.admin.retryJobs();
      onRetried();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="form-note form-note--error" role="alert" style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
      <span>
        {pluralise(count, "background job")} (emails, agreement PDFs or payment checks) {count === 1 ? "keeps" : "keep"} failing. {error}
      </span>
      {canRetry && (
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => void retry()}>
          {busy ? "Retrying…" : "Try again now"}
        </button>
      )}
    </div>
  );
}

function BusinessOverview() {
  const { user } = useSession();
  const { data, error, loading, reload } = useApi(() => Promise.all([api.admin.overview(), api.requests.list({ pageSize: 6 })]), []);

  if (!data) {
    return (
      <div className="wrap">
        <AppTitle kicker="Staff desk" title="Overview" />
        {loading ? <Loading lines={8} label="Loading overview" /> : <ErrorNote message={error ?? "Couldn't load the overview."} onRetry={() => void reload()} />}
      </div>
    );
  }

  const [o, recent] = data;
  const counts = ALL_STATUSES.filter((s) => s !== "draft").map((s) => ({ s, n: o.requestsByStatus[s] ?? 0 }));
  const max = Math.max(1, ...counts.map((c) => c.n));
  const rate = o.invoicedKobo ? Math.round((o.collectedKobo / o.invoicedKobo) * 100) : 0;

  return (
    <div className="wrap">
      <AppTitle
        kicker="Staff desk"
        title={<>Good day, {user.firstName}.</>}
        actions={
          <Link href="/staff/requests?status=submitted" className="btn btn--primary">
            New requests <Arrow />
          </Link>
        }
      />

      {o.stuckJobs > 0 && <StuckJobs count={o.stuckJobs} canRetry={hasRole(user, JOB_ROLES)} onRetried={() => void reload()} />}

      <section className="panel" aria-labelledby="o-today">
        <h2 id="o-today" className="sr-only">At a glance</h2>
        <div className="stats">
          <div className="stat">
            <Link href="/staff/requests?status=submitted">
              <span className="stat__value">{o.awaitingReview}</span>
              <span className="stat__label">Awaiting review</span>
            </Link>
          </div>
          <div className="stat">
            <Link href="/staff/requests?status=awaiting_payment">
              <span className="stat__value">{o.awaitingPayment}</span>
              <span className="stat__label">Awaiting payment</span>
            </Link>
          </div>
          <div className="stat">
            <span className="stat__value" style={{ color: o.overdueMilestones ? "var(--proof)" : undefined }}>
              {o.overdueMilestones}
            </span>
            <span className="stat__label">Overdue milestones</span>
          </div>
          <div className="stat">
            <span className="stat__value money" style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)" }}>{formatNaira(o.invoicedKobo)}</span>
            <span className="stat__label">Invoiced</span>
          </div>
          <div className="stat">
            <span className="stat__value money" style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)" }}>{formatNaira(o.collectedKobo)}</span>
            <span className="stat__label">Collected ({rate}%)</span>
          </div>
        </div>
      </section>

      <div className="detail-grid">
        <section className="panel" aria-labelledby="o-recent">
          <div className="panel__head">
            <h2 id="o-recent">Recently updated</h2>
            <Link href="/staff/requests" className="link-arrow" style={{ fontSize: "0.875rem" }}>
              Inbox <Arrow />
            </Link>
          </div>
          <ul className="ledger">
            {recent.items.map((r) => (
              <RequestRow key={r.id} r={r} href={`/staff/requests/${r.id}`} staff />
            ))}
          </ul>
        </section>

        <section className="panel" aria-labelledby="o-status">
          <div className="panel__head">
            <h2 id="o-status">Requests by status</h2>
          </div>
          <ul className="bars">
            {counts.map(({ s, n }) => (
              <li key={s}>
                <Link href={`/staff/requests?status=${s}`}>{STATUS[s].staffLabel}</Link>
                <span className="bars__track" aria-hidden="true">
                  <span className="bars__fill" style={{ "--p": `${(n / max) * 100}%`, display: "block" }} />
                </span>
                <span className="bars__n">{n}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

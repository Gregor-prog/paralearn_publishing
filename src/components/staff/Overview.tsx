"use client";

import Link from "next/link";
import { AppTitle, ErrorNote, Loading } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { formatNaira } from "@/lib/format";
import { ALL_STATUSES, STATUS } from "@/lib/status";
import { useApi } from "@/lib/useApi";
import { useSession } from "@/components/portal/Session";
import RequestRow from "@/components/portal/RequestRow";

export default function Overview() {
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

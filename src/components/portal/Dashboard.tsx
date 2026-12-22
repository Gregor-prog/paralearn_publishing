"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { AppTitle, Badge, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import type { InvoiceWithRequest, RequestSummary } from "@/lib/api/types";
import { formatDate, formatNaira } from "@/lib/format";
import { CLOSED, invoiceOutstanding, isPayable } from "@/lib/status";
import { useApi } from "@/lib/useApi";
import { useSession } from "./Session";
import RequestRow from "./RequestRow";

const ACTION_COPY: Partial<Record<RequestSummary["status"], string>> = {
  quotation_available: "Quotation to review",
  awaiting_agreement: "Agreement to sign",
  awaiting_clarification: "Question from the team",
  awaiting_feedback: "Deliverables ready for feedback",
};

function useUnsentRequest(): boolean {
  return useSyncExternalStore(
    () => () => undefined,
    () => {
      try {
        const raw = window.sessionStorage.getItem("pp_request_in_progress");
        return !!raw && !!(JSON.parse(raw) as { serviceSlug?: string }).serviceSlug;
      } catch {
        return false;
      }
    },
    () => false,
  );
}

export default function Dashboard() {
  const { user } = useSession();
  const unsent = useUnsentRequest();
  const { data, error, loading, reload } = useApi(
    () => Promise.all([api.requests.list({ pageSize: 100 }), api.invoices.list({ pageSize: 100 })]),
    [],
  );

  const requests = data?.[0].items ?? [];
  const invoices = data?.[1].items ?? [];
  const due: InvoiceWithRequest[] = invoices.filter(isPayable);
  const actions = requests.filter((r) => ACTION_COPY[r.status]);
  const current = requests.filter((r) => r.status !== "draft" && !CLOSED.includes(r.status));
  const drafts = requests.filter((r) => r.status === "draft");

  return (
    <div className="wrap">
      <AppTitle
        kicker={<>Client portal · {user.reference}</>}
        title={<>Welcome back, {user.firstName}.</>}
        actions={
          <Link href="/request" className="btn btn--primary">
            Request a service <Arrow />
          </Link>
        }
      />

      {unsent && (
        <p className="form-note form-note--info" style={{ display: "block", marginBottom: 24 }}>
          You have an unsent request in this tab.{" "}
          <Link href="/request?resume=1" className="text-link">
            Continue it
          </Link>
        </p>
      )}

      {!data ? (
        loading ? <Loading lines={8} label="Loading your dashboard" /> : <ErrorNote message={error ?? "Couldn't load your dashboard."} onRetry={() => void reload()} />
      ) : (
        <div className="detail-grid">
          <div>
            <section className="panel" aria-labelledby="d-actions">
              <div className="panel__head">
                <h2 id="d-actions">Needs your attention</h2>
                <p>{actions.length + due.length ? `${actions.length + due.length} to do` : "Nothing right now"}</p>
              </div>
              {actions.length + due.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>You&apos;re all caught up. We&apos;ll email you when something needs you.</p>
              ) : (
                <ul className="ledger">
                  {due.map((inv) => (
                    <li key={inv.id}>
                      <Link href={`/portal/requests/${inv.request.id}`} className="ledger__row">
                        <div>
                          <span className="ledger__ref">{inv.reference}</span>
                          <span className="ledger__title">Invoice due: {inv.label}</span>
                          <span className="ledger__meta">
                            <span>{inv.request.title}</span>
                            {inv.dueDate && <span>Due {formatDate(inv.dueDate)}</span>}
                          </span>
                        </div>
                        <div className="ledger__side">
                          <span className="ledger__amount">{formatNaira(invoiceOutstanding(inv))}</span>
                          <Badge tone="action">Pay now</Badge>
                        </div>
                      </Link>
                    </li>
                  ))}
                  {actions.map((r) => (
                    <li key={r.id}>
                      <Link href={`/portal/requests/${r.id}`} className="ledger__row">
                        <div>
                          <span className="ledger__ref">{r.reference}</span>
                          <span className="ledger__title">{ACTION_COPY[r.status]}</span>
                          <span className="ledger__meta">
                            <span>{r.title}</span>
                          </span>
                        </div>
                        <div className="ledger__side">
                          <Badge tone="action">Open</Badge>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel" aria-labelledby="d-current">
              <div className="panel__head">
                <h2 id="d-current">Current projects</h2>
                <Link href="/portal/requests" className="link-arrow" style={{ fontSize: "0.875rem" }}>
                  All requests <Arrow />
                </Link>
              </div>
              {current.length ? (
                <ul className="ledger">
                  {current.map((r) => (
                    <RequestRow key={r.id} r={r} href={`/portal/requests/${r.id}`} />
                  ))}
                </ul>
              ) : (
                <Empty
                  action={
                    <Link href="/request" className="btn btn--primary">
                      Send your first brief <Arrow />
                    </Link>
                  }
                >
                  No active projects. Send a brief and we&apos;ll reply with a written quotation.
                </Empty>
              )}
            </section>
          </div>

          <aside className="detail-grid__side" aria-label="Shortcuts">
            {drafts.length > 0 && (
              <div className="side-card">
                <h2>Unsent drafts</h2>
                <ul className="catalogue-list" style={{ borderTop: 0 }}>
                  {drafts.map((d) => (
                    <li key={d.id}>
                      <Link href={`/request?draft=${d.id}`}>
                        <span className="catalogue-list__name">{d.title}</span>
                        <span className="catalogue-list__price">Continue</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="side-card">
              <h2>Your account</h2>
              <dl>
                <div>
                  <dt>Client reference</dt>
                  <dd className="money">{user.reference}</dd>
                </div>
                {user.organisation && (
                  <div>
                    <dt>Institution</dt>
                    <dd>{user.organisation.name}</dd>
                  </div>
                )}
                <div>
                  <dt>Paid to date</dt>
                  <dd className="money">{formatNaira(invoices.reduce((s, i) => s + i.paidKobo - i.refundedKobo, 0))}</dd>
                </div>
              </dl>
            </div>
            <div className="side-card">
              <h2>Need help?</h2>
              <p style={{ margin: 0, fontSize: "0.9375rem", color: "var(--ink-soft)" }}>
                Message us from any request, or <Link href="/contact" className="text-link">contact the team</Link>.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

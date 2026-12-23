"use client";

import Link from "next/link";
import { useState } from "react";
import { AppTitle, ErrorNote, Loading, StatusBadge } from "@/components/ui/bits";
import { useSession } from "@/components/portal/Session";
import AgreementPanel from "@/components/portal/request/AgreementPanel";
import AnswersList from "@/components/portal/request/AnswersList";
import Attachments from "@/components/portal/request/Attachments";
import Invoices from "@/components/portal/request/Invoices";
import Messages from "@/components/portal/request/Messages";
import QuotationView from "@/components/portal/request/QuotationView";
import StatusTimeline from "@/components/portal/request/StatusTimeline";
import { api } from "@/lib/api/endpoints";
import type { RequestStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import AssignmentsPanel from "./AssignmentsPanel";
import MilestonesEditor from "./MilestonesEditor";
import NextInstalment from "./NextInstalment";
import LegalHold from "./LegalHold";
import QuotationEditor from "./QuotationEditor";
import { RefundsPanel } from "./Refunds";
import StatusChanger from "./StatusChanger";

const QUOTABLE: RequestStatus[] = ["submitted", "under_review", "awaiting_clarification", "quotation_available"];
const PLANNABLE: RequestStatus[] = ["awaiting_payment", "confirmed", "in_progress", "quality_review", "awaiting_feedback", "revision_in_progress", "on_hold"];

export default function StaffRequestDetail({ id }: { id: string }) {
  const { user } = useSession();
  const { data: r, error, loading, reload, setData } = useApi(() => api.requests.get(id), [id]);
  const [quoting, setQuoting] = useState(false);

  const back = (
    <Link href="/staff/requests" className="back-link">
      <span aria-hidden="true">←</span> Inbox
    </Link>
  );

  if (!r) {
    return (
      <div className="wrap">
        {back}
        {loading ? <Loading lines={8} label="Loading request" /> : <ErrorNote message={error ?? "Request not found."} onRetry={() => void reload()} />}
      </div>
    );
  }

  const latestQuote = [...r.quotations].sort((a, b) => b.version - a.version)[0];
  const canQuote = QUOTABLE.includes(r.status);
  const isOps = user.roles.includes("operations_manager");
  const isFinance = user.roles.includes("finance_officer");

  return (
    <div className="wrap">
      <AppTitle
        back={back}
        kicker={
          <>
            {r.reference} · {r.service.name}
          </>
        }
        title={r.title}
        actions={<StatusBadge status={r.status} staff />}
      />

      {r.contentErasedAt && (
        <p className="form-note form-note--info" style={{ display: "block", marginBottom: 32 }}>
          The files, messages and form answers for this project were deleted on {formatDate(r.contentErasedAt)} under our retention schedule. The agreement and invoices are kept.
        </p>
      )}

      <div className="detail-grid">
        <div>
          <section className="panel" aria-labelledby="s-status">
            <div className="panel__head">
              <h2 id="s-status">Status</h2>
            </div>
            <StatusChanger key={r.status} detail={r} onChanged={setData} />
          </section>

          {r.status !== "draft" && (
            <section className="panel" aria-labelledby="s-team">
              <div className="panel__head">
                <h2 id="s-team">Team</h2>
              </div>
              <AssignmentsPanel detail={r} canManage={isOps} onChanged={() => void reload()} />
            </section>
          )}

          <section className="panel" aria-labelledby="s-quote">
            <div className="panel__head">
              <h2 id="s-quote">Quotation</h2>
              {canQuote && !quoting && (
                <button type="button" className="btn btn--primary" onClick={() => setQuoting(true)}>
                  {latestQuote ? "Revise quotation" : "Create quotation"}
                </button>
              )}
            </div>
            {quoting ? (
              <>
                <QuotationEditor
                  version={r.version}
                  requestId={r.id}
                  previous={latestQuote}
                  onSent={() => {
                    setQuoting(false);
                    void reload();
                  }}
                />
                <button type="button" className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setQuoting(false)}>
                  Cancel
                </button>
              </>
            ) : latestQuote ? (
              <div style={{ display: "grid", gap: 40 }}>
                {[...r.quotations]
                  .sort((a, b) => b.version - a.version)
                  .map((q) => (
                    <QuotationView key={q.id} quotation={q} canRespond={false} onChanged={() => void reload()} />
                  ))}
              </div>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                {canQuote ? "No quotation yet. Review the brief, then create one." : "No quotation was sent for this request."}
              </p>
            )}
          </section>

          <section className="panel" aria-labelledby="s-milestones">
            <div className="panel__head">
              <h2 id="s-milestones">Milestones</h2>
            </div>
            {PLANNABLE.includes(r.status) || r.milestones.length ? (
              <MilestonesEditor key={r.milestones.map((m) => m.id).join()} detail={r} onChanged={setData} />
            ) : (
              <p className="muted" style={{ margin: 0 }}>Milestones are planned once the agreement is signed.</p>
            )}
          </section>

          <section className="panel" aria-labelledby="s-messages">
            <div className="panel__head">
              <h2 id="s-messages">Messages</h2>
            </div>
            <Messages staff requestId={r.id} messages={r.messages} meId={user.id} onSent={(m) => setData((prev) => ({ ...prev!, messages: [...prev!.messages, m] }))} />
          </section>

          <section className="panel" aria-labelledby="s-files">
            <div className="panel__head">
              <h2 id="s-files">Files</h2>
            </div>
            <Attachments staff requestId={r.id} attachments={r.attachments} canUpload={r.status !== "cancelled"} onChanged={() => void reload()} />
          </section>

          <section className="panel" aria-labelledby="s-brief">
            <div className="panel__head">
              <h2 id="s-brief">Brief</h2>
            </div>
            <AnswersList serviceSlug={r.service.slug} answers={r.answers} />
          </section>

          {r.agreement && (
            <section className="panel" aria-labelledby="s-agreement">
              <div className="panel__head">
                <h2 id="s-agreement">Agreement</h2>
              </div>
              <AgreementPanel agreement={r.agreement} canSign={false} canRetryPdf={user.roles.includes("operations_manager")} onChanged={() => void reload()} />
            </section>
          )}

          <section className="panel" aria-labelledby="s-invoices">
            <div className="panel__head">
              <h2 id="s-invoices">Invoices</h2>
            </div>
            <Invoices invoices={r.invoices} canPay={false} />
            {isFinance && <NextInstalment detail={r} onIssued={() => void reload()} />}
          </section>

          <RefundsPanel detail={r} onChanged={() => void reload()} />

          <LegalHold detail={r} canManage={user.roles.includes("legal_officer")} onChanged={setData} />
        </div>

        <aside className="detail-grid__side" aria-label="Request summary">
          <div className="side-card">
            <h2>Client</h2>
            <dl>
              <div>
                <dt>Name</dt>
                <dd>{r.client.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${r.client.email}`} className="text-link" style={{ fontWeight: 600 }}>
                    {r.client.email}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="side-card">
            <h2>Details</h2>
            <dl>
              <div>
                <dt>Received</dt>
                <dd>{formatDate(r.createdAt)}</dd>
              </div>
              <div>
                <dt>Client deadline</dt>
                <dd>{r.deadline ? formatDate(r.deadline) : "None given"}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{formatDate(r.updatedAt)}</dd>
              </div>
            </dl>
          </div>
          <div className="side-card">
            <h2>Timeline</h2>
            <StatusTimeline detail={r} staff />
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { AppTitle, ErrorNote, Loading, StatusBadge } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { formatDate } from "@/lib/format";
import { STATUS, isPayable } from "@/lib/status";
import { useApi } from "@/lib/useApi";
import { useSession } from "./Session";
import AgreementPanel from "./request/AgreementPanel";
import AnswersList from "./request/AnswersList";
import Attachments from "./request/Attachments";
import Invoices from "./request/Invoices";
import Messages from "./request/Messages";
import Milestones from "./request/Milestones";
import QuotationView from "./request/QuotationView";
import StatusTimeline from "./request/StatusTimeline";

export default function ClientRequestDetail({ id }: { id: string }) {
  const { user } = useSession();
  const { data: r, error, loading, reload, setData } = useApi(() => api.requests.get(id), [id]);

  const back = (
    <Link href="/portal/requests" className="back-link">
      <span aria-hidden="true">←</span> All requests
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

  const openQuote = [...r.quotations].reverse().find((q) => q.status === "sent");
  const pastQuotes = r.quotations.filter((q) => q !== openQuote).sort((a, b) => b.version - a.version);
  const payable = r.invoices.filter(isPayable);
  const refresh = () => void reload();

  let action: React.ReactNode = null;
  if (r.status === "draft") {
    action = (
      <>
        <div className="panel__head">
          <h2>Finish your request</h2>
        </div>
        <p style={{ marginTop: 0 }}>This request hasn&apos;t been sent yet.</p>
        <Link href={`/request?draft=${r.id}`} className="btn btn--primary">
          Continue editing <Arrow />
        </Link>
      </>
    );
  } else if (r.status === "quotation_available" && openQuote) {
    action = (
      <>
        <div className="panel__head">
          <h2>Your quotation is ready</h2>
          <p>Review it, then accept or ask for changes.</p>
        </div>
        <QuotationView quotation={openQuote} canRespond onChanged={refresh} />
      </>
    );
  } else if (r.status === "awaiting_agreement" && r.agreement) {
    action = (
      <>
        <div className="panel__head">
          <h2>Sign the service agreement</h2>
          <p>Read it in full, then sign with your full legal name.</p>
        </div>
        <AgreementPanel agreement={r.agreement} canSign onChanged={refresh} />
      </>
    );
  } else if (payable.length) {
    action = (
      <>
        <div className="panel__head">
          <h2>Payment due</h2>
          <p>{r.status === "awaiting_payment" ? "Work starts once the first instalment is paid." : "Your next instalment is ready."}</p>
        </div>
        <Invoices invoices={payable} canPay />
      </>
    );
  } else if (r.status === "awaiting_clarification") {
    action = (
      <>
        <div className="panel__head">
          <h2>We have a question</h2>
        </div>
        <p style={{ marginTop: 0 }}>Please reply in the messages below, or upload anything we asked for.</p>
        <a href="#messages" className="btn btn--primary">
          Go to messages <Arrow />
        </a>
      </>
    );
  } else if (r.status === "awaiting_feedback") {
    action = (
      <>
        <div className="panel__head">
          <h2>Ready for your feedback</h2>
        </div>
        <p style={{ marginTop: 0 }}>Download the deliverables in Files, then tell us what you think in the messages.</p>
        <a href="#files" className="btn btn--primary">
          See files <Arrow />
        </a>
      </>
    );
  }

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
        actions={<StatusBadge status={r.status} />}
      />

      {r.contentErasedAt && (
        <p className="form-note form-note--info" style={{ display: "block", marginBottom: 32 }}>
          The files, messages and form answers for this project were deleted on {formatDate(r.contentErasedAt)} under our retention schedule. The agreement and invoices are kept.
        </p>
      )}

      <div className="detail-grid">
        <div>
          {action && (
            <section className="panel panel--action" aria-label="Action needed">
              {action}
            </section>
          )}

          {r.milestones.length > 0 && (
            <section className="panel" aria-labelledby="p-progress">
              <div className="panel__head">
                <h2 id="p-progress">Progress</h2>
              </div>
              <Milestones milestones={r.milestones} />
            </section>
          )}

          <section className="panel" id="messages" aria-labelledby="p-messages">
            <div className="panel__head">
              <h2 id="p-messages">Messages</h2>
            </div>
            <Messages requestId={r.id} messages={r.messages} meId={user.id} onSent={(m) => setData((prev) => ({ ...prev!, messages: [...prev!.messages, m] }))} />
          </section>

          <section className="panel" id="files" aria-labelledby="p-files">
            <div className="panel__head">
              <h2 id="p-files">Files</h2>
            </div>
            <Attachments requestId={r.id} attachments={r.attachments} canUpload={r.status !== "cancelled" && r.status !== "completed"} onChanged={refresh} />
          </section>

          <section className="panel" aria-labelledby="p-brief">
            <div className="panel__head">
              <h2 id="p-brief">Your brief</h2>
            </div>
            <AnswersList serviceSlug={r.service.slug} answers={r.answers} />
          </section>

          {r.agreement && r.status !== "awaiting_agreement" && (
            <section className="panel" aria-labelledby="p-agreement">
              <div className="panel__head">
                <h2 id="p-agreement">Agreement</h2>
              </div>
              <AgreementPanel agreement={r.agreement} canSign={false} onChanged={refresh} />
            </section>
          )}

          {r.invoices.length > 0 && (
            <section className="panel" aria-labelledby="p-invoices">
              <div className="panel__head">
                <h2 id="p-invoices">Invoices</h2>
              </div>
              <Invoices invoices={r.invoices} canPay={!payable.length} />
            </section>
          )}

          {pastQuotes.length > 0 && (
            <section className="panel" aria-labelledby="p-quotes">
              <div className="panel__head">
                <h2 id="p-quotes">{pastQuotes.length === 1 ? "Quotation" : "Quotations"}</h2>
              </div>
              <div style={{ display: "grid", gap: 40 }}>
                {pastQuotes.map((q) => (
                  <QuotationView key={q.id} quotation={q} canRespond={false} onChanged={refresh} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="detail-grid__side" aria-label="Request summary">
          <div className="side-card">
            <h2>Where it stands</h2>
            <p style={{ margin: 0, color: "var(--ink-soft)", fontSize: "0.9375rem" }}>{STATUS[r.status].hint}</p>
            <StatusTimeline detail={r} />
          </div>
          <div className="side-card">
            <h2>Details</h2>
            <dl>
              <div>
                <dt>Reference</dt>
                <dd className="money">{r.reference}</dd>
              </div>
              <div>
                <dt>Service</dt>
                <dd>
                  <Link href={`/services/${r.service.slug}`} className="text-link" style={{ fontWeight: 600 }}>
                    {r.service.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt>Sent</dt>
                <dd>{formatDate(r.createdAt)}</dd>
              </div>
              <div>
                <dt>Your deadline</dt>
                <dd>{r.deadline ? formatDate(r.deadline) : "None given"}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

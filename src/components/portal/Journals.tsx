"use client";

import Link from "next/link";
import { AppTitle, Badge, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { api, journalItems } from "@/lib/api/endpoints";
import type { Journal } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";

const STATUS: Record<Journal["status"], { text: string; tone: "neutral" | "done" | "alert" }> = {
  pending_verification: { text: "Pending verification", tone: "neutral" },
  verified: { text: "Verified", tone: "done" },
  rejected: { text: "Not verified", tone: "alert" },
};

export default function Journals() {
  const { data, error, loading, reload } = useApi(() => api.journals.list().then(journalItems), []);

  return (
    <div className="wrap">
      <AppTitle
        kicker="Client portal"
        title="Journals"
        lede="Register a journal once. After we verify it, publishing and DOI-advice requests for it move faster."
        actions={
          <Link href="/portal/journals/new" className="btn btn--primary">
            Register a journal <Arrow />
          </Link>
        }
      />

      {!data ? (
        loading ? <Loading lines={4} label="Loading journals" /> : <ErrorNote message={error ?? "Couldn't load journals."} onRetry={() => void reload()} />
      ) : data.length === 0 ? (
        <Empty
          action={
            <Link href="/portal/journals/new" className="btn btn--primary">
              Register a journal <Arrow />
            </Link>
          }
        >
          You haven&apos;t registered a journal yet.
        </Empty>
      ) : (
        <ul className="ledger">
          {data.map((j) => (
            <li key={j.id}>
              <div className="ledger__row">
                <div>
                  <span className="ledger__ref">{[j.issnPrint && `ISSN ${j.issnPrint}`, j.issnOnline && `eISSN ${j.issnOnline}`].filter(Boolean).join(" · ") || "No ISSN yet"}</span>
                  <span className="ledger__title">{j.title}</span>
                  <span className="ledger__meta">
                    <span>{j.publisher}</span>
                    <span>{j.frequency}</span>
                    <span>Registered {formatDate(j.createdAt)}</span>
                  </span>
                </div>
                <div className="ledger__side">
                  <Badge tone={STATUS[j.status].tone}>{STATUS[j.status].text}</Badge>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <section className="panel" style={{ marginTop: 40 }} aria-labelledby="doi-orders">
        <div className="panel__head">
          <h2 id="doi-orders">DOIs for your journal</h2>
        </div>
        <p style={{ marginTop: 0, maxWidth: "60ch" }}>
          A journal registers DOIs under its own Crossref prefix, or through a sponsor. We don&apos;t register DOIs ourselves, but
          we can help you apply, set up your metadata workflow and check each deposit.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link href="/request?service=crossref-membership-support" className="btn btn--ink">
            Get Crossref membership support <Arrow />
          </Link>
          <Link href="/doi" className="btn btn--ghost">
            How DOIs work
          </Link>
        </div>
      </section>
    </div>
  );
}

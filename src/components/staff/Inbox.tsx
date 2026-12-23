"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useState } from "react";
import { AppTitle, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import RequestRow from "@/components/portal/RequestRow";
import { api } from "@/lib/api/endpoints";
import type { RequestStatus } from "@/lib/api/types";
import { ALL_STATUSES, STATUS } from "@/lib/status";
import { useApi } from "@/lib/useApi";

const PAGE_SIZE = 20;
const QUICK: { label: string; status: RequestStatus | "" }[] = [
  { label: "All", status: "" },
  { label: "New", status: "submitted" },
  { label: "Under review", status: "under_review" },
  { label: "Awaiting payment", status: "awaiting_payment" },
  { label: "In progress", status: "in_progress" },
  { label: "QA review", status: "quality_review" },
];

export default function Inbox() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = (ALL_STATUSES.includes(params.get("status") as RequestStatus) ? params.get("status") : "") as RequestStatus | "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [q, setQ] = useState(params.get("q") ?? "");
  const query = useDeferredValue(q.trim());

  const { data, error, loading, reload } = useApi(() => api.requests.list({ status, q: query, page, pageSize: PAGE_SIZE }), [status, query, page]);

  const setParams = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="wrap">
      <AppTitle kicker="Staff desk" title="Requests" lede={data ? `${data.total.toLocaleString("en-GB")} ${status ? STATUS[status].staffLabel.toLowerCase() : "in total"}` : undefined} />

      <div className="toolbar">
        <div className="field">
          <label htmlFor="in-q">Search</label>
          <input
            id="in-q"
            className="input"
            type="search"
            placeholder="Reference, title, client name or email"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (page !== 1) setParams({ page: "" });
            }}
          />
        </div>
        <div className="field" style={{ flex: "0 1 260px" }}>
          <label htmlFor="in-status">Status</label>
          <select id="in-status" className="input" value={status} onChange={(e) => setParams({ status: e.target.value, page: "" })}>
            <option value="">All statuses</option>
            {ALL_STATUSES.filter((s) => s !== "draft").map((s) => (
              <option key={s} value={s}>
                {STATUS[s].staffLabel}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="filters filters--tight" role="group" aria-label="Quick filters">
        {QUICK.map((f) => (
          <button key={f.label} type="button" aria-pressed={status === f.status} onClick={() => setParams({ status: f.status, page: "" })}>
            {f.label}
          </button>
        ))}
      </div>

      {!data ? (
        loading ? <Loading lines={8} label="Loading requests" /> : <ErrorNote message={error ?? "Couldn't load requests."} onRetry={() => void reload()} />
      ) : data.items.length === 0 ? (
        <Empty>{query ? `Nothing matches “${query}”.` : "No requests here."}</Empty>
      ) : (
        <>
          <ul className="ledger" aria-busy={loading}>
            {data.items.map((r) => (
              <RequestRow key={r.id} r={r} href={`/staff/requests/${r.id}`} staff />
            ))}
          </ul>
          {pages > 1 && (
            <nav aria-label="Pages" style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 24 }}>
              <button type="button" className="btn btn--ghost" disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) })}>
                Previous
              </button>
              <span className="faint" style={{ fontSize: "0.875rem" }}>
                Page {page} of {pages}
              </span>
              <button type="button" className="btn btn--ghost" disabled={page >= pages} onClick={() => setParams({ page: String(page + 1) })}>
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

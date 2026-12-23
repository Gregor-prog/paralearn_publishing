"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { AppTitle, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { CLIENT_FILTERS } from "@/lib/status";
import { useApi } from "@/lib/useApi";
import RequestRow from "./RequestRow";

export default function RequestsList() {
  const [filter, setFilter] = useState(0);
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim());
  const { data, error, loading, reload } = useApi(() => api.requests.list({ q: query, pageSize: 100 }), [query]);

  const group = CLIENT_FILTERS[filter];
  const items = (data?.items ?? []).filter((r) => !group.statuses.length || group.statuses.includes(r.status));
  const count = (i: number) => (data?.items ?? []).filter((r) => !CLIENT_FILTERS[i].statuses.length || CLIENT_FILTERS[i].statuses.includes(r.status)).length;

  return (
    <div className="wrap">
      <AppTitle
        kicker="Client portal"
        title="Requests"
        actions={
          <Link href="/request" className="btn btn--primary">
            New request <Arrow />
          </Link>
        }
      />

      <div className="toolbar">
        <div className="field">
          <label htmlFor="rq-search">Search</label>
          <input id="rq-search" className="input" type="search" placeholder="Title or reference" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="filters filters--tight" role="group" aria-label="Filter by status">
        {CLIENT_FILTERS.map((f, i) => (
          <button key={f.label} type="button" aria-pressed={filter === i} onClick={() => setFilter(i)}>
            {f.label}
            {data ? ` (${count(i)})` : ""}
          </button>
        ))}
      </div>

      {!data ? (
        loading ? <Loading lines={8} label="Loading requests" /> : <ErrorNote message={error ?? "Couldn't load requests."} onRetry={() => void reload()} />
      ) : items.length ? (
        <ul className="ledger" aria-busy={loading}>
          {items.map((r) => (
            <RequestRow key={r.id} r={r} href={r.status === "draft" ? `/request?draft=${r.id}` : `/portal/requests/${r.id}`} />
          ))}
        </ul>
      ) : (
        <Empty
          action={
            filter === 0 && !query ? (
              <Link href="/request" className="btn btn--primary">
                Request a service <Arrow />
              </Link>
            ) : undefined
          }
        >
          {query ? `Nothing matches “${query}”.` : filter === 0 ? "You haven't sent any requests yet." : `No requests in “${group.label}”.`}
        </Empty>
      )}
    </div>
  );
}

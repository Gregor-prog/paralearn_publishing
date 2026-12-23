"use client";

import { useDeferredValue, useState } from "react";
import { AppTitle, Badge, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { api } from "@/lib/api/endpoints";
import { formatDate } from "@/lib/format";
import { CLIENTS_ROLES, hasRole, ROLE_LABEL } from "@/lib/status";
import { useApi } from "@/lib/useApi";
import { useSession } from "@/components/portal/Session";

export default function Clients() {
  const { user } = useSession();
  if (hasRole(user, CLIENTS_ROLES)) return <ClientList />;
  return (
    <div className="wrap">
      <AppTitle kicker="Staff desk" title="Clients" />
      <Empty>Your role doesn&apos;t include the client list. You can see the client on each request you work on.</Empty>
    </div>
  );
}

function ClientList() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const query = useDeferredValue(q.trim());
  const { data, error, loading, reload } = useApi(() => api.admin.clients({ q: query, page, pageSize: 20 }), [query, page]);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="wrap">
      <AppTitle kicker="Staff desk" title="Clients" lede={data ? `${data.total.toLocaleString("en-GB")} ${data.total === 1 ? "account" : "accounts"}` : undefined} />
      <div className="toolbar">
        <div className="field">
          <label htmlFor="cl-q">Search</label>
          <input
            id="cl-q"
            className="input"
            type="search"
            placeholder="Name, email, reference or institution"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {!data ? (
        loading ? <Loading lines={8} label="Loading clients" /> : <ErrorNote message={error ?? "Couldn't load clients."} onRetry={() => void reload()} />
      ) : data.items.length === 0 ? (
        <Empty>{query ? `No clients match “${query}”.` : "No clients yet."}</Empty>
      ) : (
        <>
          <ul className="ledger" aria-busy={loading}>
            {data.items.map((u) => (
              <li key={u.id}>
                <div className="ledger__row">
                  <div>
                    <span className="ledger__ref">{u.reference}</span>
                    <span className="ledger__title">
                      {u.firstName} {u.lastName}
                    </span>
                    <span className="ledger__meta">
                      <a href={`mailto:${u.email}`} className="text-link" style={{ fontWeight: 600 }}>
                        {u.email}
                      </a>
                      {u.phone && <span>{u.phone}</span>}
                      {u.organisation && <span>{u.organisation.name}</span>}
                      <span>Joined {formatDate(u.createdAt)}</span>
                    </span>
                  </div>
                  <div className="ledger__side">
                    <Badge tone={u.emailVerified ? "neutral" : "muted"}>{u.emailVerified ? u.roles.map((r) => ROLE_LABEL[r]).join(", ") : "Unverified"}</Badge>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <nav aria-label="Pages" style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 24 }}>
              <button type="button" className="btn btn--ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span className="faint" style={{ fontSize: "0.875rem" }}>
                Page {page} of {pages}
              </span>
              <button type="button" className="btn btn--ghost" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

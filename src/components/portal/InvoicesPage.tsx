"use client";

import Link from "next/link";
import { AppTitle, Badge, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { api } from "@/lib/api/endpoints";
import { formatDate, formatNaira } from "@/lib/format";
import { INVOICE_STATUS, invoiceOutstanding, isPayable } from "@/lib/status";
import { useApi } from "@/lib/useApi";
import { usePay } from "./request/Invoices";

export default function InvoicesPage() {
  const { data, error, loading, reload } = useApi(() => api.invoices.list({ pageSize: 100 }), []);
  const { pay, paying, error: payError } = usePay();
  const items = data?.items ?? [];
  const outstanding = items.filter(isPayable).reduce((s, i) => s + invoiceOutstanding(i), 0);
  const paid = items.reduce((s, i) => s + i.paidKobo - i.refundedKobo, 0);

  return (
    <div className="wrap">
      <AppTitle kicker="Client portal" title="Invoices" lede="Every invoice across your projects. Payments are confirmed with Paystack before they show as paid." />

      {!data ? (
        loading ? <Loading lines={6} label="Loading invoices" /> : <ErrorNote message={error ?? "Couldn't load invoices."} onRetry={() => void reload()} />
      ) : items.length === 0 ? (
        <Empty>No invoices yet. They&apos;re issued after you sign a project agreement.</Empty>
      ) : (
        <>
          <div className="stats" style={{ marginBottom: 32 }}>
            <div className="stat">
              <span className="stat__value money">{formatNaira(outstanding)}</span>
              <span className="stat__label">Outstanding</span>
            </div>
            <div className="stat">
              <span className="stat__value money">{formatNaira(paid)}</span>
              <span className="stat__label">Paid to date</span>
            </div>
          </div>
          <ul className="ledger">
            {items.map((inv) => (
              <li key={inv.id}>
                <div className="ledger__row">
                  <div>
                    <span className="ledger__ref">{inv.reference}</span>
                    <span className="ledger__title">{inv.label}</span>
                    <span className="ledger__meta">
                      <Link href={`/portal/requests/${inv.request.id}`} className="text-link" style={{ fontWeight: 600 }}>
                        {inv.request.reference} · {inv.request.title}
                      </Link>
                      <span>Issued {formatDate(inv.issuedAt)}</span>
                      {inv.dueDate && <span>Due {formatDate(inv.dueDate)}</span>}
                    </span>
                  </div>
                  <div className="ledger__side">
                    <span className="ledger__amount">{formatNaira(inv.amountKobo)}</span>
                    <Badge tone={INVOICE_STATUS[inv.status].tone}>{INVOICE_STATUS[inv.status].label}</Badge>
                    {isPayable(inv) && (
                      <button type="button" className="btn btn--primary" onClick={() => pay(inv)} disabled={paying !== null}>
                        {paying === inv.id ? "Opening Paystack…" : `Pay ${formatNaira(invoiceOutstanding(inv))}`}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {payError && (
            <p className="form-note form-note--error" role="alert" style={{ marginTop: 16 }}>
              {payError}
            </p>
          )}
        </>
      )}
    </div>
  );
}

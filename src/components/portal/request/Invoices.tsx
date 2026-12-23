"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/bits";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { Invoice } from "@/lib/api/types";
import { formatDate, formatNaira } from "@/lib/format";
import { INVOICE_STATUS, invoiceOutstanding, isPayable } from "@/lib/status";

/** Paystack checkout URLs only (or a same-site path in mock mode); never follow anything else. */
export function isSafeCheckoutUrl(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (u.hostname === "paystack.com" || u.hostname.endsWith(".paystack.com") || u.hostname.endsWith(".paystack.co"));
  } catch {
    return false;
  }
}

export function usePay() {
  const [paying, setPaying] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pay = async (inv: Invoice) => {
    setPaying(inv.id);
    setError(null);
    try {
      const { authorizationUrl } = await api.invoices.pay(inv.id);
      if (!isSafeCheckoutUrl(authorizationUrl)) throw new Error("We couldn't open the payment page. Please contact us.");
      window.location.assign(authorizationUrl);
    } catch (err) {
      setError(errorMessage(err));
      setPaying(null);
    }
  };
  return { pay, paying, error };
}

export default function Invoices({ invoices, canPay }: { invoices: Invoice[]; canPay: boolean }) {
  const { pay, paying, error } = usePay();
  if (!invoices.length) return <p className="muted">Invoices appear here after the agreement is signed.</p>;
  return (
    <div>
      <ul className="ledger">
        {invoices.map((inv) => {
          const st = INVOICE_STATUS[inv.status];
          const due = invoiceOutstanding(inv);
          return (
            <li key={inv.id}>
              <div className="ledger__row">
                <div>
                  <span className="ledger__ref">{inv.reference}</span>
                  <span className="ledger__title">{inv.label}</span>
                  <span className="ledger__meta">
                    <span>Issued {formatDate(inv.issuedAt)}</span>
                    {inv.dueDate && <span>Due {formatDate(inv.dueDate)}</span>}
                    {inv.paidKobo > 0 && inv.paidKobo < inv.amountKobo && <span>Paid {formatNaira(inv.paidKobo)}</span>}
                    {inv.refundedKobo > 0 && <span>Refunded {formatNaira(inv.refundedKobo)}</span>}
                  </span>
                </div>
                <div className="ledger__side">
                  <span className="ledger__amount">{formatNaira(inv.amountKobo)}</span>
                  <Badge tone={st.tone}>{st.label}</Badge>
                  {canPay && isPayable(inv) && (
                    <button type="button" className="btn btn--primary" onClick={() => pay(inv)} disabled={paying !== null}>
                      {paying === inv.id ? "Opening Paystack…" : `Pay ${formatNaira(due)}`}
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {canPay && invoices.some(isPayable) && (
        <p className="faint" style={{ fontSize: "0.8125rem", marginTop: 12 }}>
          You&apos;ll pay on Paystack&apos;s secure page by card, bank transfer or USSD, then come back here. We confirm every payment with Paystack before marking it paid.
        </p>
      )}
      {error && (
        <p className="form-note form-note--error" role="alert" style={{ marginTop: 12 }}>
          {error}
        </p>
      )}
    </div>
  );
}

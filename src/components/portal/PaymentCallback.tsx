"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppTitle, Loading } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { PaymentVerification } from "@/lib/api/types";
import { formatNaira } from "@/lib/format";

/**
 * Paystack redirects here with ?reference= (and ?trxref=). The redirect proves nothing on its own:
 * we ask the API to verify the transaction with Paystack and only then show the outcome.
 */
export default function PaymentCallback() {
  const params = useSearchParams();
  const reference = params.get("reference") || params.get("trxref") || "";
  const [result, setResult] = useState<PaymentVerification | null>(null);
  const [error, setError] = useState<string | null>(reference ? null : "This page needs a payment reference. If you were charged, your invoice will update once Paystack confirms the payment.");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!reference) return;
    let live = true;
    api.payments.verify(reference).then(
      (r) => {
        if (!live) return;
        setResult(r);
        setError(null);
      },
      (err) => live && setError(errorMessage(err)),
    );
    return () => {
      live = false;
    };
  }, [reference, attempt]);

  // Pending payments (e.g. bank transfer) settle a little later: check again a few times.
  useEffect(() => {
    if (result?.status !== "pending" || attempt >= 5) return;
    const t = setTimeout(() => setAttempt((a) => a + 1), 5000);
    return () => clearTimeout(t);
  }, [result, attempt]);

  const title =
    !result && !error ? "Confirming your payment…" :
    result?.status === "success" ? "Payment received" :
    result?.status === "pending" ? "Payment pending" :
    result?.status === "failed" ? "Payment didn't go through" : "We couldn't confirm this payment";

  return (
    <div className="wrap" style={{ maxWidth: 760 }}>
      <AppTitle kicker={reference ? `Reference ${reference}` : "Payment"} title={title} />
      <div aria-live="polite">
        {!result && !error && <Loading lines={3} label="Checking with Paystack" />}

        {result?.status === "success" && (
          <div role="status">
            <p className="lede" style={{ marginBottom: 24 }}>
              Thank you. {formatNaira(result.invoice.paidKobo)} has been paid against invoice {result.invoice.reference} ({result.invoice.label}). A receipt is on its way to your email.
            </p>
          </div>
        )}
        {result?.status === "pending" && (
          <p className="lede" style={{ marginBottom: 24 }}>
            Paystack hasn&apos;t confirmed this payment yet. That&apos;s normal for some bank transfers. We&apos;ll keep checking; you can also leave this page and the invoice will update on its own.
          </p>
        )}
        {result?.status === "failed" && (
          <p className="form-note form-note--error" role="alert" style={{ marginBottom: 24 }}>
            No money was taken for invoice {result.invoice.reference}. You can try again from your invoices.
          </p>
        )}
        {error && (
          <p className="form-note form-note--error" role="alert" style={{ marginBottom: 24 }}>
            {error}
          </p>
        )}

        {(result || error) && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/portal/invoices" className="btn btn--primary">
              Go to invoices <Arrow />
            </Link>
            <Link href="/portal" className="btn btn--ghost">
              Dashboard
            </Link>
            {error && reference && (
              <button type="button" className="btn btn--ghost" onClick={() => { setError(null); setAttempt((a) => a + 1); }}>
                Check again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

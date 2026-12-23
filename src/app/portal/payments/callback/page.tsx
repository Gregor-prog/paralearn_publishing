import { Suspense } from "react";
import PaymentCallback from "@/components/portal/PaymentCallback";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Payment" };

export default function Page() {
  return (
    <Suspense fallback={<div className="wrap"><Loading lines={3} /></div>}>
      <PaymentCallback />
    </Suspense>
  );
}

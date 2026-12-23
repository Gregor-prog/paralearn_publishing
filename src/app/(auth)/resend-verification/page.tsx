import { Suspense } from "react";
import EmailOnlyForm from "@/components/auth/EmailOnlyForm";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Resend verification" };

export default function Page() {
  return (
    <Suspense fallback={<Loading lines={3} />}>
      <EmailOnlyForm kind="verify" />
    </Suspense>
  );
}

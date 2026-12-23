import { Suspense } from "react";
import EmailOnlyForm from "@/components/auth/EmailOnlyForm";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Forgot password" };

export default function Page() {
  return (
    <Suspense fallback={<Loading lines={3} />}>
      <EmailOnlyForm kind="reset" />
    </Suspense>
  );
}

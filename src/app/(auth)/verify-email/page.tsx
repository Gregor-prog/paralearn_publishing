import { Suspense } from "react";
import VerifyEmail from "@/components/auth/VerifyEmail";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Verify your email" };

export default function Page() {
  return (
    <Suspense fallback={<Loading lines={3} />}>
      <VerifyEmail />
    </Suspense>
  );
}

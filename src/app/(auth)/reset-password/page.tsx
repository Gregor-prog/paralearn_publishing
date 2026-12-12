import { Suspense } from "react";
import ResetPassword from "@/components/auth/ResetPassword";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Reset password" };

export default function Page() {
  return (
    <Suspense fallback={<Loading lines={3} />}>
      <ResetPassword />
    </Suspense>
  );
}

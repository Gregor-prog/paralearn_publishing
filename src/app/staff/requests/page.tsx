import { Suspense } from "react";
import Inbox from "@/components/staff/Inbox";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Requests" };

export default function Page() {
  return (
    <Suspense fallback={<div className="wrap"><Loading lines={8} /></div>}>
      <Inbox />
    </Suspense>
  );
}

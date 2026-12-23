import { Suspense } from "react";
import RegisterForm from "@/components/auth/RegisterForm";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loading lines={6} />}>
      <RegisterForm />
    </Suspense>
  );
}

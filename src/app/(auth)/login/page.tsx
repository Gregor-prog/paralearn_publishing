import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";
import { Loading } from "@/components/ui/bits";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading lines={4} />}>
      <LoginForm />
    </Suspense>
  );
}

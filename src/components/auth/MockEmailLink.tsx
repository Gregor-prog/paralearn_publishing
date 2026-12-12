"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MOCK_MODE } from "@/lib/api/client";

/** Mock mode only: shows the link the "email" would contain, so the flow can be clicked through. */
export default function MockEmailLink({ email, kind }: { email: string; kind: "verify" | "reset" }) {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    if (!MOCK_MODE) return;
    let live = true;
    void import("@/lib/api/mock/server").then(({ mockTokenFor }) => {
      if (live) setToken(mockTokenFor(email, kind));
    });
    return () => {
      live = false;
    };
  }, [email, kind]);
  if (!MOCK_MODE || !token) return null;
  const href = kind === "verify" ? `/verify-email?token=${encodeURIComponent(token)}` : `/reset-password?token=${encodeURIComponent(token)}`;
  return (
    <p className="form-note form-note--info" style={{ display: "block", margin: "16px 0" }}>
      <strong>Demo inbox:</strong> the email would contain this link.{" "}
      <Link href={href} className="text-link">
        {kind === "verify" ? "Verify my email" : "Choose a new password"}
      </Link>
    </p>
  );
}

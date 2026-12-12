import type { Metadata } from "next";
import AppShell from "@/components/portal/AppShell";
import { PRIVATE_METADATA } from "@/lib/metadata";

export const metadata: Metadata = { ...PRIVATE_METADATA, title: { default: "Client portal", template: "%s · Client portal | Parakletus Publishing" } };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <AppShell area="client">{children}</AppShell>;
}

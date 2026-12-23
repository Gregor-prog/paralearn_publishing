import type { Metadata } from "next";
import AppShell from "@/components/portal/AppShell";
import { PRIVATE_METADATA } from "@/lib/metadata";

export const metadata: Metadata = { ...PRIVATE_METADATA, title: { default: "Staff desk", template: "%s · Staff desk | Parakletus Publishing" } };

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <AppShell area="staff">{children}</AppShell>;
}

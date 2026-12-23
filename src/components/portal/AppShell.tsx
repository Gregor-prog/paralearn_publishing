"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import logo from "@/assets/logo_1.jpg";
import { MockBanner } from "@/components/ui/MockBanner";
import { Loading } from "@/components/ui/bits";
import { Arrow } from "@/components/ui/Arrow";
import { CLIENTS_ROLES, FINANCE_ROLES, isStaff, REFUND_ROLES } from "@/lib/status";
import type { Role } from "@/lib/api/types";
import { TwoFactorGate } from "@/components/staff/TwoFactor";
import { SessionProvider, useSession } from "./Session";

type Area = "client" | "staff";

const TABS: Record<Area, { href: string; label: string; exact?: boolean; roles?: Role[] }[]> = {
  client: [
    { href: "/portal", label: "Dashboard", exact: true },
    { href: "/portal/requests", label: "Requests" },
    { href: "/portal/invoices", label: "Invoices" },
    { href: "/portal/journals", label: "Journals" },
    { href: "/portal/profile", label: "Profile" },
  ],
  staff: [
    { href: "/staff", label: "Overview", exact: true },
    { href: "/staff/requests", label: "Requests" },
    { href: "/staff/clients", label: "Clients", roles: CLIENTS_ROLES },
    { href: "/staff/finance", label: "Finance", roles: FINANCE_ROLES },
    { href: "/staff/refunds", label: "Refunds", roles: REFUND_ROLES },
    { href: "/staff/team", label: "Team", roles: ["system_admin"] },
    { href: "/staff/profile", label: "Profile" },
  ],
};

function Header({ area }: { area: Area }) {
  const pathname = usePathname() ?? "";
  const { user, signOut } = useSession();
  const staff = isStaff(user);
  const tabs = useRef<HTMLUListElement>(null);

  // On a phone the tabs scroll sideways: keep the current one in view.
  useEffect(() => {
    const list = tabs.current;
    const tab = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !tab) return;
    const box = list.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    list.scrollLeft += t.left + t.width / 2 - (box.left + box.width / 2);
  }, [pathname]);

  return (
    <header className={`app-head ${area === "staff" ? "app-head--cloth" : ""}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="wrap">
        <div className="app-head__bar">
          <span className="app-head__area">
            <Link href="/" className="brand" aria-label="Parakletus Publishing website">
              <Image src={logo} alt="" width={36} height={36} />
              <span className="brand__name" style={{ fontSize: "1.25rem" }}>
                Parakletus{" "}
                <small>Publishing</small>
              </span>
            </Link>
            <span className="app-head__label">{area === "staff" ? "Staff desk" : "Client portal"}</span>
          </span>
          <span className="app-head__user">
            <span className="app-head__name" title={user.email}>
              {user.firstName} {user.lastName}
            </span>
            {staff && area === "client" && (
              <Link href="/staff" className="app-head__btn">
                Staff desk
              </Link>
            )}
            {area === "staff" && (
              <Link href="/portal" className="app-head__btn">
                Client view
              </Link>
            )}
            <button type="button" className="app-head__btn" onClick={() => void signOut()}>
              Sign out
            </button>
          </span>
        </div>
        <nav aria-label={area === "staff" ? "Staff desk" : "Client portal"}>
          <ul className="app-tabs" ref={tabs}>
            {TABS[area].filter((t) => !t.roles || t.roles.some((r) => user?.roles.includes(r))).map((t) => {
              const active = t.exact ? pathname === t.href : pathname === t.href || pathname.startsWith(`${t.href}/`);
              return (
                <li key={t.href}>
                  <Link href={t.href} aria-current={active ? "page" : undefined}>
                    {t.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** Staff who must have two-factor sign-in see only its setup; the API refuses everything else too. */
function MfaGate({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  return user.mfa.required && !user.mfa.enabled ? <TwoFactorGate /> : <>{children}</>;
}

function StaffGate({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  if (isStaff(user)) return <>{children}</>;
  return (
    <div className="wrap">
      <div className="empty">
        <p>The staff desk is only for Parakletus team members. Your account is a client account.</p>
        <Link href="/portal" className="btn btn--primary">
          Go to your portal <Arrow />
        </Link>
      </div>
    </div>
  );
}

export default function AppShell({ area, children }: { area: Area; children: React.ReactNode }) {
  return (
    <div className="app">
      <MockBanner />
      <SessionProvider
        fallback={
          <div className="wrap" style={{ paddingTop: 48 }}>
            <Loading lines={6} label="Loading your account" />
          </div>
        }
      >
        <Header area={area} />
        <main id="main" className="app-main">
          <MfaGate>{area === "staff" ? <StaffGate>{children}</StaffGate> : children}</MfaGate>
        </main>
        <footer className="app-foot">
          <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: "6px 20px", justifyContent: "space-between" }}>
            <span>Parakletus Publishing · Port Harcourt · Times shown in West Africa Time (WAT)</span>
            <span>
              <Link href="/policies/privacy">Privacy</Link> · <Link href="/policies/terms">Terms</Link> · <Link href="/contact">Help</Link>
            </span>
          </div>
        </footer>
      </SessionProvider>
    </div>
  );
}

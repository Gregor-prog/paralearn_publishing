"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import logo from "@/assets/logo_1.jpg";
import { Arrow } from "@/components/ui/Arrow";

const NAV_ITEMS = [
  { label: "Services", href: "/services" },
  { label: "Institutions", href: "/institutions" },
  { label: "DOIs", href: "/doi" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const SHEET_EXTRA = [
  { label: "ISBN tool", href: "/barcode-gen" },
  { label: "Client portal", href: "/portal" },
];

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/blog") return pathname === "/blog" || pathname === "/article";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const [lastPath, setLastPath] = useState(pathname);

  // Close the sheet on navigation.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav">
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="wrap nav__inner">
        <Link href="/" className="brand" aria-label="Parakletus Publishing · Port Harcourt, home">
          <Image src={logo} alt="" width={40} height={40} priority />
          <span className="brand__name">
            Parakletus{" "}
            <small>Publishing · Port Harcourt</small>
          </span>
        </Link>

        <nav aria-label="Main">
          <ul className="nav__links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__actions">
          <Link href="/portal" className="nav__portal">
            Sign in
          </Link>
          <Link href="/request" className="btn btn--primary nav__cta">
            Request a service <Arrow />
          </Link>
          <button
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              {open ? (
                <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="nav__sheet" data-open={open}>
        <div>
          <div className="wrap">
            <ul>
              <li>
                <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
                  Home <span>00</span>
                </Link>
              </li>
              {[...NAV_ITEMS, ...SHEET_EXTRA].map((item, i) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
                    {item.label} <span>{String(i + 1).padStart(2, "0")}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/request" className="btn btn--primary">
              Request a service <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

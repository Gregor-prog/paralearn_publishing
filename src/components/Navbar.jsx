import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logo from "../assets/logo_1.jpg";
import { Arrow } from "./ui";

const NAV_ITEMS = [
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/blog" },
  { label: "ISBN tool", href: "/barcode-gen" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav">
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="wrap nav__inner">
        <Link to="/" className="brand" aria-label="Parakletus Publishing, home">
          <img src={logo} alt="" width="40" height="40" />
          <span className="brand__name">
            Parakletus
            <small>Publishing · Port Harcourt</small>
          </span>
        </Link>

        <nav aria-label="Main">
          <ul className="nav__links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink to={item.href}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__actions">
          <Link to="/contact" className="btn btn--primary nav__cta">
            Start your book <Arrow />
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
                <NavLink to="/" end>Home <span>00</span></NavLink>
              </li>
              {NAV_ITEMS.map((item, i) => (
                <li key={item.href}>
                  <NavLink to={item.href}>
                    {item.label} <span>{String(i + 1).padStart(2, "0")}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
            <Link to="/contact" className="btn btn--primary">
              Start your book <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

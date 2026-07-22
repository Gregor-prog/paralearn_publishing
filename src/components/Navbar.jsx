import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo_1.jpg";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" && window.innerWidth < 860);
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 860;
      setIsMobile(mobile);
      if (!mobile) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navItems = [
    { key: "home", label: "Home", href: "/" },
    { key: "about", label: "About", href: "/about" },
    { key: "services", label: "Services", href: "/services" },
    { key: "blog", label: "Blog", href: "/blog" },
    { key: "tools", label: "Tools", href: "/barcode-gen" },
  ];

  const isCurrent = (href) => {
    if (href === "/" && location.pathname === "/") return true;
    if (href !== "/" && location.pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        width: "100%",
        background: "#F3EEE3",
        borderBottom: "1px solid rgba(26,25,23,0.1)",
        fontFamily: "'Manrope', sans-serif",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          position: "relative",
          boxSizing: "border-box",
        }}
      >
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            textDecoration: "none",
            flexShrink: 0,
          }}
        >
          <img
            src={logo}
            alt="Parakletus Publishing"
            style={{ width: "38px", height: "38px", objectFit: "contain", borderRadius: "8px", display: "block" }}
          />
          <span
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 800,
              fontSize: "17px",
              color: "#1A1917",
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
            }}
          >
            Parakletus {!isMobile && <span style={{ color: "#4A3AEB" }}>Publishing</span>}
          </span>
        </Link>

        {!isMobile && (
          <nav style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {navItems.map((item) => {
              const active = isCurrent(item.href);
              return (
                <Link
                  key={item.key}
                  to={item.href}
                  style={{
                    padding: "9px 16px",
                    borderRadius: "100px",
                    textDecoration: "none",
                    fontSize: "13px",
                    fontWeight: active ? 800 : 600,
                    letterSpacing: "0.03em",
                    textTransform: "uppercase",
                    color: active ? "#4A3AEB" : "#1A1917",
                    background: active ? "rgba(74,58,235,0.1)" : "transparent",
                    transition: "all 0.2s ease",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
          <Link
            to="/contact"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              borderRadius: "100px",
              border: "1.5px solid #1A1917",
              textDecoration: "none",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              color: "#1A1917",
              whiteSpace: "nowrap",
              transition: "all 0.2s ease",
            }}
          >
            Contact
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "18px",
                height: "18px",
                borderRadius: "50%",
                background: "#DCF454",
                fontSize: "11px",
                color: "#1A1917",
              }}
            >
              ↗
            </span>
          </Link>

          {isMobile && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                border: "1.5px solid #1A1917",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
                padding: 0,
              }}
            >
              <span style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "center" }}>
                <span style={{ width: "16px", height: "2px", background: "#1A1917", display: "block", borderRadius: "2px" }}></span>
                <span style={{ width: "16px", height: "2px", background: "#1A1917", display: "block", borderRadius: "2px" }}></span>
                <span style={{ width: "16px", height: "2px", background: "#1A1917", display: "block", borderRadius: "2px" }}></span>
              </span>
            </button>
          )}
        </div>

        {menuOpen && isMobile && (
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              background: "#FCFAF6",
              borderBottom: "1px solid rgba(26,25,23,0.12)",
              boxShadow: "0 16px 32px rgba(26,25,23,0.14)",
              padding: "12px 24px 20px",
              display: "flex",
              flexDirection: "column",
              gap: "2px",
              boxSizing: "border-box",
            }}
          >
            {navItems.map((item) => {
              const active = isCurrent(item.href);
              return (
                <Link
                  key={item.key}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    padding: "12px 8px",
                    textDecoration: "none",
                    fontSize: "15px",
                    fontWeight: active ? 800 : 600,
                    color: active ? "#4A3AEB" : "#1A1917",
                    borderBottom: "1px solid rgba(26,25,23,0.08)",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}

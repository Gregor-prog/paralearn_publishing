import React, { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo_1.jpg";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSent(true);
    }
  };

  return (
    <footer
      style={{
        background: "#F3EEE3",
        borderTop: "1px solid rgba(26,25,23,0.12)",
        fontFamily: "'Manrope', sans-serif",
        color: "#1A1917",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "64px 24px 32px",
          display: "flex",
          flexWrap: "wrap",
          gap: "48px",
          justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        <div style={{ flex: "1 1 240px", maxWidth: "320px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <img
              src={logo}
              alt="Parakletus Publishing"
              style={{ width: "36px", height: "36px", objectFit: "contain", borderRadius: "8px" }}
            />
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "16px", color: "#1A1917" }}>
              Parakletus Publishing
            </span>
          </Link>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.6, color: "#726C60", maxWidth: "280px" }}>
            Bringing the writer in you to life — with personalized support and AI-powered publishing tools.
          </p>
          <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                border: "1.5px solid rgba(26,25,23,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
                color: "#1A1917",
                fontSize: "11px",
                fontWeight: 700,
                transition: "all 0.2s ease",
              }}
            >
              IG
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                border: "1.5px solid rgba(26,25,23,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
                color: "#1A1917",
                fontSize: "11px",
                fontWeight: 700,
                transition: "all 0.2s ease",
              }}
            >
              X
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                border: "1.5px solid rgba(26,25,23,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
                color: "#1A1917",
                fontSize: "11px",
                fontWeight: 700,
                transition: "all 0.2s ease",
              }}
            >
              in
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                border: "1.5px solid rgba(26,25,23,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
                color: "#1A1917",
                fontSize: "11px",
                fontWeight: 700,
                transition: "all 0.2s ease",
              }}
            >
              f
            </a>
          </div>
        </div>

        <div style={{ flex: "0 1 140px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "#1A1917",
              marginBottom: "4px",
            }}
          >
            Quick Links
          </span>
          <Link to="/" style={{ textDecoration: "none", color: "#726C60", fontSize: "14px" }}>
            Home
          </Link>
          <Link to="/about" style={{ textDecoration: "none", color: "#726C60", fontSize: "14px" }}>
            About
          </Link>
          <Link to="/services" style={{ textDecoration: "none", color: "#726C60", fontSize: "14px" }}>
            Services
          </Link>
          <Link to="/blog" style={{ textDecoration: "none", color: "#726C60", fontSize: "14px" }}>
            Blog
          </Link>
          <Link to="/contact" style={{ textDecoration: "none", color: "#726C60", fontSize: "14px" }}>
            Contact
          </Link>
        </div>

        <div style={{ flex: "0 1 140px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "#1A1917",
              marginBottom: "4px",
            }}
          >
            Legal
          </span>
          <a href="#" style={{ textDecoration: "none", color: "#726C60", fontSize: "14px" }}>
            Privacy Policy
          </a>
          <a href="#" style={{ textDecoration: "none", color: "#726C60", fontSize: "14px" }}>
            Terms of Service
          </a>
        </div>

        <div style={{ flex: "1 1 280px", maxWidth: "340px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "#1A1917",
            }}
          >
            Newsletter
          </span>
          <p style={{ margin: 0, fontSize: "14px", color: "#726C60", lineHeight: 1.5 }}>
            Writing tips and publishing news, occasionally.
          </p>
          {!sent ? (
            <form onSubmit={handleSubscribe} style={{ display: "flex", gap: "8px" }}>
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: "12px 14px",
                  borderRadius: "100px",
                  border: "1.5px solid rgba(26,25,23,0.18)",
                  fontSize: "14px",
                  fontFamily: "'Manrope', sans-serif",
                  background: "#FCFAF6",
                  color: "#1A1917",
                  boxSizing: "border-box",
                }}
              />
              <button
                type="submit"
                style={{
                  flexShrink: 0,
                  padding: "12px 18px",
                  borderRadius: "100px",
                  border: "none",
                  background: "#1A1917",
                  color: "#F3EEE3",
                  fontWeight: 700,
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Join
              </button>
            </form>
          ) : (
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "16px",
                background: "rgba(74,58,235,0.1)",
                color: "#4A3AEB",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              You're on the list — thank you!
            </div>
          )}
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(26,25,23,0.1)" }}>
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "20px 24px",
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            justifyContent: "space-between",
            fontSize: "13px",
            color: "#726C60",
            boxSizing: "border-box",
          }}
        >
          <span>© {new Date().getFullYear()} Parakletus Publishing. All rights reserved.</span>
          <span>Lagos, Nigeria</span>
        </div>
      </div>
    </footer>
  );
}

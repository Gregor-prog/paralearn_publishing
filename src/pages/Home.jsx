import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/footer";

import img1 from "../assets/2880024.jpg";
import img2 from "../assets/2880031.jpg";
import img3 from "../assets/5132728.jpg";
import img4 from "../assets/7456408.jpg";
import img5 from "../assets/20943892.jpg";
import teamImg from "../assets/mubarak-showole-Ve7xjKImd28-unsplash.jpg";

export default function Home() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) setSent(true);
  };

  return (
    <div style={{ background: "#F3EEE3", minHeight: "100vh", fontFamily: "'Manrope', sans-serif" }}>
      <Navbar />

      {/* Hero Section */}
      <section style={{ padding: "72px 0 48px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
            <span style={{ position: "relative", display: "inline-block", width: "20px", height: "20px", flexShrink: 0 }}>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(0deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(60deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(120deg)" }}></span>
            </span>
            <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#726C60" }}>
              Book &amp; paper publishing, reimagined
            </span>
          </div>

          <h1
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 800,
              fontSize: "clamp(34px, 5.4vw, 66px)",
              lineHeight: 1.1,
              letterSpacing: "-0.01em",
              color: "#1A1917",
              margin: "0 0 26px",
              maxWidth: "960px",
            }}
          >
            Reinvent your publishing journey{" "}
            <span style={{ display: "inline-flex", alignItems: "center", background: "#4A3AEB", color: "#F3EEE3", padding: "4px 20px", borderRadius: "100px", whiteSpace: "nowrap" }}>
              with AI‑powered
            </span>{" "}
            support
          </h1>

          <p style={{ fontSize: "clamp(16px, 1.6vw, 19px)", color: "#726C60", maxWidth: "560px", lineHeight: 1.6, margin: "0 0 40px" }}>
            From manuscript to market — fast, affordable, and personalized.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "24px",
              paddingTop: "20px",
              borderTop: "1px solid rgba(26,25,23,0.12)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span style={{ fontSize: "13px", color: "#726C60" }}>Trusted by</span>
              <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "22px", color: "#1A1917" }}>
                Authors across Nigeria &amp; beyond
              </span>
            </div>
            <Link
              to="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "16px 28px",
                borderRadius: "100px",
                background: "#1A1917",
                color: "#F3EEE3",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "15px",
                transition: "all 0.2s ease",
              }}
            >
              Get Started
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  background: "#DCF454",
                  color: "#1A1917",
                  fontSize: "13px",
                }}
              >
                ↗
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Visual Journey Showcase */}
      <section style={{ padding: "16px 0 88px", boxSizing: "border-box" }}>
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "0 clamp(20px, 4vw, 64px)",
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "center",
            boxSizing: "border-box",
          }}
        >
          <div style={{ flex: "1 1 150px", maxWidth: "200px", height: "210px", background: "#4A3AEB", borderRadius: "26px", padding: "8px", overflow: "hidden" }}>
            <img src={img1} alt="Manuscript editing" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "18px" }} />
          </div>
          <div style={{ flex: "1 1 150px", maxWidth: "200px", height: "250px", background: "#1A1917", borderRadius: "26px", padding: "8px", overflow: "hidden" }}>
            <img src={img2} alt="Cover design" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "18px" }} />
          </div>
          <div style={{ flex: "1 1 150px", maxWidth: "220px", height: "330px", background: "#4A3AEB", borderRadius: "26px", padding: "8px", overflow: "hidden" }}>
            <img src={img3} alt="Author at work" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "18px" }} />
          </div>
          <div style={{ flex: "1 1 150px", maxWidth: "200px", height: "250px", background: "#1A1917", borderRadius: "26px", padding: "8px", overflow: "hidden" }}>
            <img src={img4} alt="Print production" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "18px" }} />
          </div>
          <div style={{ flex: "1 1 150px", maxWidth: "200px", height: "210px", background: "#4A3AEB", borderRadius: "26px", padding: "8px", overflow: "hidden" }}>
            <img src={img5} alt="Marketing & launch" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "18px" }} />
          </div>
        </div>
      </section>

      {/* Who We Are */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", display: "flex", gap: "56px", flexWrap: "wrap", alignItems: "center", boxSizing: "border-box" }}>
          <div style={{ flex: "1 1 380px", minWidth: "280px", height: "380px", borderRadius: "32px", overflow: "hidden" }}>
            <img src={teamImg} alt="Photo of the Parakletus team" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
          <div style={{ flex: "1 1 380px", minWidth: "280px", display: "flex", flexDirection: "column", gap: "18px" }}>
            <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4A3AEB" }}>Who we are</span>
            <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(26px, 3.4vw, 38px)", color: "#1A1917", margin: 0, lineHeight: 1.15 }}>
              We bring the writer in you to life.
            </h2>
            <p style={{ fontSize: "16px", lineHeight: 1.7, color: "#726C60", margin: 0, maxWidth: "480px" }}>
              At Parakletus Publishing, we bring the writer in you to life with tailored guidance and cutting‑edge AI tools — from your first draft to a book on the shelf.
            </p>
            <Link to="/about" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#1A1917", fontWeight: 700, fontSize: "15px", textDecoration: "none", marginTop: "8px" }}>
              Learn more about us <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Our Services Section */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ background: "#FCFAF6", border: "1.5px solid rgba(26,25,23,0.12)", borderRadius: "40px", padding: "clamp(28px, 4vw, 56px)", boxSizing: "border-box" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px" }}>
              <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(26px, 3.2vw, 36px)", color: "#1A1917", margin: 0 }}>Our Services</h2>
              <p style={{ fontSize: "15px", color: "#726C60", maxWidth: "420px", margin: 0 }}>
                Explore our personalized support, educational workshops, and marketing strategies designed to accelerate your success.
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "24px" }}>
              <div style={{ background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.14)", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box", flex: "1 1 300px", maxWidth: "360px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: 0 }}>Personalized Support</h3>
                  <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#DCF454", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#1A1917", flexShrink: 0 }}>↗</span>
                </div>
                <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#726C60", margin: 0 }}>One-on-one coaching to address your unique publishing needs.</p>
                <div style={{ height: "150px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                  <img src={img1} alt="Personalized Support" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </div>

              <div style={{ background: "#4A3AEB", border: "1.5px solid #4A3AEB", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box", flex: "1 1 300px", maxWidth: "360px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#F3EEE3", margin: 0 }}>AI Integration</h3>
                  <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#F3EEE3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#4A3AEB", flexShrink: 0 }}>↗</span>
                </div>
                <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "rgba(243,238,227,0.85)", margin: 0 }}>Leverage technology to speed up workflows — without AI writing your manuscript.</p>
                <div style={{ height: "150px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                  <img src={img3} alt="AI Integration" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </div>

              <div style={{ background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.14)", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box", flex: "1 1 300px", maxWidth: "360px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: 0 }}>Educational Workshops</h3>
                  <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#DCF454", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#1A1917", flexShrink: 0 }}>↗</span>
                </div>
                <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#726C60", margin: 0 }}>Quarterly training programs covering manuscript prep, editing, and marketing.</p>
                <div style={{ height: "150px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                  <img src={img2} alt="Educational Workshops" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </div>
            </div>

            <div style={{ marginTop: "36px", textAlign: "center" }}>
              <Link
                to="/services"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "14px 26px",
                  borderRadius: "100px",
                  border: "1.5px solid #1A1917",
                  color: "#1A1917",
                  textDecoration: "none",
                  fontWeight: 700,
                  fontSize: "14px",
                }}
              >
                View all services ↗
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quote / Stat Banner */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "24px", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", justifyContent: "center", flexWrap: "wrap" }}>
            <span style={{ position: "relative", display: "inline-block", width: "26px", height: "26px", flexShrink: 0 }}>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "26px", height: "4px", background: "#DCF454", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(0deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "26px", height: "4px", background: "#DCF454", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(60deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "26px", height: "4px", background: "#DCF454", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(120deg)" }}></span>
            </span>
            <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(24px, 3.6vw, 38px)", color: "#1A1917", lineHeight: 1.3, margin: 0, maxWidth: "680px" }}>
              Join hundreds of authors who've slashed publishing timelines by <span style={{ color: "#4A3AEB" }}>4×</span> and achieved{" "}
              <span style={{ display: "inline-flex", padding: "2px 16px", border: "2px solid #4A3AEB", borderRadius: "100px", color: "#4A3AEB" }}>
                2× higher satisfaction
              </span>.
            </h2>
            <span style={{ position: "relative", display: "inline-block", width: "26px", height: "26px", flexShrink: 0 }}>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "26px", height: "4px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(0deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "26px", height: "4px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(60deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "26px", height: "4px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(120deg)" }}></span>
            </span>
          </div>
          <span style={{ fontSize: "12.5px", color: "#726C60", fontStyle: "italic" }}>
            Sample figures shown for illustration — final results vary by project.
          </span>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px", marginTop: "8px" }}>
            <span style={{ fontWeight: 700, fontSize: "15px", color: "#1A1917" }}>Evander Ikechukwu</span>
            <span style={{ fontSize: "13px", color: "#726C60" }}>Founder &amp; Director, Parakletus Publishing</span>
          </div>
        </div>
      </section>

      {/* Newsletter CTA Section */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div
            style={{
              background: "#1A1917",
              borderRadius: "40px",
              padding: "clamp(32px, 5vw, 64px)",
              display: "flex",
              flexWrap: "wrap",
              gap: "32px",
              alignItems: "center",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(22px, 2.8vw, 32px)", color: "#F3EEE3", margin: 0 }}>
                Get writing &amp; publishing tips in your inbox
              </h2>
              <p style={{ fontSize: "15px", color: "rgba(243,238,227,0.7)", margin: 0 }}>No spam — just useful notes, occasionally.</p>
            </div>
            <div style={{ flex: "1 1 320px", maxWidth: "420px", width: "100%", boxSizing: "border-box" }}>
              {!sent ? (
                <form onSubmit={handleSubscribe} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <input
                    type="email"
                    required
                    placeholder="you@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: "200px",
                      padding: "14px 18px",
                      borderRadius: "100px",
                      border: "none",
                      fontSize: "15px",
                      background: "#F3EEE3",
                      color: "#1A1917",
                      boxSizing: "border-box",
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      padding: "14px 24px",
                      borderRadius: "100px",
                      border: "none",
                      background: "#DCF454",
                      color: "#1A1917",
                      fontWeight: 700,
                      fontSize: "14px",
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    Subscribe
                  </button>
                </form>
              ) : (
                <div style={{ padding: "14px 20px", borderRadius: "100px", background: "rgba(220,244,84,0.15)", color: "#DCF454", fontWeight: 700, fontSize: "14px", textAlign: "center" }}>
                  You're on the list — thank you!
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/footer";
import mapImg from "../assets/prince-akachi-qg0Kc86YLBY-unsplash.jpg";

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name.trim() && formData.email.trim() && formData.message.trim()) {
      setSent(true);
    }
  };

  return (
    <div style={{ background: "#F3EEE3", minHeight: "100vh", fontFamily: "'Manrope', sans-serif" }}>
      <Navbar />

      {/* Header section */}
      <section style={{ padding: "64px 0 48px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
            <span style={{ position: "relative", display: "inline-block", width: "20px", height: "20px", flexShrink: 0 }}>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(0deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(60deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(120deg)" }}></span>
            </span>
            <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#726C60" }}>
              Get in touch
            </span>
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(32px, 4.6vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.01em", color: "#1A1917", margin: "0 0 24px", maxWidth: "760px" }}>
            Get in Touch
          </h1>
          <p style={{ fontSize: "clamp(16px, 1.6vw, 19px)", color: "#726C60", maxWidth: "640px", lineHeight: 1.65, margin: 0 }}>
            Have questions or ready to start your publishing journey? Reach out to us!
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", display: "flex", gap: "32px", flexWrap: "wrap", boxSizing: "border-box" }}>
          
          {/* Form */}
          <div style={{ flex: "1 1 420px", minWidth: "280px", background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.12)", borderRadius: "32px", padding: "clamp(24px, 3vw, 40px)", boxSizing: "border-box" }}>
            {!sent ? (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <label style={{ fontSize: "13px", fontWeight: 700, color: "#1A1917" }}>Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange("name")}
                    placeholder="Your full name"
                    style={{ padding: "14px 16px", borderRadius: "16px", border: "1.5px solid rgba(26,25,23,0.16)", fontSize: "15px", fontFamily: "'Manrope', sans-serif", background: "#FCFAF6", color: "#1A1917", boxSizing: "border-box" }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <label style={{ fontSize: "13px", fontWeight: 700, color: "#1A1917" }}>Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange("email")}
                    placeholder="you@email.com"
                    style={{ padding: "14px 16px", borderRadius: "16px", border: "1.5px solid rgba(26,25,23,0.16)", fontSize: "15px", fontFamily: "'Manrope', sans-serif", background: "#FCFAF6", color: "#1A1917", boxSizing: "border-box" }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <label style={{ fontSize: "13px", fontWeight: 700, color: "#1A1917" }}>Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={handleChange("subject")}
                    placeholder="What's this about?"
                    style={{ padding: "14px 16px", borderRadius: "16px", border: "1.5px solid rgba(26,25,23,0.16)", fontSize: "15px", fontFamily: "'Manrope', sans-serif", background: "#FCFAF6", color: "#1A1917", boxSizing: "border-box" }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <label style={{ fontSize: "13px", fontWeight: 700, color: "#1A1917" }}>Message</label>
                  <textarea
                    required
                    value={formData.message}
                    onChange={handleChange("message")}
                    placeholder="Tell us about your project"
                    rows={5}
                    style={{ padding: "14px 16px", borderRadius: "16px", border: "1.5px solid rgba(26,25,23,0.16)", fontSize: "15px", fontFamily: "'Manrope', sans-serif", background: "#FCFAF6", color: "#1A1917", resize: "vertical", boxSizing: "border-box" }}
                  ></textarea>
                </div>
                <button
                  type="submit"
                  style={{
                    alignSelf: "flex-start",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "15px 26px",
                    borderRadius: "100px",
                    border: "none",
                    background: "#1A1917",
                    color: "#F3EEE3",
                    fontWeight: 700,
                    fontSize: "15px",
                    cursor: "pointer",
                    fontFamily: "'Manrope', sans-serif",
                    transition: "all 0.2s ease",
                  }}
                >
                  Send Message
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "22px", height: "22px", borderRadius: "50%", background: "#DCF454", color: "#1A1917", fontSize: "12px" }}>
                    ↗
                  </span>
                </button>
              </form>
            ) : (
              <div style={{ padding: "24px 8px", display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" }}>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "22px", color: "#1A1917" }}>
                  Message sent — thank you!
                </span>
                <span style={{ fontSize: "14.5px", color: "#726C60" }}>
                  We typically respond within 24 hours.
                </span>
              </div>
            )}
          </div>

          {/* Details Card */}
          <div style={{ flex: "1 1 320px", minWidth: "260px", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ background: "#1A1917", borderRadius: "32px", padding: "clamp(24px, 3vw, 36px)", display: "flex", flexDirection: "column", gap: "20px", boxSizing: "border-box" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontSize: "12.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "rgba(243,238,227,0.55)" }}>Email</span>
                <a href="mailto:parakletuspublishing@gmail.com" style={{ fontSize: "16px", fontWeight: 600, color: "#F3EEE3", textDecoration: "none" }}>
                  parakletuspublishing@gmail.com
                </a>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontSize: "12.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "rgba(243,238,227,0.55)" }}>Location</span>
                <span style={{ fontSize: "16px", fontWeight: 600, color: "#F3EEE3" }}>Lagos, Nigeria</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontSize: "12.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "rgba(243,238,227,0.55)" }}>Response time</span>
                <span style={{ fontSize: "16px", fontWeight: 600, color: "#F3EEE3" }}>Within 24 hours</span>
              </div>
              <div style={{ display: "flex", gap: "10px", paddingTop: "6px", borderTop: "1px solid rgba(243,238,227,0.15)" }}>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" style={{ width: "36px", height: "36px", borderRadius: "50%", border: "1.5px solid rgba(243,238,227,0.25)", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", color: "#F3EEE3", fontSize: "11px", fontWeight: 700 }}>
                  IG
                </a>
                <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" style={{ width: "36px", height: "36px", borderRadius: "50%", border: "1.5px solid rgba(243,238,227,0.25)", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", color: "#F3EEE3", fontSize: "11px", fontWeight: 700 }}>
                  X
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" style={{ width: "36px", height: "36px", borderRadius: "50%", border: "1.5px solid rgba(243,238,227,0.25)", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", color: "#F3EEE3", fontSize: "11px", fontWeight: 700 }}>
                  in
                </a>
              </div>
            </div>

            <div style={{ height: "200px", borderRadius: "32px", overflow: "hidden" }}>
              <img src={mapImg} alt="Map or location embed" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </div>
          </div>

        </div>
      </section>

      <Footer />
    </div>
  );
}
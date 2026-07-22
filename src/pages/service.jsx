import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/footer";

import img1 from "../assets/2880024.jpg";
import img2 from "../assets/2880031.jpg";
import img3 from "../assets/5132728.jpg";
import img4 from "../assets/7456408.jpg";
import img5 from "../assets/20943892.jpg";

export default function Service() {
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
              What we offer
            </span>
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(32px, 4.6vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.01em", color: "#1A1917", margin: "0 0 24px", maxWidth: "760px" }}>
            Our Services
          </h1>
          <p style={{ fontSize: "clamp(16px, 1.6vw, 19px)", color: "#726C60", maxWidth: "640px", lineHeight: 1.65, margin: 0 }}>
            Explore our personalized support, educational workshops, and marketing strategies designed to accelerate your success.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "24px" }}>
            {/* Card 1 */}
            <div style={{ flex: "1 1 300px", maxWidth: "360px", background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.14)", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: 0 }}>Personalized Support</h3>
                <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#DCF454", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#1A1917", flexShrink: 0 }}>↗</span>
              </div>
              <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#726C60", margin: 0 }}>One-on-one coaching to address your unique publishing needs.</p>
              <div style={{ height: "160px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                <img src={img1} alt="Personalized Support" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>

            {/* Card 2 */}
            <div style={{ flex: "1 1 300px", maxWidth: "360px", background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.14)", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: 0 }}>Educational Workshops</h3>
                <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#DCF454", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#1A1917", flexShrink: 0 }}>↗</span>
              </div>
              <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#726C60", margin: 0 }}>Quarterly training programs covering manuscript prep, editing, and marketing.</p>
              <div style={{ height: "160px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                <img src={img2} alt="Educational Workshops" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>

            {/* Card 3 - Purple Highlight */}
            <div style={{ flex: "1 1 300px", maxWidth: "360px", background: "#4A3AEB", border: "1.5px solid #4A3AEB", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#F3EEE3", margin: 0 }}>AI Integration</h3>
                <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#F3EEE3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#4A3AEB", flexShrink: 0 }}>↗</span>
              </div>
              <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "rgba(243,238,227,0.85)", margin: 0 }}>Leverage technology to speed up workflows — without AI writing your manuscript.</p>
              <div style={{ height: "160px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                <img src={img3} alt="AI Integration" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>

            {/* Card 4 */}
            <div style={{ flex: "1 1 300px", maxWidth: "360px", background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.14)", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: 0 }}>Writing Communities</h3>
                <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#DCF454", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#1A1917", flexShrink: 0 }}>↗</span>
              </div>
              <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#726C60", margin: 0 }}>Join peer groups and mastermind sessions to stay motivated.</p>
              <div style={{ height: "160px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                <img src={img4} alt="Writing Communities" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>

            {/* Card 5 */}
            <div style={{ flex: "1 1 300px", maxWidth: "360px", background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.14)", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px", boxSizing: "border-box" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: 0 }}>Marketing &amp; Advertising</h3>
                <span style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#DCF454", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color: "#1A1917", flexShrink: 0 }}>↗</span>
              </div>
              <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#726C60", margin: 0 }}>Custom promotion plans to help your book reach its audience.</p>
              <div style={{ height: "160px", borderRadius: "18px", overflow: "hidden", marginTop: "6px" }}>
                <img src={img5} alt="Marketing & Advertising" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div
            style={{
              background: "#1A1917",
              borderRadius: "40px",
              padding: "clamp(32px, 5vw, 56px)",
              display: "flex",
              flexWrap: "wrap",
              gap: "28px",
              alignItems: "center",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(22px, 2.6vw, 30px)", color: "#F3EEE3", margin: 0, flex: "1 1 320px" }}>
              Not sure which service fits? Let's talk.
            </h2>
            <Link
              to="/contact"
              style={{
                flexShrink: 0,
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "16px 28px",
                borderRadius: "100px",
                background: "#F3EEE3",
                color: "#1A1917",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "15px",
                transition: "all 0.2s ease",
              }}
            >
              Get in touch
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "24px", height: "24px", borderRadius: "50%", background: "#4A3AEB", color: "#F3EEE3", fontSize: "13px" }}>
                ↗
              </span>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/footer";

import heroImg from "../assets/prince-akachi-s6tVlDVKz38-unsplash.jpg";
import evanderImg from "../assets/team/img101.jpg";
import faithImg from "../assets/team/img93.jpg";
import favourImg from "../assets/team/img91.jpg";
import taiwoImg from "../assets/team/img97.jpg";
import edwinImg from "../assets/team/img99.jpg";

export default function About() {
  const team = [
    { avatar: evanderImg, name: "Evander Ikechukwu", role: "Director", bio: "Leads Parakletus's vision for accessible, author-first publishing across Africa." },
    { avatar: faithImg, name: "Faith Olowodunoye", role: "Media Manager", bio: "Shapes how Parakletus shows up online and builds community with authors." },
    { avatar: favourImg, name: "Akinwamide Favour", role: "Writer", bio: "Crafts manuscripts and editorial guidance across fiction and non-fiction." },
    { avatar: taiwoImg, name: "Taiwo Ade-Onojobi", role: "Designer", bio: "Designs covers and layouts that give every book a distinct identity." },
    { avatar: edwinImg, name: "Edwin Omorowa", role: "Writer", bio: "Supports authors from first draft to final manuscript." },
  ];

  const steps = [
    { num: "1", title: "Plan", desc: "Consult on your goals, audience, and manuscript scope." },
    { num: "2", title: "Write & Edit", desc: "Develop and refine your manuscript with our editorial team." },
    { num: "3", title: "Design", desc: "Cover, layout, and typesetting that fit your book's voice." },
    { num: "4", title: "Print & Publish", desc: "Produce physical and digital editions, ready for readers." },
    { num: "5", title: "Market & Distribute", desc: "Promote your book and get it in front of the right audience." },
  ];

  return (
    <div style={{ background: "#F3EEE3", minHeight: "100vh", fontFamily: "'Manrope', sans-serif" }}>
      <Navbar />

      {/* Header */}
      <section style={{ padding: "64px 0 56px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
            <span style={{ position: "relative", display: "inline-block", width: "20px", height: "20px", flexShrink: 0 }}>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(0deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(60deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(120deg)" }}></span>
            </span>
            <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#726C60" }}>
              About Us
            </span>
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(32px, 4.6vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.01em", color: "#1A1917", margin: "0 0 24px", maxWidth: "820px" }}>
            Our mission &amp; vision
          </h1>
          <p style={{ fontSize: "clamp(16px, 1.6vw, 19px)", color: "#726C60", maxWidth: "660px", lineHeight: 1.65, margin: 0 }}>
            Re‑inventing traditional publishing by empowering authors through AI technology and one‑on‑one support.
          </p>
        </div>
      </section>

      {/* Story */}
      <section style={{ padding: "0 0 40px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", display: "flex", gap: "56px", flexWrap: "wrap", alignItems: "center", boxSizing: "border-box" }}>
          <div style={{ flex: "1 1 380px", minWidth: "280px", height: "360px", borderRadius: "32px", overflow: "hidden" }}>
            <img src={heroImg} alt="Author working with the team" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
          <div style={{ flex: "1 1 380px", minWidth: "280px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4A3AEB" }}>Our story</span>
            <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(24px, 3vw, 32px)", color: "#1A1917", margin: 0, lineHeight: 1.2 }}>
              Bringing the writer in you to life
            </h2>
            <p style={{ fontSize: "15.5px", lineHeight: 1.7, color: "#726C60", margin: 0 }}>
              Parakletus Publishing exists so that finishing a manuscript is the beginning of your journey, not the end of it. We pair one‑on‑one editorial support with AI‑assisted tools to help authors across Nigeria and beyond move from a first draft to a published, marketed book.
            </p>
            <p style={{ fontSize: "15.5px", lineHeight: 1.7, color: "#726C60", margin: 0 }}>
              We design, print, and market every form of literary work — fiction, non‑fiction, research papers, and statements of purpose — always in your name and your voice.
            </p>
          </div>
        </div>
      </section>

      {/* Team */}
      <section style={{ padding: "56px 0 32px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(24px, 3vw, 34px)", color: "#1A1917", margin: "0 0 8px" }}>
            The people behind Parakletus
          </h2>
          <p style={{ fontSize: "15px", color: "#726C60", margin: "0 0 36px", maxWidth: "560px" }}>
            A small team of writers, editors, and builders working directly with every author we take on.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "22px" }}>
            {team.map((member, idx) => (
              <div
                key={idx}
                style={{
                  flex: "1 1 200px",
                  maxWidth: "230px",
                  background: "#FFFFFF",
                  border: "1.5px solid rgba(26,25,23,0.12)",
                  borderRadius: "26px",
                  padding: "26px 20px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: "6px",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ width: "80px", height: "80px", marginBottom: "8px", borderRadius: "50%", overflow: "hidden", border: "2px solid #4A3AEB" }}>
                  <img src={member.avatar} alt={member.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "15.5px", color: "#1A1917" }}>{member.name}</span>
                <span style={{ fontSize: "12px", fontWeight: 700, color: "#4A3AEB", textTransform: "uppercase", letterSpacing: "0.04em" }}>{member.role}</span>
                <p style={{ fontSize: "13px", color: "#726C60", lineHeight: 1.5, margin: "6px 0 0" }}>{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section style={{ padding: "56px 0 32px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "36px" }}>
            <div>
              <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(24px, 3vw, 34px)", color: "#1A1917", margin: "0 0 8px" }}>
                How we work
              </h2>
              <p style={{ fontSize: "15px", color: "#726C60", margin: 0, maxWidth: "520px" }}>
                Learn how we streamline every step — from project planning to distribution — in just 3–6 months.
              </p>
            </div>
            <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", padding: "10px 20px", borderRadius: "100px", background: "#DCF454", color: "#1A1917", fontWeight: 800, fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.03em" }}>
              3–6 months, start to finish
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "20px" }}>
            {steps.map((item, idx) => (
              <div
                key={idx}
                style={{
                  flex: "1 1 190px",
                  maxWidth: "220px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  alignItems: "flex-start",
                  background: "#FFFFFF",
                  border: "1.5px solid rgba(26,25,23,0.12)",
                  borderRadius: "24px",
                  padding: "24px",
                  boxSizing: "border-box",
                }}
              >
                <span
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "50%",
                    background: "#1A1917",
                    color: "#F3EEE3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Poppins', sans-serif",
                    fontWeight: 800,
                    fontSize: "13px",
                    flexShrink: 0,
                  }}
                >
                  {item.num}
                </span>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "16px", color: "#1A1917" }}>{item.title}</span>
                <p style={{ fontSize: "13px", color: "#726C60", lineHeight: 1.5, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section style={{ padding: "40px 0 96px", boxSizing: "border-box" }}>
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
              Ready to start your book?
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
              Talk to us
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
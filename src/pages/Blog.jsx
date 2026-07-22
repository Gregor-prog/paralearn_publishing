import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/footer";

import img1 from "../assets/2880024.jpg";
import img2 from "../assets/2880031.jpg";
import img3 from "../assets/5132728.jpg";
import img4 from "../assets/7456408.jpg";
import img5 from "../assets/20943892.jpg";
import img6 from "../assets/prince-akachi-qg0Kc86YLBY-unsplash.jpg";

export const BLOG_POSTS = [
  {
    id: 1,
    category: "Writing Tips",
    title: "Manuscript to Market: 7 Steps Every First-Time Author Should Know",
    summary: "A clear look at what actually happens between finishing your draft and holding your printed book.",
    image: img1,
    author: "Akinwamide Favour",
    date: "June 2026",
    readTime: "6 min read",
  },
  {
    id: 2,
    category: "Publishing Trends",
    title: "How AI Tools Speed Up Editing — Without Replacing Your Voice",
    summary: "Where AI genuinely helps your manuscript, and where a human editor still matters most.",
    image: img2,
    author: "Evander Ikechukwu",
    date: "May 2026",
    readTime: "5 min read",
  },
  {
    id: 3,
    category: "Writing Tips",
    title: "Building a Reader Community Before Your Book Launches",
    summary: "Why the mastermind groups and writing circles you join now shape your launch later.",
    image: img3,
    author: "Faith Olowodunoye",
    date: "May 2026",
    readTime: "4 min read",
  },
  {
    id: 4,
    category: "Publishing Trends",
    title: "Pricing Your Book: A Beginner's Guide",
    summary: "A practical starting point for setting a price that respects your work and your reader.",
    image: img4,
    author: "Taiwo Ade-Onojobi",
    date: "April 2026",
    readTime: "7 min read",
  },
  {
    id: 5,
    category: "Author Spotlights",
    title: "Author Spotlight: From First Draft to First Print Run",
    summary: "One author's path through editing, design, and marketing with the Parakletus team.",
    image: img5,
    author: "Faith Olowodunoye",
    date: "April 2026",
    readTime: "8 min read",
  },
  {
    id: 6,
    category: "Writing Tips",
    title: "SOP Letters vs. Book Manuscripts: Two Different Kinds of Writing",
    summary: "What changes — and what doesn't — when you move from personal statements to long-form fiction.",
    image: img6,
    author: "Edwin Omorowa",
    date: "March 2026",
    readTime: "5 min read",
  },
];

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Writing Tips", "Publishing Trends", "Author Spotlights"];
  const filteredArticles = BLOG_POSTS.filter(
    (post) => selectedCategory === "All" || post.category === selectedCategory
  );

  return (
    <div style={{ background: "#F3EEE3", minHeight: "100vh", fontFamily: "'Manrope', sans-serif" }}>
      <Navbar />

      {/* Header section */}
      <section style={{ padding: "64px 0 40px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
            <span style={{ position: "relative", display: "inline-block", width: "20px", height: "20px", flexShrink: 0 }}>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(0deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(60deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(120deg)" }}></span>
            </span>
            <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#726C60" }}>
              Resources
            </span>
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(32px, 4.6vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.01em", color: "#1A1917", margin: "0 0 24px", maxWidth: "760px" }}>
            Insights &amp; Resources
          </h1>
          <p style={{ fontSize: "clamp(16px, 1.6vw, 19px)", color: "#726C60", maxWidth: "640px", lineHeight: 1.65, margin: 0 }}>
            Dive into our latest articles on writing tips, publishing trends, and author spotlights.
          </p>
        </div>
      </section>

      {/* Category filter */}
      <section style={{ padding: "0 0 32px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: "100px",
                    border: active ? "1.5px solid #1A1917" : "1.5px solid rgba(26,25,23,0.2)",
                    background: active ? "#1A1917" : "transparent",
                    color: active ? "#F3EEE3" : "#1A1917",
                    fontFamily: "'Manrope', sans-serif",
                    fontWeight: active ? 700 : 600,
                    fontSize: "13px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "24px" }}>
            {filteredArticles.map((post) => (
              <div
                key={post.id}
                style={{
                  flex: "1 1 300px",
                  maxWidth: "380px",
                  background: "#FFFFFF",
                  border: "1.5px solid rgba(26,25,23,0.12)",
                  borderRadius: "26px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ height: "180px", overflow: "hidden" }}>
                  <img src={post.image} alt={post.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "10px", flex: 1, boxSizing: "border-box" }}>
                  <span style={{ alignSelf: "flex-start", fontSize: "11.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#4A3AEB", background: "rgba(74,58,235,0.1)", padding: "5px 12px", borderRadius: "100px" }}>
                    {post.category}
                  </span>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "17px", color: "#1A1917", margin: 0, lineHeight: 1.3 }}>
                    {post.title}
                  </h3>
                  <p style={{ fontSize: "13.5px", color: "#726C60", lineHeight: 1.55, margin: 0, flex: 1 }}>
                    {post.summary}
                  </p>
                  <Link
                    to={`/article?id=${post.id}`}
                    style={{ marginTop: "6px", display: "inline-flex", alignItems: "center", gap: "6px", color: "#1A1917", fontWeight: 700, fontSize: "13.5px", textDecoration: "none" }}
                  >
                    Read More <span>→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

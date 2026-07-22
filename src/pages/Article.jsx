import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/footer";

import { BLOG_POSTS } from "./Blog";
import heroImg from "../assets/2880024.jpg";

export default function Article() {
  const [searchParams] = useSearchParams();
  const articleId = parseInt(searchParams.get("id") || "1", 10);
  const article = BLOG_POSTS.find((p) => p.id === articleId) || BLOG_POSTS[0];

  return (
    <div style={{ background: "#F3EEE3", minHeight: "100vh", fontFamily: "'Manrope', sans-serif" }}>
      <Navbar />

      {/* Header section */}
      <section style={{ padding: "48px 0 32px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <Link
            to="/blog"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "#726C60",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: 600,
              marginBottom: "24px",
            }}
          >
            ← Back to Insights &amp; Resources
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "18px 0 18px" }}>
            <span style={{ fontSize: "11.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#4A3AEB", background: "rgba(74,58,235,0.1)", padding: "5px 12px", borderRadius: "100px" }}>
              {article.category}
            </span>
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(28px, 4vw, 42px)", lineHeight: 1.15, letterSpacing: "-0.01em", color: "#1A1917", margin: "0 0 20px" }}>
            {article.title}
          </h1>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", fontSize: "13.5px", color: "#726C60" }}>
            <span>By {article.author}</span>
            <span>·</span>
            <span>{article.date}</span>
            <span>·</span>
            <span>{article.readTime}</span>
          </div>
        </div>
      </section>

      {/* Image */}
      <section style={{ padding: "0 0 48px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ height: "340px", borderRadius: "32px", overflow: "hidden" }}>
            <img src={article.image || heroImg} alt={article.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </div>
        </div>
      </section>

      {/* Body Content */}
      <section style={{ padding: "0 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box", color: "#3A362F", fontSize: "16.5px", lineHeight: 1.75 }}>
          <p style={{ margin: "0 0 28px" }}>
            Finishing a manuscript feels like crossing a finish line. In reality, it's closer to a starting gun — the point where a book actually begins its journey to readers. Here's what that journey looks like, step by step.
          </p>

          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: "36px 0 10px" }}>
            1. Get an outside read
          </h3>
          <p style={{ margin: "0 0 8px" }}>
            Before anything else, share your manuscript with an editor or a trusted reader who isn't close to the project. You wrote the book from the inside — this stage means seeing it from the outside, too.
          </p>

          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: "36px 0 10px" }}>
            2. Structural edit first, then line edit
          </h3>
          <p style={{ margin: "0 0 8px" }}>
            Fix the big things — pacing, structure, unclear arguments — before polishing sentences. Editing in this order saves you from perfecting paragraphs you'll cut later anyway.
          </p>

          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: "36px 0 10px" }}>
            3. Decide how you want to publish
          </h3>
          <p style={{ margin: "0 0 8px" }}>
            Traditional, self-publishing, and hybrid routes trade off speed, control, and cost differently. The right one depends on your goals for the book, not just your budget.
          </p>

          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: "36px 0 10px" }}>
            4. Design the cover and interior
          </h3>
          <p style={{ margin: "0 0 8px" }}>
            A cover signals genre and quality before a reader reads a single word. Interior layout — fonts, spacing, chapter breaks — shapes how comfortable the book is to actually read.
          </p>

          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: "36px 0 10px" }}>
            5. Handle the technical details
          </h3>
          <p style={{ margin: "0 0 8px" }}>
            ISBNs, formats (print, ebook, audio), and a final proofread all happen here. It's unglamorous work, but skipping it is the fastest way for a book to look unfinished.
          </p>

          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: "36px 0 10px" }}>
            6. Build your launch plan before launch day
          </h3>
          <p style={{ margin: "0 0 8px" }}>
            Reader communities, early reviews, and a marketing plan work best when they start before your book is available — not after.
          </p>

          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "20px", color: "#1A1917", margin: "36px 0 10px" }}>
            7. Print, publish, and distribute
          </h3>
          <p style={{ margin: "0 0 8px" }}>
            The final step is getting physical and digital copies into the channels that fit your audience — from local bookstores to online retailers.
          </p>

          <p style={{ margin: "36px 0 0" }}>
            None of these steps have to happen alone. At Parakletus, we work through each one with you — from the first outside read to the day your book reaches its first reader.
          </p>

          <div style={{ marginTop: "40px", paddingTop: "32px", borderTop: "1px solid rgba(26,25,23,0.12)", display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "16px", color: "#1A1917" }}>
              Ready to start your own book?
            </span>
            <Link
              to="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "14px 24px",
                borderRadius: "100px",
                background: "#1A1917",
                color: "#F3EEE3",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              Talk to us
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "22px", height: "22px", borderRadius: "50%", background: "#DCF454", color: "#1A1917", fontSize: "12px" }}>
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

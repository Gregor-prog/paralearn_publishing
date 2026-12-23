"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BLOG_POSTS, CATEGORIES } from "@/data/posts";

export default function BlogIndex() {
  const [category, setCategory] = useState("All");
  const posts = BLOG_POSTS.filter((p) => category === "All" || p.category === category);
  const [lead, ...rest] = posts;

  return (
    <>
      <div className="filters" role="group" aria-label="Filter articles by category">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {lead && (
        <Link href={`/article?id=${lead.id}`} className="lead-post" key={`lead-${lead.id}`}>
          <Image className="lead-post__img rise" src={lead.image} alt="" sizes="(max-width: 800px) 100vw, 55vw" priority />
          <div className="rise" style={{ "--delay": "100ms" }}>
            <p className="kicker">{lead.category}</p>
            <h2 className="display display--md" style={{ marginBottom: 18 }}>{lead.title}</h2>
            <p className="lede" style={{ marginBottom: 24 }}>{lead.summary}</p>
            <p className="faint" style={{ fontSize: "0.875rem", margin: 0 }}>
              {lead.author} · {lead.date} · {lead.readTime}
            </p>
          </div>
        </Link>
      )}

      {rest.length > 0 && (
        <ul className="journal">
          {rest.map((post) => (
            <li key={post.id}>
              <Link href={`/article?id=${post.id}`}>
                <span className="journal__cat">{post.category}</span>
                <span className="journal__title">
                  {post.title}
                  <small>{post.summary}</small>
                </span>
                <span className="journal__meta">
                  {post.date} · {post.readTime}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {posts.length === 0 && <p className="lede">Nothing in this category yet. New articles arrive every month.</p>}
    </>
  );
}

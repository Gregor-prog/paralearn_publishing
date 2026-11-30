import React, { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { Arrow, Reveal } from "../components/ui";
import { BLOG_POSTS, CATEGORIES } from "../data/posts";

export default function Blog() {
  const [category, setCategory] = useState("All");
  const posts = BLOG_POSTS.filter((p) => category === "All" || p.category === category);
  const [lead, ...rest] = posts;

  return (
    <Layout
      seo={{
        title: "Journal | Parakletus Publishing",
        description: "Writing tips, publishing trends and author spotlights from the Parakletus Publishing team.",
        path: "/blog",
      }}
    >
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">The journal</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              Notes on writing, editing and getting <em>published</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Practical advice from the people who edit, design and launch books every week.
          </p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="wrap">
          <div className="filters" role="group" aria-label="Filter articles by category">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>

          {lead && (
            <Link to={`/article?id=${lead.id}`} className="lead-post" key={`lead-${lead.id}`}>
              <img className="lead-post__img rise" src={lead.image} alt="" />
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
                  <Link to={`/article?id=${post.id}`}>
                    <span className="journal__cat">{post.category}</span>
                    <span className="journal__title">
                      {post.title}
                      <small>{post.summary}</small>
                    </span>
                    <span className="journal__meta">{post.date} · {post.readTime}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {posts.length === 0 && (
            <p className="lede">Nothing in this category yet. New articles arrive every month.</p>
          )}
        </div>
      </section>

      <section className="section cta-paper" aria-labelledby="blog-cta">
        <div className="wrap cta-band">
          <Reveal>
            <h2 id="blog-cta" className="display display--lg">
              Reading about it is good. <em>Publishing</em> it is better.
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link to="/contact" className="btn btn--primary">
              Start your book <Arrow />
            </Link>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}

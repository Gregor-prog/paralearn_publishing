import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import { Arrow } from "../components/ui";
import { BLOG_POSTS } from "../data/posts";

export default function Article() {
  const [searchParams] = useSearchParams();
  const articleId = parseInt(searchParams.get("id") || "1", 10);
  const article = BLOG_POSTS.find((p) => p.id === articleId) || BLOG_POSTS[0];
  const next = BLOG_POSTS[(BLOG_POSTS.indexOf(article) + 1) % BLOG_POSTS.length];

  return (
    <Layout
      seo={{
        title: `${article.title} | Parakletus Publishing`,
        description: article.summary,
        path: `/article?id=${article.id}`,
      }}
    >
      <article>
        <header className="article-head">
          <div className="wrap" style={{ maxWidth: 1040 }}>
            <div className="rise" style={{ marginBottom: 40 }}>
              <Link to="/blog" className="link-arrow">
                <span aria-hidden="true">←</span> The journal
              </Link>
            </div>
            <p className="kicker rise" style={{ "--delay": "60ms", display: "flex" }}>{article.category}</p>
            <h1 className="display display--lg rise" style={{ "--delay": "120ms" }}>{article.title}</h1>
            <div className="byline rise" style={{ "--delay": "200ms" }}>
              <span>By <strong>{article.author}</strong></span>
              <span>{article.date}</span>
              <span>{article.readTime}</span>
            </div>
          </div>
        </header>

        <div className="wrap" style={{ maxWidth: 1180 }}>
          <figure className="article-figure rise" style={{ "--delay": "260ms" }}>
            <img src={article.image} alt="" />
          </figure>
        </div>

        <div className="wrap" style={{ maxWidth: 820 }}>
          <div className="prose">
            <p>
              Finishing a manuscript feels like crossing a finish line. In reality, it's closer to a starting gun: the point
              where a book actually begins its journey to readers. Here's what that journey looks like, step by step.
            </p>

            <h2>1. Get an outside read</h2>
            <p>
              Before anything else, share your manuscript with an editor or a trusted reader who isn't close to the project.
              You wrote the book from the inside; this stage means seeing it from the outside, too.
            </p>

            <h2>2. Structural edit first, then line edit</h2>
            <p>
              Fix the big things (pacing, structure, unclear arguments) before polishing sentences. Editing in this order
              saves you from perfecting paragraphs you'll cut later anyway.
            </p>

            <h2>3. Decide how you want to publish</h2>
            <p>
              Traditional, self-publishing and hybrid routes trade off speed, control and cost differently. The right one
              depends on your goals for the book, not just your budget.
            </p>

            <h2>4. Design the cover and interior</h2>
            <p>
              A cover signals genre and quality before a reader reads a single word. Interior layout (fonts, spacing,
              chapter breaks) shapes how comfortable the book is to actually read.
            </p>

            <h2>5. Handle the technical details</h2>
            <p>
              ISBNs, formats (print, ebook, audio) and a final proofread all happen here. It's unglamorous work, but skipping
              it is the fastest way for a book to look unfinished.
            </p>

            <h2>6. Build your launch plan before launch day</h2>
            <p>
              Reader communities, early reviews and a marketing plan work best when they start before your book is
              available, not after.
            </p>

            <h2>7. Print, publish and distribute</h2>
            <p>
              The final step is getting physical and digital copies into the channels that fit your audience, from local
              bookstores to online retailers.
            </p>

            <p>
              None of these steps have to happen alone. At Parakletus, we work through each one with you, from the first
              outside read to the day your book reaches its first reader.
            </p>
          </div>
        </div>
      </article>

      <section className="section section--tight">
        <div className="wrap" style={{ maxWidth: 820 }}>
          <div style={{ borderTop: "1px solid var(--ink)", paddingTop: 28, display: "grid", gap: 28 }}>
            <Link to={`/article?id=${next.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <p className="kicker" style={{ marginBottom: 10 }}>Read next</p>
              <span className="display display--sm" style={{ display: "block" }}>{next.title}</span>
            </Link>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Link to="/contact" className="btn btn--primary">
                Start your own book <Arrow />
              </Link>
              <Link to="/blog" className="btn btn--ghost">All articles</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

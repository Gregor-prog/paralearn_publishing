import React from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Shelf from "../components/Shelf";
import { Contents, Timeline } from "../components/Contents";
import { Arrow, Reveal } from "../components/ui";
import { BOOKS, CONTACT_EMAIL, GENRES, images } from "../data/content";
import { BLOG_POSTS } from "../data/posts";

function ProofHeadline() {
  return (
    <h1 className="display display--xl hero__title">
      <span className="rise" style={{ display: "block" }} aria-hidden="true">Your</span>
      <span className="rise" style={{ display: "block", whiteSpace: "nowrap", "--delay": "80ms" }} aria-hidden="true">
        <span className="proof">
          <span className="proof__struck">manuscript</span>
          <span className="proof__insert">
            book
            <svg viewBox="0 0 28 16" fill="none">
              <path d="M2 15 14 2l12 13" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
        ,
      </span>
      <span className="rise" style={{ display: "block", "--delay": "160ms" }} aria-hidden="true">
        <em>finished.</em>
      </span>
      <span className="sr-only">Your book, finished.</span>
    </h1>
  );
}

export default function Home() {
  const [lead, ...rest] = BOOKS;
  const posts = BLOG_POSTS.slice(0, 3);

  return (
    <Layout seo={{ path: "/" }}>
      {/* Hero */}
      <section className="hero">
        <div className="wrap hero__grid">
          <div>
            <p className="kicker rise">A publishing house in Port Harcourt</p>
            <ProofHeadline />
            <p className="lede rise" style={{ "--delay": "240ms" }}>
              Editing, cover design, ISBN, printing and marketing for first-time authors, academics and storytellers.
              One small team takes your book from manuscript to market.
            </p>
            <div className="hero__meta rise" style={{ "--delay": "340ms" }}>
              <Link to="/contact" className="btn btn--primary">
                Start your book <Arrow />
              </Link>
              <Link to="/services" className="link-arrow">
                See what we do
              </Link>
            </div>
          </div>

          <figure className="hero__plate rise" style={{ "--delay": "200ms" }}>
            <img
              className="hero__plate-img"
              src={images.bookDisaster}
              alt="Social Work with Disaster Victims, a recent Parakletus title, on a kitchen counter with oranges"
              fetchPriority="high"
            />
            <div className="hero__stamp" aria-hidden="true">
              <div>
                3–6
                <span>months</span>
              </div>
            </div>
            <figcaption>
              <span>
                <strong>Social Work with Disaster Victims</strong>
              </span>
              <span>Manuscript to print</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* What we publish */}
      <div className="genres" aria-label={`We publish: ${GENRES.join(", ")}`}>
        <div className="genres__track" aria-hidden="true">
          {[...GENRES, ...GENRES, ...GENRES, ...GENRES].map((g, i) => (
            <span key={i}>{g}</span>
          ))}
        </div>
      </div>

      {/* The shelf */}
      <section className="section" aria-labelledby="shelf-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">The shelf</p>
              <h2 id="shelf-title" className="display display--lg">
                Everything a book needs, under one roof.
              </h2>
            </div>
            <p className="lede">
              Pull a spine to see what's inside. Take one service or the whole set; your book stays in your name and your
              voice.
            </p>
          </Reveal>
          <Reveal>
            <Shelf />
          </Reveal>
        </div>
      </section>

      {/* Promise */}
      <section className="section cloth" aria-label="Our promise">
        <div className="wrap pull">
          <div className="pull__mark" aria-hidden="true">“</div>
          <Reveal as="blockquote">
            <p>
              Finishing a manuscript should be the <em>beginning</em> of your book's life, not the end of it.
            </p>
            <footer>
              <strong>The Parakletus promise</strong>
              Tailored guidance from people, speed from good tools.
            </footer>
          </Reveal>
        </div>
      </section>

      {/* Contents */}
      <section className="section section--deep" aria-labelledby="contents-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">How it works</p>
              <h2 id="contents-title" className="display display--lg">Contents</h2>
            </div>
            <p className="lede">Five chapters, one team, and a schedule you can plan a launch around.</p>
          </Reveal>
          <Contents />
          <Timeline />
        </div>
      </section>

      {/* From the press */}
      <section className="section" aria-labelledby="press-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">From the press</p>
              <h2 id="press-title" className="display display--lg">
                Recent <em>work</em>.
              </h2>
            </div>
            <p className="lede">
              Academic texts, professional guides and first books, edited, designed and printed with their authors.
            </p>
          </Reveal>

          <div className="plates">
            {[lead, ...rest].map((book, i) => (
              <Reveal as="figure" key={book.title} className={`plate plate--${"abcd"[i]}`} delay={i * 80}>
                <div className="plate__img-wrap">
                  <img className="plate__img" src={book.img} alt={book.alt} loading="lazy" />
                </div>
                <figcaption>
                  <span className="plate__no">No. {String(i + 1).padStart(2, "0")}</span>
                  <span className="plate__title">{book.title}</span>
                  <span className="plate__meta">{book.meta}</span>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Journal */}
      <section className="section section--tight" aria-labelledby="journal-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">The journal</p>
              <h2 id="journal-title" className="display display--md">Notes for writers</h2>
            </div>
            <div style={{ justifySelf: "start" }}>
              <Link to="/blog" className="link-arrow">
                All articles <Arrow />
              </Link>
            </div>
          </Reveal>
          <ul className="journal">
            {posts.map((post) => (
              <li key={post.id}>
                <Link to={`/article?id=${post.id}`}>
                  <span className="journal__cat">{post.category}</span>
                  <span className="journal__title">{post.title}</span>
                  <span className="journal__meta">{post.readTime}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="section" aria-labelledby="cta-title">
        <div className="wrap cta-band">
          <Reveal>
            <h2 id="cta-title" className="display display--xl">
              Send us your <em>first chapter</em>.
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link to="/contact" className="btn btn--primary">
              Start your book <Arrow />
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn--ghost">
              Email the editors
            </a>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}

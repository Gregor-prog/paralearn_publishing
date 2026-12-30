import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import PressStory from "@/components/site/press/PressStory";
import ServiceShelf from "@/components/site/press/ServiceShelf";
import { AUTHOR_SHELF } from "@/components/site/shelves";
import TitleWall from "@/components/site/press/TitleWall";
import { Timeline } from "@/components/site/Contents";
import { BOOKS, GENRES } from "@/data/content";
import { BLOG_POSTS } from "@/data/posts";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ path: "/" });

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
  const posts = BLOG_POSTS.slice(0, 3);

  return (
    <>
      {/* Hero, and the book being made */}
      <PressStory>
        <p className="kicker rise">A publishing house in Port Harcourt</p>
        <ProofHeadline />
        <p className="lede rise" style={{ "--delay": "240ms" }}>
          Editing, cover design, ISBN, printing and marketing for first-time authors, academics and storytellers.
          One small team takes your book from manuscript to market.
        </p>
        <div className="hero__meta rise" style={{ "--delay": "340ms" }}>
          <Link href="/contact" className="btn btn--primary">
            Start your book <Arrow />
          </Link>
          <Link href="/services" className="link-arrow">
            See what we do
          </Link>
        </div>
      </PressStory>

      {/* What we publish */}
      <div className="genres" role="img" aria-label={`We publish: ${GENRES.join(", ")}`}>
        <div className="genres__track" aria-hidden="true">
          {[...GENRES, ...GENRES, ...GENRES, ...GENRES].map((g, i) => (
            <span key={i}>{g}</span>
          ))}
        </div>
      </div>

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
            <p className="lede">Academic texts, professional guides and first books, edited, designed and printed with their authors.</p>
          </Reveal>

          <div className="plates">
            {BOOKS.map((book, i) => (
              <Reveal as="figure" key={book.title} className={`plate plate--${"abcd"[i]}`} delay={i * 80}>
                <div className="plate__img-wrap">
                  <Image className="plate__img" src={book.img} alt={book.alt} sizes="(max-width: 800px) 100vw, 50vw" />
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

      {/* The shelf */}
      <ServiceShelf
        items={AUTHOR_SHELF}
        id="shelf"
        kicker="The shelf"
        title="Everything a book needs, under one roof."
        lede="Take one service or the whole set; your book stays in your name and your voice."
      />

      {/* Promise */}
      <section className="section cloth" aria-label="Our promise">
        <div className="wrap pull">
          <div className="pull__mark" aria-hidden="true">“</div>
          <Reveal as="blockquote">
            <p>
              Finishing a manuscript should be the <em>beginning</em> of your book&apos;s life, not the end of it.
            </p>
            <footer>
              <strong>The Parakletus promise</strong>
              Tailored guidance from people, speed from good tools.
            </footer>
          </Reveal>
        </div>
      </section>

      {/* How long it takes */}
      <section className="section" aria-labelledby="time-title">
        <div className="wrap">
          <Reveal>
            <p className="kicker">How long it takes</p>
            <h2 id="time-title" className="display display--lg" style={{ maxWidth: "18ch" }}>
              In your hands in three to six months.
            </h2>
          </Reveal>
          <Timeline />
        </div>
      </section>

      {/* Beyond the book */}
      <section className="section section--tight section--deep" aria-labelledby="beyond-title">
        <div className="wrap cta-band">
          <Reveal>
            <p className="kicker">Beyond the book</p>
            <h2 id="beyond-title" className="display display--md" style={{ maxWidth: "22ch" }}>
              Research support, data analysis, DOIs and journals, from the same house.
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link href="/services" className="btn btn--ink">
              All six divisions <Arrow />
            </Link>
            <Link href="/institutions" className="btn btn--ghost">
              For institutions
            </Link>
          </Reveal>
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
              <Link href="/blog" className="link-arrow">
                All articles <Arrow />
              </Link>
            </div>
          </Reveal>
          <ul className="journal">
            {posts.map((post) => (
              <li key={post.id}>
                <Link href={`/article?id=${post.id}`}>
                  <span className="journal__cat">{post.category}</span>
                  <span className="journal__title">{post.title}</span>
                  <span className="journal__meta">{post.readTime}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Customer feedback */}
      <section className="section section--tight section--deep" aria-labelledby="feedback-title">
        <div className="wrap cta-band">
          <Reveal>
            <p className="kicker">2026 customer feedback</p>
            <h2 id="feedback-title" className="display display--md" style={{ maxWidth: "22ch" }}>
              Worked with us in 2026? Tell us how we <em>did</em>.
            </h2>
            <p className="lede" style={{ marginTop: 20 }}>It takes about 3 minutes, and you don&apos;t need to give your name.</p>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link href="/feedback" className="btn btn--primary">
              Give feedback <Arrow />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* The blank cover */}
      <TitleWall />
    </>
  );
}

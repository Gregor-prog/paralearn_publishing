import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import BlogIndex from "@/components/site/BlogIndex";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Journal",
  description: "Writing tips, publishing trends and author spotlights from the Parakletus Publishing team.",
  path: "/blog",
});

export default function Blog() {
  return (
    <>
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
          <BlogIndex />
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
            <Link href="/contact" className="btn btn--primary">
              Start your book <Arrow />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

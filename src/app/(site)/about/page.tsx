import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import { Contents, Timeline } from "@/components/site/Contents";
import { images } from "@/data/content";
import { pageMetadata } from "@/lib/metadata";
import evanderImg from "@/assets/team/img101.jpg";
import faithImg from "@/assets/team/img93.jpg";
import favourImg from "@/assets/team/img91.jpg";
import taiwoImg from "@/assets/team/img97.jpg";
import edwinImg from "@/assets/team/img99.jpg";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Parakletus Publishing is a small Port Harcourt press re-inventing traditional publishing with one-on-one support and AI-assisted tools, from first draft to a book on the shelf.",
  path: "/about",
});

const TEAM = [
  { avatar: evanderImg, name: "Evander Ikechukwu", role: "Director", bio: "Leads Parakletus's vision for accessible, author-first publishing across Africa." },
  { avatar: faithImg, name: "Faith Olowodunoye", role: "Media Manager", bio: "Shapes how Parakletus shows up online and builds community with authors." },
  { avatar: favourImg, name: "Akinwamide Favour", role: "Writer", bio: "Crafts manuscripts and editorial guidance across fiction and non-fiction." },
  { avatar: taiwoImg, name: "Taiwo Ade-Onojobi", role: "Designer", bio: "Designs covers and layouts that give every book a distinct identity." },
  { avatar: edwinImg, name: "Edwin Omorowa", role: "Writer", bio: "Supports authors from first draft to final manuscript." },
];

export default function About() {
  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">About the press</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              A small press for <em>big</em> first books.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            We bring the writer in you to life, with people who read every page and tools that save you months.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <p className="manifesto">
              Parakletus exists so that finishing a manuscript is <mark>the beginning of your journey</mark>, not the end of
              it. We design, print and market every form of literary work, from fiction and non-fiction to research papers
              and statements of purpose, <mark>always in your name and your voice</mark>.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="story-title">
        <div className="wrap split">
          <Reveal className="duotone" style={{ aspectRatio: "4 / 5" }}>
            <Image src={images.authorPortrait} alt="A Nigerian author in a white kaftan and fila, seated outdoors" sizes="(max-width: 860px) 100vw, 50vw" />
          </Reveal>
          <Reveal delay={120}>
            <p className="kicker">Our story</p>
            <h2 id="story-title" className="display display--md" style={{ marginBottom: 24 }}>
              Re-inventing the slow, closed parts of publishing.
            </h2>
            <p className="muted" style={{ maxWidth: "52ch", marginTop: 0 }}>
              Traditional publishing asks authors to wait a year or more and give up control. We pair one-on-one editorial
              support with AI-assisted tools, so authors across Nigeria and beyond can move from a first draft to a
              published, marketed book in months.
            </p>
            <p className="muted" style={{ maxWidth: "52ch", marginTop: 16 }}>
              The AI handles the repetitive parts. The writing stays yours, and every decision about your book is made with
              you.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="how-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">How we work</p>
              <h2 id="how-title" className="display display--lg">Five chapters</h2>
            </div>
            <p className="lede">From the first consultation to the launch, in three to six months.</p>
          </Reveal>
          <Contents />
          <Timeline />
        </div>
      </section>

      <section className="section" aria-labelledby="team-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">Masthead</p>
              <h2 id="team-title" className="display display--lg">The people behind the press</h2>
            </div>
            <p className="lede">A small team of writers, editors and designers who work directly with every author we take on.</p>
          </Reveal>
          <ul className="masthead">
            {TEAM.map((m, i) => (
              <Reveal as="li" key={m.name} delay={i * 60}>
                <Image className="masthead__photo" src={m.avatar} alt="" width={64} height={64} />
                <span className="masthead__name">
                  {m.name}
                  <span className="masthead__role">{m.role}</span>
                </span>
                <p className="masthead__bio">{m.bio}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section cta-paper" aria-labelledby="about-cta">
        <div className="wrap cta-band">
          <Reveal>
            <h2 id="about-cta" className="display display--lg">
              Ready to start your <em>book</em>?
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link href="/contact" className="btn btn--primary">
              Talk to us <Arrow />
            </Link>
            <Link href="/services" className="btn btn--ghost">
              See services
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

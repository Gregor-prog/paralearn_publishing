import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import { Contents } from "@/components/site/Contents";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "DOI advice",
  description:
    "How to get DOIs for journal articles, books, chapters, conference papers and datasets. We prepare and check the metadata and help journals apply for Crossref membership or a sponsor.",
  path: "/doi",
});

const STEPS = [
  { ch: "I", title: "Send a brief", out: "A brief", desc: "Tell us what you publish, roughly how many items need DOIs, and whether you already have a DOI prefix." },
  { ch: "II", title: "Choose the route", out: "Advice", desc: "We explain the options: your own Crossref membership, or a sponsor, and what each application involves." },
  { ch: "III", title: "Metadata check", out: "Clean records", desc: "We check titles, authors, dates, licences and landing-page URLs, and send back anything missing." },
  { ch: "IV", title: "Your first deposit", out: "Live DOIs", desc: "You deposit under your own prefix. We check that each DOI resolves to the right page." },
];

export default function DoiPage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">DOI & identifiers</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              A permanent address for every <em>paper</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Advice on getting DOIs for articles, books, chapters, conference papers and datasets, with the metadata prepared and
            checked. The DOI itself is registered by the publisher, under its own prefix.
          </p>
        </div>
      </header>

      <section className="section" aria-labelledby="doi-what">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <Reveal>
            <h2 id="doi-what" className="display display--md" style={{ marginBottom: 20 }}>
              What we do
            </h2>
            <p className="muted" style={{ maxWidth: "48ch", marginTop: 0 }}>
              We prepare everything a DOI needs and stay with you through the first deposit. We don&apos;t register DOIs on
              anyone&apos;s behalf; the registration is in your name. Every engagement is priced in a written quotation.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ul className="shelf__list">
              <li>Advice on the right route: your own Crossref membership, or a sponsor</li>
              <li>Metadata prepared and checked, ready to deposit</li>
              <li>A DOI suffix scheme and workflow for journals</li>
              <li>Help with your first deposit, and a check that each DOI resolves</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="doi-how">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">How it works</p>
              <h2 id="doi-how" className="display display--md">Four short chapters</h2>
            </div>
            <p className="lede">Most delays come from incomplete metadata, so we check it before anything is deposited.</p>
          </Reveal>
          <Contents steps={STEPS} />
        </div>
      </section>

      <section className="section" aria-labelledby="doi-facts">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <Reveal>
            <p className="kicker">Good to know</p>
            <h2 id="doi-facts" className="display display--md">What a DOI does, and doesn&apos;t</h2>
          </Reveal>
          <ol className="notes">
            <Reveal as="li">
              <strong>It makes work citable</strong>
              <p>A DOI is a persistent link. If the page moves, the DOI is updated so citations keep working.</p>
            </Reveal>
            <Reveal as="li" delay={60}>
              <strong>It is not indexing</strong>
              <p>
                A DOI does not get a journal or article indexed in Scopus, Web of Science or any other database. Indexing is
                decided by each database against its own criteria.
              </p>
            </Reveal>
            <Reveal as="li" delay={120}>
              <strong>The prefix is yours</strong>
              <p>
                A DOI prefix belongs to the member that registers it. Your DOIs should sit under your own prefix, or a
                sponsor&apos;s, so you keep control of them.
              </p>
            </Reveal>
            <Reveal as="li" delay={180}>
              <strong>We advise; you register</strong>
              <p>
                We prepare the metadata and guide each step, but the publisher registers the DOI. If you publish a journal,
                register it in your portal so we can verify its details once.
              </p>
            </Reveal>
          </ol>
        </div>
      </section>

      <section className="section cta-paper" aria-labelledby="doi-cta">
        <div className="wrap cta-band">
          <Reveal>
            <h2 id="doi-cta" className="display display--lg">
              Ready when your <em>metadata</em> is.
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link href="/request?service=doi-advice" className="btn btn--primary">
              Ask for DOI advice <Arrow />
            </Link>
            <Link href="/services/crossref-membership-support" className="btn btn--ghost">
              Crossref membership support
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

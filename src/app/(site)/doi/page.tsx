import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import DoiCalculator from "@/components/site/DoiCalculator";
import { Contents } from "@/components/site/Contents";
import { DOI_UNIT_KOBO } from "@/data/catalogue";
import { formatNaira } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "DOI registration",
  description: `Register DOIs for journal articles, books, chapters, conference papers and datasets. ${formatNaira(DOI_UNIT_KOBO)} per DOI, with metadata checked before registration.`,
  path: "/doi",
});

const STEPS = [
  { ch: "I", title: "Send the list", out: "A brief", desc: "Tell us what needs DOIs and how many. Journals register once so future issues are quicker." },
  { ch: "II", title: "Metadata check", out: "Clean records", desc: "We check titles, authors, dates, licences and landing-page URLs, and send back anything missing." },
  { ch: "III", title: "Registration", out: "Live DOIs", desc: "Each DOI is registered and tested to confirm it resolves to the right page." },
  { ch: "IV", title: "Hand-over", out: "A DOI list", desc: "You receive every DOI with its URL, ready to print on the article or book." },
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
            DOI registration for articles, books, chapters, conference papers and datasets, at {formatNaira(DOI_UNIT_KOBO)} per DOI.
          </p>
        </div>
      </header>

      <section className="section" aria-labelledby="calc-title">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <Reveal>
            <h2 id="calc-title" className="display display--md" style={{ marginBottom: 20 }}>
              What it costs
            </h2>
            <p className="muted" style={{ maxWidth: "48ch", marginTop: 0 }}>
              One flat price per DOI. Use the estimate to plan a budget for an issue, a book or a conference; we confirm the
              exact amount in a written quotation before anything is charged.
            </p>
            <ul className="shelf__list" style={{ marginTop: 24 }}>
              <li>{formatNaira(DOI_UNIT_KOBO)} per DOI</li>
              <li>Excludes onboarding fees, taxes or discounts</li>
              <li>2 business days after complete metadata</li>
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <DoiCalculator unitKobo={DOI_UNIT_KOBO} />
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
            <p className="lede">Most delays come from incomplete metadata, so we check it before anything is registered.</p>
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
              <strong>Journals register first</strong>
              <p>
                If you publish a journal, register it in your portal. We verify the journal&apos;s details once, then each issue is
                quicker.
              </p>
            </Reveal>
            <Reveal as="li" delay={180}>
              <strong>Ordering online is coming</strong>
              <p>For now, request DOI registration as a service and we&apos;ll handle the order with you.</p>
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
            <Link href="/request?service=doi-registration" className="btn btn--primary">
              Request DOI registration <Arrow />
            </Link>
            <Link href="/institutions" className="btn btn--ghost">
              For journals and libraries
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

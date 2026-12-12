import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import ContactForm from "@/components/site/ContactForm";
import { CONTACT_EMAIL } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "For institutions",
  description:
    "Publishing, DOI registration, journal platforms, research support and training for universities, libraries and journals in Nigeria. Institutional accounts with one place for every project.",
  path: "/institutions",
});

const AUDIENCES = [
  {
    no: "I",
    title: "Universities and faculties",
    body: "Research methods and data analysis training for postgraduate cohorts, editorial support for staff publications, and production of departmental textbooks and proceedings.",
    links: [
      { href: "/services/training", label: "Training & capacity building" },
      { href: "/services/research", label: "Research & academic support" },
    ],
  },
  {
    no: "II",
    title: "Libraries and repositories",
    body: "DOI registration for theses, reports and datasets, researcher identifier clean-up, and metadata work that makes your collection easier to cite and find.",
    links: [
      { href: "/doi", label: "DOI registration" },
      { href: "/services/researcher-identifiers", label: "ORCID & researcher profiles" },
    ],
  },
  {
    no: "III",
    title: "Journals and societies",
    body: "A journal website and submission system set up for your editorial workflow, author guidelines and policies drafted, and issue-by-issue production support.",
    links: [
      { href: "/services/journal-infrastructure", label: "Journal infrastructure" },
      { href: "/portal/journals/new", label: "Register a journal" },
    ],
  },
];

const HOW = [
  { ch: "I", title: "Conversation", out: "A scope", desc: "We meet your team, online or in Port Harcourt, and agree what success looks like." },
  { ch: "II", title: "Proposal", out: "A quotation", desc: "A written quotation with a payment plan that fits your budget cycle." },
  { ch: "III", title: "Agreement", out: "A signed SLA", desc: "A service agreement that names deliverables, milestones and who signs off." },
  { ch: "IV", title: "Delivery", out: "Progress you can see", desc: "Milestones, files and messages tracked in your institution's portal." },
];

export default function InstitutionsPage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">For institutions</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              A publishing partner for the whole <em>campus</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            For universities, libraries and journals that need publishing, identifiers, journal platforms or training, with
            every project in one account.
          </p>
        </div>
      </header>

      <section className="section" aria-labelledby="who-title">
        <div className="wrap">
          <Reveal className="section-head">
            <h2 id="who-title" className="display display--md">Who we work with</h2>
            <p className="lede">Three kinds of institution, one team. Projects can start small: a single issue, a single cohort.</p>
          </Reveal>
          <ol className="svc">
            {AUDIENCES.map((a) => (
              <li key={a.no}>
                <span className="svc__no">{a.no}.</span>
                <h3 className="display display--sm">{a.title}</h3>
                <div className="svc__body">
                  <p>{a.body}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px" }}>
                    {a.links.map((l) => (
                      <Link key={l.href} href={l.href} className="link-arrow">
                        {l.label} <Arrow />
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="inst-how">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">How an engagement runs</p>
              <h2 id="inst-how" className="display display--md">From first call to sign-off</h2>
            </div>
            <p className="lede">
              Institution accounts let a coordinator see every request, quotation, agreement and invoice in one place.
            </p>
          </Reveal>
          <ol className="contents" style={{ marginTop: 0 }}>
            {HOW.map((s) => (
              <li key={s.ch}>
                <span className="contents__ch" aria-hidden="true">{s.ch}.</span>
                <div>
                  <div className="contents__line">
                    <span className="contents__title">{s.title}</span>
                    <span className="contents__leader" aria-hidden="true" />
                    <span className="contents__page">{s.out}</span>
                  </div>
                </div>
                <p className="contents__desc">{s.desc}</p>
              </li>
            ))}
          </ol>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 40 }}>
            <Link href="/register?type=institution" className="btn btn--ink">
              Open an institution account <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="enquiry-title" id="enquiry">
        <div className="wrap contact-grid">
          <div>
            <Reveal>
              <p className="kicker">Enquiries</p>
              <h2 id="enquiry-title" className="display display--md" style={{ marginBottom: 28 }}>
                Tell us what your institution needs.
              </h2>
            </Reveal>
            <ContactForm
              idPrefix="inst"
              withOrganisation
              subjectPrefix="Institutional enquiry"
              stageLegend="What kind of institution?"
              stages={["University or faculty", "Library or repository", "Journal or society", "Other"]}
              needsLegend="What are you interested in?"
              needs={["Publishing", "DOI registration", "Journal platform", "Research support", "Data analysis", "Training"]}
              messageLabel="About the project"
              messagePlaceholder="What you'd like to achieve, rough scale (number of titles, issues or participants) and any dates."
              submitLabel="Send enquiry"
            />
          </div>
          <Reveal as="aside" className="cloth card-cloth" delay={120} aria-label="Contact details">
            <dl className="dl">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>Port Harcourt, Nigeria</dd>
              </div>
              <div>
                <dt>Working with</dt>
                <dd style={{ fontFamily: "var(--font-ui)", fontSize: "0.9375rem", lineHeight: 1.6, color: "var(--cloth-soft)" }}>
                  Institutions anywhere in Nigeria, on site or online. Procurement paperwork and purchase orders are fine; tell us
                  what your bursary needs.
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>
    </>
  );
}

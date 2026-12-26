import { Suspense } from "react";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import ContactForm, { TitledContactForm } from "@/components/site/ContactForm";
import { SERVICES } from "@/data/content";
import { CONTACT_EMAIL } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Tell us about your book. Parakletus Publishing replies to every enquiry within 24 hours.",
  path: "/contact",
});

const STAGES = ["Still writing", "Draft finished", "Edited, needs design", "Ready to print"];
const FORM = { stages: STAGES, needs: SERVICES.map((s) => s.spine) };

export default function Contact() {
  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">Start your book</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              Tell us about the <em>book</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Where it is, what it needs, and when you&apos;d like to hold it. An editor replies within 24 hours.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap contact-grid">
          <Reveal>
            <Suspense fallback={<ContactForm {...FORM} />}>
              <TitledContactForm {...FORM} />
            </Suspense>
          </Reveal>

          <Reveal as="aside" className="cloth card-cloth" delay={120} aria-label="Contact details">
            <dl className="dl">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </dd>
              </div>
              <div>
                <dt>Studio</dt>
                <dd>Port Harcourt, Nigeria</dd>
              </div>
              <div>
                <dt>Reply time</dt>
                <dd>Within 24 hours</dd>
              </div>
              <div>
                <dt>Helpful to include</dt>
                <dd style={{ fontFamily: "var(--font-ui)", fontSize: "0.9375rem", lineHeight: 1.6, color: "var(--cloth-soft)" }}>
                  Your title and genre, the word count, and any deadline like a launch, a convocation or a conference.
                </dd>
              </div>
              <div>
                <dt>Research, data or DOIs?</dt>
                <dd style={{ fontFamily: "var(--font-ui)", fontSize: "0.9375rem", lineHeight: 1.6, color: "var(--cloth-soft)" }}>
                  Use <Link href="/request" style={{ color: "var(--cloth-text)" }}>Request a service</Link> to send a full brief and track it in your portal.
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>
    </>
  );
}

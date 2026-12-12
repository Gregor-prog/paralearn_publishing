import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import { CATALOGUE, DIVISIONS, getDivision, type DivisionInfo } from "@/data/catalogue";
import type { Service, ServiceWithForm } from "@/lib/api/types";
import { getService, getServices } from "@/lib/server/public-data";
import { PRICING_NOTE, priceLabel } from "@/lib/pricing";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return [...DIVISIONS.map((d) => ({ slug: d.slug })), ...CATALOGUE.map((s) => ({ slug: s.slug }))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const division = getDivision(slug);
  if (division) return pageMetadata({ title: division.name, description: division.summary, path: `/services/${slug}` });
  const service = await getService(slug);
  if (!service) return { title: "Service not found" };
  return pageMetadata({ title: service.name, description: service.summary, path: `/services/${slug}` });
}

export default async function ServiceOrDivisionPage({ params }: Props) {
  const { slug } = await params;
  const division = getDivision(slug);
  if (division) {
    const services = (await getServices()).filter((s) => s.division === division.slug);
    return <DivisionView division={division} services={services} />;
  }
  const service = await getService(slug);
  if (!service) notFound();
  return <ServiceView service={service} division={getDivision(service.division)} />;
}

function DivisionView({ division, services }: { division: DivisionInfo; services: Service[] }) {
  const index = DIVISIONS.findIndex((d) => d.slug === division.slug);
  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">
              Division {String(index + 1).padStart(2, "0")} of {String(DIVISIONS.length).padStart(2, "0")}
            </p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              {division.name}
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            {division.summary}
          </p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <Reveal>
            <p className="manifesto" style={{ fontSize: "clamp(1.375rem, 2.4vw, 2rem)" }}>
              {division.body}
            </p>
          </Reveal>
          <Reveal delay={100}>
            <p className="kicker">Who it&apos;s for</p>
            <ul className="shelf__list">
              {division.forWhom.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="division-services">
        <div className="wrap">
          <Reveal className="section-head">
            <h2 id="division-services" className="display display--md">
              Services
            </h2>
            <p className="lede">Open a service for what&apos;s included and what we&apos;ll ask you, or request it straight away.</p>
          </Reveal>
          <ul className="journal">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`}>
                  <span className="journal__cat">{priceLabel(s)}</span>
                  <span className="journal__title">
                    {s.name}
                    <small>{s.summary}</small>
                  </span>
                  <span className="journal__meta">{s.turnaround ?? ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DivisionPager current={division.slug} />
    </>
  );
}

function DivisionPager({ current }: { current: string }) {
  const i = DIVISIONS.findIndex((d) => d.slug === current);
  const next = DIVISIONS[(i + 1) % DIVISIONS.length];
  return (
    <section className="section cta-paper" aria-labelledby="division-cta">
      <div className="wrap cta-band">
        <Reveal>
          <p className="kicker">Next division</p>
          <h2 id="division-cta" className="display display--md">
            <Link href={`/services/${next.slug}`} className="title-link">
              {next.name}
            </Link>
          </h2>
        </Reveal>
        <Reveal className="cta-band__actions" delay={120}>
          <Link href="/request" className="btn btn--primary">
            Request a service <Arrow />
          </Link>
          <Link href="/services" className="btn btn--ghost">
            All divisions
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function ServiceView({ service, division }: { service: ServiceWithForm; division: DivisionInfo | undefined }) {
  const questions = service.formSchema.steps.flatMap((s) => s.fields).filter((f) => f.type !== "file");
  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">
              {division ? <Link href={`/services/${division.slug}`} className="kicker-link">{division.name}</Link> : "Service"}
            </p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              {service.name}
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            {service.summary}
          </p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="wrap contact-grid">
          <div>
            <Reveal>
              <p className="kicker">What you receive</p>
              <ul className="shelf__list" style={{ fontSize: "1.0625rem" }}>
                {service.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Reveal>

            {questions.length > 0 && (
              <Reveal style={{ marginTop: 48 }}>
                <p className="kicker">What we&apos;ll ask you</p>
                <ol className="notes">
                  {service.formSchema.steps.map((step) => (
                    <li key={step.id}>
                      <strong>{step.title}</strong>
                      <p>{step.fields.filter((f) => f.type !== "file").map((f) => f.label).join(" · ")}</p>
                    </li>
                  ))}
                </ol>
                <p className="faint" style={{ fontSize: "0.875rem", marginTop: 16 }}>
                  Plus a project title, an optional deadline, any supporting documents, and four short declarations.
                </p>
              </Reveal>
            )}
          </div>

          <Reveal as="aside" className="cloth card-cloth" delay={120} aria-label="Pricing and turnaround">
            <dl className="dl">
              <div>
                <dt>Price</dt>
                <dd>{priceLabel(service)}</dd>
              </div>
              <div>
                <dt>Turnaround</dt>
                <dd>{service.turnaround ?? "Agreed in your quotation"}</dd>
              </div>
              <div>
                <dt>How it works</dt>
                <dd style={{ fontFamily: "var(--font-ui)", fontSize: "0.9375rem", lineHeight: 1.6, color: "var(--cloth-soft)" }}>
                  Send a brief. We review it and send a written quotation. Work starts once you accept, sign the agreement and
                  pay the first instalment. {PRICING_NOTE}
                </dd>
              </div>
            </dl>
            <div style={{ display: "grid", gap: 10, marginTop: 32 }}>
              <Link href={`/request?service=${service.slug}`} className="btn btn--paper">
                Request this service <Arrow />
              </Link>
              {service.slug === "doi-registration" && (
                <Link href="/doi" className="btn btn--line-light">
                  Estimate DOI costs
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section cta-paper" aria-labelledby="service-cta">
        <div className="wrap cta-band">
          <Reveal>
            <h2 id="service-cta" className="display display--md">
              Questions before you send a brief?
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link href="/contact" className="btn btn--ghost">
              Talk to us
            </Link>
            {division && (
              <Link href={`/services/${division.slug}`} className="link-arrow">
                More in {division.name.toLowerCase()}
              </Link>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}

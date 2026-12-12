import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import Shelf from "@/components/site/Shelf";
import { AUTHOR_SHELF, DIVISION_SHELF } from "@/components/site/shelves";
import { SERVICES } from "@/data/content";
import { DIVISIONS } from "@/data/catalogue";
import { getServices } from "@/lib/server/public-data";
import { priceLabel } from "@/lib/pricing";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "Research and academic support, data analysis, scholarly publishing, DOI registration, journal infrastructure and training, plus editing, cover design, ISBN, printing and marketing for authors in Nigeria and beyond.",
  path: "/services",
});

export const revalidate = 3600;

const SWATCH: Record<string, string> = {
  cloth: "var(--cloth)",
  brand: "var(--brand)",
  bright: "var(--brand-bright)",
  muted: "var(--brand-muted)",
  tint: "var(--brand-tint)",
  ink: "var(--ink)",
  paper: "var(--paper)",
  proof: "var(--proof)",
};

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">Services</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              Everything between the first question and the <em>bookshop</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Six divisions under one roof. Send a brief for any service, get a written quotation, and follow the work in your
            portal.
          </p>
        </div>
      </header>

      <section className="section" aria-labelledby="divisions-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">The divisions</p>
              <h2 id="divisions-title" className="display display--md">Six shelves, one house.</h2>
            </div>
            <p className="lede">Pull a spine to see who each division is for, then open it for the full list of services.</p>
          </Reveal>
          <Reveal>
            <Shelf items={DIVISION_SHELF} id="divisions" label="Our divisions" initial={0} />
          </Reveal>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="catalogue-title">
        <div className="wrap">
          <Reveal className="section-head">
            <h2 id="catalogue-title" className="display display--md">The catalogue</h2>
            <p className="lede">Every service starts with a brief. We reply with a quotation before any work or payment.</p>
          </Reveal>

          <ol className="svc">
            {DIVISIONS.map((d, i) => {
              const list = services.filter((s) => s.division === d.slug);
              return (
                <li id={`division-${d.slug}`} key={d.slug}>
                  <div>
                    <span className="svc__no">{String(i + 1).padStart(2, "0")}</span>
                    <div className="svc__swatch" aria-hidden="true" style={{ background: SWATCH[d.tone], boxShadow: d.tone === "paper" ? "inset 0 0 0 1.5px var(--ink)" : "none" }} />
                  </div>
                  <div>
                    <h3 className="display display--sm" style={{ marginBottom: 14 }}>
                      <Link href={`/services/${d.slug}`} className="title-link">
                        {d.name}
                      </Link>
                    </h3>
                    <p className="muted" style={{ margin: 0, maxWidth: "44ch" }}>{d.summary}</p>
                  </div>
                  <div className="svc__body">
                    <ul className="catalogue-list">
                      {list.map((s) => (
                        <li key={s.slug}>
                          <Link href={`/services/${s.slug}`}>
                            <span className="catalogue-list__name">{s.name}</span>
                            <span className="catalogue-list__price">{priceLabel(s)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="authors-title">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">For authors</p>
              <h2 id="authors-title" className="display display--md">The book list</h2>
            </div>
            <p className="lede">
              Nine services in the order an author needs them. Use one, or let us carry the whole book from draft to launch.
            </p>
          </Reveal>
          <Reveal>
            <Shelf items={AUTHOR_SHELF} id="authors" />
          </Reveal>

          <ol className="svc" style={{ marginTop: "clamp(56px, 7vw, 96px)" }}>
            {SERVICES.map((s, i) => (
              <li id={s.slug} key={s.slug}>
                <div>
                  <span className="svc__no">{String(i + 1).padStart(2, "0")}</span>
                  <div className="svc__swatch" aria-hidden="true" style={{ background: SWATCH[s.tone], boxShadow: s.tone === "paper" ? "inset 0 0 0 1.5px var(--ink)" : "none" }} />
                </div>
                <h3 className="display display--sm">{s.name}</h3>
                <div className="svc__body">
                  <p>{s.summary}</p>
                  <ul className="shelf__list" style={{ marginBottom: 0 }}>
                    {s.includes.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section cta-paper" aria-labelledby="svc-cta">
        <div className="wrap cta-band">
          <Reveal>
            <p className="kicker">Not sure where to start?</p>
            <h2 id="svc-cta" className="display display--lg">
              Tell us about the project. We&apos;ll suggest the <em>shortest</em> path.
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link href="/request" className="btn btn--primary">
              Request a service <Arrow />
            </Link>
            <Link href="/contact" className="btn btn--ghost">
              Talk to an editor
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

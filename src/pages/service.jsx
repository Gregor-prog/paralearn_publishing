import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import Shelf from "../components/Shelf";
import { Arrow, Reveal } from "../components/ui";
import { SERVICES } from "../data/content";

const SWATCH = {
  cloth: "var(--cloth)",
  violet: "var(--violet)",
  vivid: "var(--violet-vivid)",
  lavender: "var(--lavender)",
  tint: "var(--violet-tint)",
  ink: "var(--ink)",
  paper: "var(--paper)",
  proof: "var(--proof)",
};

export default function Service() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <Layout
      seo={{
        title: "Services | Parakletus Publishing",
        description:
          "Author coaching, editing, cover design, typesetting, ISBN and barcodes, printing, marketing and workshops for authors in Nigeria and beyond.",
        path: "/services",
      }}
    >
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">Services</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              Everything between the last full stop and the <em>bookshop</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Nine services in the order an author needs them. Use one, or let us carry the whole book from draft to launch.
          </p>
        </div>
      </header>

      <section className="section" aria-label="Browse services on the shelf">
        <div className="wrap">
          <Reveal>
            <Shelf />
          </Reveal>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="all-services">
        <div className="wrap">
          <Reveal className="section-head">
            <h2 id="all-services" className="display display--md">The full list</h2>
            <p className="lede">Every service is scoped to your book. Tell us where you are and we'll tell you what you need.</p>
          </Reveal>

          <ol className="svc">
            {SERVICES.map((s, i) => (
              <li id={s.slug} key={s.slug}>
                <div>
                  <span className="svc__no">{String(i + 1).padStart(2, "0")}</span>
                  <div
                    className="svc__swatch"
                    aria-hidden="true"
                    style={{ background: SWATCH[s.tone], boxShadow: s.tone === "paper" ? "inset 0 0 0 1.5px var(--ink)" : "none" }}
                  />
                </div>
                <h2 className="display display--sm">{s.name}</h2>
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
              Tell us about the book. We'll suggest the <em>shortest</em> path to print.
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link to="/contact" className="btn btn--primary">
              Talk to an editor <Arrow />
            </Link>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}

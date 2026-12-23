import { STEPS } from "@/data/content";
import { Reveal } from "@/components/ui/Reveal";

/** The publishing process, set as a book's table of contents. */
export function Contents({ steps = STEPS }: { steps?: { ch: string; title: string; out: string; desc: string }[] }) {
  return (
    <ol className="contents">
      {steps.map((step, i) => (
        <Reveal as="li" key={step.ch} delay={i * 70}>
          <span className="contents__ch" aria-hidden="true">{step.ch}.</span>
          <div>
            <div className="contents__line">
              <span className="contents__title">{step.title}</span>
              <span className="contents__leader" aria-hidden="true" />
              <span className="contents__page">{step.out}</span>
            </div>
          </div>
          <p className="contents__desc">{step.desc}</p>
        </Reveal>
      ))}
    </ol>
  );
}

/** Manuscript-to-print time, Parakletus vs. the traditional route (months). */
export function Timeline() {
  const ticks = [0, 3, 6, 9, 12, 15, 18];
  return (
    <Reveal className="timeline">
      <div className="timeline__head">
        <h3>Months from manuscript to printed book</h3>
        <span className="faint" style={{ fontSize: "0.8125rem" }}>Typical ranges. Your schedule is agreed at the planning stage.</span>
      </div>

      <div className="timeline__row">
        <div className="timeline__label">
          Parakletus <span>3 to 6 months</span>
        </div>
        <div className="timeline__track" role="img" aria-label="Parakletus: 3 to 6 months">
          <div className="timeline__bar timeline__bar--range" style={{ "--from": 0, "--to": 6 }} />
          <div className="timeline__bar timeline__bar--us" style={{ "--from": 0, "--to": 3 }} />
        </div>
      </div>

      <div className="timeline__row">
        <div className="timeline__label">
          Traditional route <span>12 to 18 months</span>
        </div>
        <div className="timeline__track" role="img" aria-label="Traditional publishing: 12 to 18 months">
          <div className="timeline__bar timeline__bar--them" style={{ "--from": 0, "--to": 18 }} />
          <div className="timeline__bar timeline__bar--them-solid" style={{ "--from": 0, "--to": 12 }} />
        </div>
      </div>

      <div className="timeline__axis" aria-hidden="true">
        <span />
        <div>
          {ticks.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

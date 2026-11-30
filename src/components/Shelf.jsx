import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SERVICES } from "../data/content";
import { Arrow } from "./ui";

/**
 * Services as book spines on a shelf. Pull a spine to read about it.
 * Desktop: upright spines. Mobile: the same books lying flat in a stack.
 * Keyboard: tablist semantics with arrow-key navigation.
 */
export default function Shelf({ linkBase = "/services" }) {
  const [active, setActive] = useState(1);
  const tabs = useRef([]);
  const svc = SERVICES[active];

  const onKeyDown = (e) => {
    const last = SERVICES.length - 1;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = active === last ? 0 : active + 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = active === 0 ? last : active - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next !== null) {
      e.preventDefault();
      setActive(next);
      tabs.current[next]?.focus();
    }
  };

  return (
    <div className="shelf">
      <div className="shelf__row" role="tablist" aria-label="Our services" aria-orientation="horizontal" onKeyDown={onKeyDown}>
        {SERVICES.map((s, i) => (
          <button
            key={s.slug}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`spine-${s.slug}`}
            aria-selected={i === active}
            aria-controls="shelf-panel"
            tabIndex={i === active ? 0 : -1}
            className={`spine spine--${s.tone}`}
            style={{ "--h": `${s.h}%`, "--w": `${s.w}px`, "--stack-w": `${74 + ((i * 37) % 26)}%` }}
            onClick={() => setActive(i)}
          >
            <span className="spine__band spine__band--top" aria-hidden="true" />
            <span className="spine__title">{s.spine}</span>
            <span className="spine__band spine__band--bottom" aria-hidden="true" />
            <span className="spine__no" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      <div id="shelf-panel" role="tabpanel" aria-labelledby={`spine-${svc.slug}`} className="shelf__card">
        <div key={svc.slug} className="panel-in" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <p className="shelf__count">
            {String(active + 1).padStart(2, "0")} / {String(SERVICES.length).padStart(2, "0")}
          </p>
          <h3 className="display display--sm">{svc.name}</h3>
          <p>{svc.summary}</p>
          <ul className="shelf__list">
            {svc.includes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Link to={`${linkBase}#${svc.slug}`} className="link-arrow">
            More on {svc.spine.toLowerCase()} <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}

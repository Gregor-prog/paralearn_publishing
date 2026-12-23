"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { SpineTone } from "@/data/content";
import { Arrow } from "@/components/ui/Arrow";

export interface ShelfItem {
  slug: string;
  spine: string;
  name: string;
  summary: string;
  includes: string[];
  tone: SpineTone;
  h: number;
  w: number;
  href: string;
  linkLabel: string;
}

/**
 * Items as book spines on a shelf. Pull a spine to read about it.
 * Desktop: upright spines. Mobile: the same books lying flat in a stack.
 * Keyboard: tablist semantics with arrow-key navigation.
 */
export default function Shelf({ items, label = "Our services", initial = 1, id = "shelf" }: { items: ShelfItem[]; label?: string; initial?: number; id?: string }) {
  const [active, setActive] = useState(Math.min(initial, items.length - 1));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = items[active];

  const onKeyDown = (e: KeyboardEvent) => {
    const last = items.length - 1;
    let next: number | null = null;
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
      <div className="shelf__row" role="tablist" aria-label={label} aria-orientation="horizontal" onKeyDown={onKeyDown}>
        {items.map((s, i) => (
          <button
            key={s.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-spine-${s.slug}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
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

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-spine-${item.slug}`} className="shelf__card">
        <div key={item.slug} className="panel-in" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <p className="shelf__count">
            {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </p>
          <h3 className="display display--sm">{item.name}</h3>
          <p>{item.summary}</p>
          <ul className="shelf__list">
            {item.includes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <Link href={item.href} className="link-arrow">
            {item.linkLabel} <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import Barcode from "@/components/site/Barcode";
import Shelf, { type ShelfItem } from "@/components/site/Shelf";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import { clamp01, fillScreen, glide, useMotion, useZoom } from "./useZoom";
import "./press.css";

const FIRST = 0.4; // screens before the first book comes out
const EACH = 0.55; // screens each book stays the subject
const SWAP = 0.42; // part of that spent trading places with the next
const FACING = 16; // degrees an open book keeps, so its spine still shows

/** A spine's thickness as a share of the tallest book. */
const thick = (s: ShelfItem) => s.w * 0.00165;

const line = { stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const accent = { ...line, stroke: "var(--accent)", strokeWidth: 2.6 } as const;

/** What each service does to a book, drawn on the bottom half of its cover. */
const ART: Record<string, ReactNode> = {
  // a path with its milestones, ending at the launch
  coaching: <><path d="M12 82C34 82 24 58 46 58S62 32 88 26" {...line} strokeDasharray="0.1 4.4" strokeWidth="2.4" /><circle cx="12" cy="82" r="4" fill="currentColor" /><circle cx="46" cy="58" r="4" fill="currentColor" /><circle cx="86" cy="26" r="8" fill="var(--accent)" /></>,
  // a paragraph being corrected
  editing: <><path d="M10 28H90M10 44H52M64 44H90M10 60H90M10 76H62" {...line} strokeWidth="3" /><path d="M28 32C40 24 56 32 74 24M53 58L58 48L63 58M8 80C26 72 46 82 66 72" {...accent} /></>,
  // a cover's parts: back, spine, front
  "cover-design": <><path d="M8 24H44V84H8ZM44 24H52V84H44ZM52 24H92V84H52Z" {...line} /><circle cx="72" cy="60" r="13" fill="var(--accent)" /><path d="M58 34H84M58 40H74" {...line} strokeWidth="3" /></>,
  // a letter on its lines
  typesetting: <><path d="M4 34H96M4 48H96M4 76H96M4 88H96" {...line} strokeWidth="0.8" stroke="var(--accent)" /><text x="50" y="76" textAnchor="middle" className="sv__letter" fill="currentColor">Ag</text></>,
  // sheets becoming a stack
  print: <><path d="M50 22L90 38L50 54L10 38Z" fill="var(--accent)" />{[50, 60, 70].map((y) => <path key={y} d={`M10 ${y}L50 ${y + 16}L90 ${y}`} {...line} strokeWidth="2.4" />)}</>,
  // one book, reaching out
  marketing: <><circle cx="18" cy="78" r="7" fill="var(--accent)" />{[17, 29, 41, 53, 65].map((r) => <path key={r} d={`M18 ${78 - r}A${r} ${r} 0 0 1 ${18 + r} 78`} {...line} strokeWidth="2.2" />)}</>,
  // people round a table
  workshops: <><circle cx="50" cy="54" r="15" fill="var(--accent)" />{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={(50 + Math.cos(a) * 29).toFixed(2)} cy={(54 + Math.sin(a) * 29).toFixed(2)} r="5" fill="currentColor" />; })}</>,
  // the six divisions
  research: <><path d="M10 26H60M10 40H44M10 54H38M10 68H44M10 82H60" {...line} strokeWidth="3" /><circle cx="64" cy="54" r="19" stroke="var(--accent)" strokeWidth="5" /><path d="M78 68L92 82" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" /></>,
  "data-analysis": <><path d="M16 88V66M33 88V54M50 88V60M67 88V40M84 88V28" stroke="currentColor" strokeWidth="10" /><path d="M10 54L33 38L50 44L88 12" {...accent} strokeWidth="3" /></>,
  publishing: <><path d="M50 34C38 24 22 24 10 29V83C22 78 38 78 50 88C62 78 78 78 90 83V29C78 24 62 24 50 34ZM50 34V88" {...line} strokeWidth="2.6" /><path d="M64 44C70 41 76 41 82 42M64 54C70 51 76 51 82 52M18 42C24 41 30 41 36 44M18 52C24 51 30 51 36 54" {...line} /></>,
  "doi-identifiers": <><path d="M44 42L54 32A14 14 0 0 1 74 52L64 62" {...line} strokeWidth="6" /><path d="M56 60L46 70A14 14 0 0 1 26 50L36 40" {...accent} strokeWidth="6" /><path d="M42 59L58 43" {...line} strokeWidth="6" /></>,
  "journal-infrastructure": <>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${10 + (i % 3) * 28} ${24 + Math.floor(i / 3) * 34}h22v28h-22Z`} {...(i === 5 ? { fill: "var(--accent)" } : line)} strokeWidth="2.4" />)}</>,
  training: <><path d="M8 88H30V70H52V52H74V34H94" {...line} strokeWidth="4" /><circle cx="84" cy="22" r="6" fill="var(--accent)" /><circle cx="63" cy="42" r="4.5" fill="currentColor" /><circle cx="41" cy="60" r="4.5" fill="currentColor" /><circle cx="19" cy="78" r="4.5" fill="currentColor" /></>,
  // a checklist running ahead of the writer
  "ai-tools": <><path d="M36 30H90M36 48H80M36 66H86M36 84H58" {...line} strokeWidth="3" /><path d="M12 30L17 35L26 24M12 48L17 53L26 42M12 66L17 71L26 60" {...accent} /><path d="M66 78V90" {...accent} /></>,
};

interface ServiceShelfProps {
  items: ShelfItem[];
  id: string;
  kicker: string;
  title: string;
  lede: string;
  /** Said above the lists, when they are not simply what a service includes. */
  listTitle?: string;
  /** The book already out on the clickable shelf. */
  initial?: number;
}

/**
 * Services as books on a shelf. Scrolling takes each one out in turn: it swings round to
 * show its cover while its details appear beside it, then goes back as the next one comes.
 * Clicking a book goes straight to it. Without motion this is the ordinary clickable shelf.
 */
export default function ServiceShelf({ items, id, kicker, title, lede, listTitle, initial }: ServiceShelfProps) {
  const motion = useMotion();
  const height = { "--screens": 1 + FIRST + items.length * EACH + 0.15 };

  const root = useZoom<HTMLElement>(motion, (p, el) => {
    if (!motion) return;
    const view = el.firstElementChild as HTMLElement;
    const { top, bottom } = el.getBoundingClientRect();
    fillScreen(el, top < 40 && bottom > view.clientHeight * 0.6);
    if (top > window.innerHeight || bottom < -200) return;
    const stage = el.querySelector<HTMLElement>(".sv__stage")!;
    const books = el.querySelectorAll<HTMLElement>("[data-book]");
    const W = stage.clientWidth, H = stage.clientHeight;
    const narrow = view.clientWidth < 820 || view.clientWidth / view.clientHeight < 1.05;
    // One open cover and all the spines have to fit across; on a phone the shelf slides past instead
    const tall = narrow ? H * 0.94 : Math.min(H * 0.9, W / (0.7 + items.reduce((sum, s) => sum + thick(s), 0)));
    el.style.setProperty("--tall", `${tall}px`);
    el.toggleAttribute("data-small", tall < 340);

    const at = (p - FIRST) / EACH;
    const last = items.length - 1;
    let x = 0, focus = 0, shown = 0;
    const placed = items.map((s, i) => {
      const open = glide((at - i) / SWAP + 0.5) - (i === last ? 0 : glide((at - i - 1) / SWAP + 0.5));
      const h = (tall * s.h) / 100, cover = h * 0.68, spine = tall * thick(s);
      const turn = 90 - (90 - FACING) * open, a = (turn * Math.PI) / 180;
      const wide = cover * Math.cos(a) + spine * Math.sin(a);
      const deep = (cover * Math.sin(a) + spine * Math.cos(a)) / 2;
      const middle = x + wide / 2;
      x += wide + 3 + open * tall * 0.05;
      focus += open * middle;
      shown += open;
      return { open, turn, deep, middle: middle + open * tall * 0.02 };
    });
    const from = W / 2 - (narrow ? focus + (x / 2) * (1 - clamp01(shown)) : x / 2);
    placed.forEach(({ open, turn, deep, middle }, i) => {
      const b = books[i];
      b.style.transform = `translate3d(${(from + middle).toFixed(1)}px, 0, ${(open * tall * 0.1 - deep).toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
      b.toggleAttribute("data-open", open > 0.02);
    });

    const now = at < -0.1 ? -1 : Math.min(last, Math.floor(at + 0.12));
    el.querySelectorAll<HTMLElement>("[data-about]").forEach((n, i) => {
      n.toggleAttribute("data-on", i - 1 === now);
      n.toggleAttribute("inert", i - 1 !== now);
    });
    books.forEach((b, i) => (i === now ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
  });

  if (!motion)
    return (
      <section ref={root} className="section scene" style={height} aria-labelledby={`${id}-title`}>
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <p className="kicker">{kicker}</p>
              <h2 id={`${id}-title`} className="display display--lg">{title}</h2>
            </div>
            <p className="lede">Pull a spine to see what&apos;s inside. {lede}</p>
          </Reveal>
          <Reveal>
            <Shelf items={items} id={id} label={title} initial={initial} />
          </Reveal>
        </div>
      </section>
    );

  const show = (i: number) => {
    const el = root.current!;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + (FIRST + (i + 0.5) * EACH) * el.firstElementChild!.clientHeight });
  };

  return (
    <section ref={root} className="sv scene" style={height} aria-labelledby={`${id}-title`}>
      <div className="sv__view">
        <div className="sv__head">
          <p className="kicker">{kicker}</p>
          <h2 id={`${id}-title`} className="display">{title}</h2>
        </div>

        <div className="sv__stage">
          {items.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              data-book
              className={`sv__book sv__book--${s.tone}`}
              style={{ "--h": s.h / 100, "--w": thick(s) }}
              aria-label={`Show ${s.name}`}
              onClick={() => show(i)}
            >
              <span className="sv__spine" aria-hidden="true">
                <b>{s.spine}</b>
                <i>{String(i + 1).padStart(2, "0")}</i>
              </span>
              <span className="sv__cover" aria-hidden="true">
                <b>{s.spine.replace(" &", "\u00a0&")}</b>
                {s.slug === "isbn" ? (
                  <span className="sv__isbn"><Barcode code13="9789780000004" /></span>
                ) : (
                  <svg viewBox="0 0 100 100" fill="none">{ART[s.slug]}</svg>
                )}
              </span>
            </button>
          ))}
        </div>

        <div className="sv__about">
          <div data-about data-on="">
            <p>{lede}</p>
          </div>
          {items.map((s, i) => (
            <div key={s.slug} data-about inert>
              <p className="shelf__count">
                {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </p>
              <h3 className="display">{s.name}</h3>
              <p>{s.summary}</p>
              {listTitle && <p className="sv__for">{listTitle}</p>}
              <ul className="shelf__list">
                {s.includes.map((x) => <li key={x}>{x}</li>)}
              </ul>
              <Link href={s.href} className="link-arrow">
                {s.linkLabel} <Arrow />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { Courier_Prime, La_Belle_Aurore } from "next/font/google";
import { useRef, type ReactNode } from "react";
import Barcode from "@/components/site/Barcode";
import { BOOKS, GENRES, STEPS } from "@/data/content";
import { PlanSlip, Typescript, Typeset } from "./Manuscript";
import { between, clamp01, fillScreen, glide, useMotion, useZoom, type Shot } from "./useZoom";
import "./press.css";

const typewriter = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-typed" });
const pen = La_Belle_Aurore({ weight: "400", subsets: ["latin"], variable: "--font-pen", preload: false });

/** Where things happen, in screens of scrolling from the top of the scene. */
const ANSWERS_AT = [0.95, 1.1, 1.25];
const MARKS_AT = [2.1, 2.3, 2.5, 2.7];
/** Each step's caption: when it shows, when it goes, and where its numeral jumps to. */
const CAPTIONS = [
  [0.85, 1.72, 1.45],
  [1.98, 3.12, 2.95],
  [3.45, 4.62, 4.5],
  [5.5, 7.0, 6.85],
  [7.55, 99, 8.3],
];
const LENGTH = 8.5;
const END = CAPTIONS.length - 1;

const seg = (p: number, from: number, to: number) => glide((p - from) / (to - from));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The neighbours on the shelf: our own recent titles, the kinds of book we publish, and plain ones. */
const TITLES = [GENRES[0], "", BOOKS[0].title, GENRES[1], "", GENRES[2], "", BOOKS[3].title, "", GENRES[3], GENRES[5]];
const TONES = ["tint", "ink", "muted", "raised", "paper", "ink", "raised", "tint", "muted", "raised", "ink", "paper", "muted"];
const neighbours = (side: number) =>
  Array.from({ length: 34 }, (_, i) => {
    const n = i + side * 5;
    return { title: TITLES[n % TITLES.length], tone: TONES[n % TONES.length], h: 70 + ((n * 41) % 24), w: 7 + ((n * 23) % 6) };
  });
const LEFT = neighbours(0);
const RIGHT = neighbours(1);

const Spines = ({ side, books }: { side: "left" | "right"; books: typeof LEFT }) => (
  <div className={`press__spines press__spines--${side}`} data-side={side}>
    {books.map((b, i) => (
      <span key={i} className={`press__spine press__spine--${b.tone}`} style={{ "--h": `${b.h}%`, "--w": b.w }}>
        {b.title}
      </span>
    ))}
  </div>
);

/** Rain and a lit bus. */
const CoverArt = () => (
  <svg className="bk__art" viewBox="0 0 100 141.4" fill="none">
    <path d="M12-6L-8 40M30-6L-8 82M48-6L-8 124M66-6L10 118M84-6L28 118M102-6L46 118M110 18L64 118M110 60L82 118" stroke="oklch(62% 0.17 47)" strokeWidth="0.45" />
    <path d="M0 90H100V122H0Z" fill="var(--cloth)" />
    {[5, 24, 43, 62, 81].map((x) => <rect key={x} x={x} y="96" width="15" height="13" rx="1.6" fill={x === 62 ? "var(--brand-bright)" : "var(--brand-tint)"} />)}
    <path d="M0 116H100" stroke="var(--brand-muted)" strokeWidth="0.7" />
  </svg>
);

/**
 * The homepage's opening scene. A typed page lies beside the headline; scrolling flies into it,
 * the editor marks it up, it is typeset, bound, given its ISBN and put on a shelf.
 * Without motion or JavaScript the marked page and the five steps are simply on the page.
 */
export default function PressStory({ children }: { children: ReactNode }) {
  const motion = useMotion();
  const book = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);

  const root = useZoom<HTMLElement>(motion, (p, el) => {
    if (!motion) return;
    const all = <T extends HTMLElement>(q: string) => el.querySelectorAll<T>(q);
    const one = (q: string) => el.querySelector<HTMLElement>(q)!;
    const view = el.firstElementChild as HTMLElement;
    const W = view.clientWidth, H = view.clientHeight;
    const pw = book.current!.offsetWidth;
    const narrow = W < 820 || W / H < 1.05;
    const panel = narrow ? one(".press__panel").offsetHeight : 0;
    const box = slot.current!.getBoundingClientRect(), frame = view.getBoundingClientRect();

    // The camera: from the page beside the headline, into it, down it, out again, and across to the shelf
    const at = (width: number, x: number, y: number): Shot => ({ s: width / pw, x, y });
    const centred = (width: number, cx: number, cy: number) => at(width, cx - width / 2, cy - (width * Math.SQRT2) / 2);
    const hero = at(box.width, box.left - frame.left, box.top - frame.top);
    const close = narrow ? W * 1.5 : W * 1.12;
    const left = narrow ? W * 0.05 - close * 0.28 : 0;
    const plan = at(close, left, 0);
    const lines = one("[data-stop]");
    const middle = ((lines.offsetTop + lines.offsetHeight / 2) / pw) * close;
    const edit = at(close, left, Math.min(0, (H - panel) * 0.5 - middle));
    const cx = narrow ? W / 2 : W * 0.68, cy = (H - panel) / 2;
    const fit = Math.min(narrow ? W * 0.8 : W * 0.5, ((H - panel) * 0.92) / Math.SQRT2);
    const whole = centred(fit, cx, cy);
    const bound = centred(fit * (narrow ? 0.94 : 0.86), cx, cy);
    const board = narrow ? H - panel - 14 : H * 0.92;
    const last = one("[data-step]:last-child"), said = one(".press__panel").offsetTop + last.offsetTop + last.offsetHeight;
    const tall = narrow ? board * 0.72 : Math.min(H * 0.5, W * 0.42, board - said - 28);
    const shelved = centred(tall / Math.SQRT2, W / 2, board - tall / 2);

    let now = between(hero, plan, seg(p, 0, 0.95));
    if (p > 1.6) now = between(plan, edit, seg(p, 1.65, 2.05));
    if (p > 3) now = between(edit, whole, seg(p, 3.05, 3.65));
    if (p > 4.6) now = between(whole, bound, seg(p, 4.65, 5.2));
    const home = seg(p, 7.05, 7.85);
    if (home > 0) now = between(bound, shelved, home);

    // The turn: face on, a look at the cover, round to the back for the ISBN, then spine out
    const turn = mix(mix(mix(0, 24, seg(p, 5.2, 5.75)), 160, seg(p, 5.95, 6.6)), 90, home);
    const depth = ((pw * 0.86) / 2) * now.s * home; // keeps the spine level with its neighbours
    book.current!.style.transform = `translate3d(${now.x.toFixed(2)}px, ${now.y.toFixed(2)}px, ${(-depth).toFixed(2)}px) scale3d(${now.s.toFixed(5)}, ${now.s.toFixed(5)}, ${now.s.toFixed(5)})`;
    const set = (name: string, value: number | string) => el.style.setProperty(name, String(value));
    set("--turn", `${turn.toFixed(2)}deg`);
    set("--lean", `${(2.5 * (1 - seg(p, 0, 0.8))).toFixed(2)}deg`);
    set("--sweep", `${(seg(p, 3.6, 4.4) * 100).toFixed(2)}%`);
    set("--case", `${((1 - seg(p, 4.65, 5.05)) * -260).toFixed(1)}%`);
    set("--hinge", `${(-180 * (1 - seg(p, 5.05, 5.65))).toFixed(1)}deg`);
    set("--dark", clamp01((p - 4.65) / 0.4).toFixed(3));
    set("--board", `${board}px`);
    set("--tall", `${tall}px`);

    const shut = seg(p, 7.2, 8);
    const gap = tall / Math.SQRT2 * 0.14 / 2 + 2;
    all("[data-side]").forEach((s) => {
      const sign = s.dataset.side === "left" ? -1 : 1;
      s.style.transform = `translateX(${(sign * (gap + (1 - shut) * W * 0.62)).toFixed(1)}px)`;
    });

    // Ink that draws itself once its moment comes
    all("[data-answer]").forEach((n, i) => n.toggleAttribute("data-on", p > ANSWERS_AT[i]));
    all("[data-mark]").forEach((n, i) => n.toggleAttribute("data-on", p > MARKS_AT[i]));
    all("[data-step]").forEach((n, i) => n.toggleAttribute("data-on", p > CAPTIONS[i][0] && p < CAPTIONS[i][1]));
    const step = CAPTIONS.findLastIndex(([from]) => p > from);
    all("[data-jump]").forEach((n, i) => (i === step ? n.setAttribute("aria-current", "step") : n.removeAttribute("aria-current")));
    el.toggleAttribute("data-isbn", p > 6.45);
    el.toggleAttribute("data-setting", p > 3.3);
    el.toggleAttribute("data-bound", p > 4.62);
    el.toggleAttribute("data-night", p > 4.9);
    el.toggleAttribute("data-hush", p > 4.62 && p < 5.5);
    el.toggleAttribute("data-shelf", p > 7.1);
    el.toggleAttribute("data-close", p > 0.7 && p < 3.2);
    el.toggleAttribute("data-inside", p > 0.7);
    el.dataset.ready = "";

    front.current!.style.opacity = String(1 - clamp01(p / 0.32));
    front.current!.toggleAttribute("inert", p > 0.4);
    fillScreen(el, p > 0.45 && el.getBoundingClientRect().bottom > H * 0.6);
  });

  const jump = (i: number) => {
    const el = root.current!;
    const screen = el.firstElementChild!.clientHeight;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + CAPTIONS[i][2] * screen });
  };

  return (
    <section
      ref={root}
      className={`press scene ${typewriter.variable} ${pen.variable}`}
      data-live={motion ? "" : undefined}
      style={{ "--screens": 1 + LENGTH }}
      aria-label="From manuscript to bookshelf"
    >
      <div className="press__view">
        <div className="press__dark cloth" aria-hidden="true" />
        <div className="wrap press__front">
          <div ref={front}>{children}</div>
          <div ref={slot} className="press__slot">
            <div className="press__stage" aria-hidden="true">
              <div ref={book} className="bk">
                <div className="bk__turn">
                  <div className="bk__block" />
                  <div className="bk__edge" />
                  <div className="bk__sheet bk__sheet--3" />
                  <div className="bk__sheet bk__sheet--2" />
                  <div className="bk__page">
                    <Typescript />
                    <PlanSlip />
                    <Typeset />
                    <div className="bk__rule"><i /></div>
                  </div>
                  <div className="bk__back">
                    <p>Ada boards the 6.15 with a letter she has not opened. By the last stop she will have read it.</p>
                    <span>Parakletus<br />Publishing</span>
                    <div className="bk__isbn"><Barcode code13="9789780000004" /></div>
                  </div>
                  <div className="bk__spine"><b>The Morning Bus</b><span>Your Name</span></div>
                  <div className="bk__cover">
                    <div className="bk__face">
                      <CoverArt />
                      <p className="bk__title">The Morning Bus</p>
                      <p className="bk__name">Your Name</p>
                    </div>
                    <div className="bk__inside" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="press__shelf" aria-hidden="true">
          <Spines side="left" books={LEFT} />
          <Spines side="right" books={RIGHT} />
        </div>

        <div className="press__panel">
          <div className="press__rail" role="group" aria-label="Go to a step">
            {STEPS.map((step, i) => (
              <button key={step.ch} type="button" data-jump onClick={() => jump(i)} aria-label={`Step ${i + 1} of ${END + 1}: ${step.title}`}>
                {step.ch}
              </button>
            ))}
          </div>
          <h2 className="press__heading display display--lg">Contents</h2>
          <ol className="press__steps">
            {STEPS.map((step) => (
              <li key={step.ch} data-step>
                <span className="press__ch" aria-hidden="true">{step.ch}.</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

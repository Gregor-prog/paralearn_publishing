"use client";

import Form from "next/form";
import { useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { CONTACT_EMAIL } from "@/lib/site";
import { fillScreen, glide, useMotion, useZoom } from "./useZoom";
import "./press.css";

const TRAVEL = 1.15; // screens of scrolling from the whole wall to one cover

/** Cover paper, title ink, picture ink. */
const INKS = [
  ["var(--brand-tint)", "var(--cloth)", "var(--brand)"],
  ["var(--ink)", "var(--brand-tint)", "var(--brand-bright)"],
  ["oklch(66% 0.07 55)", "var(--cloth)", "var(--brand-tint)"],
  ["oklch(93% 0.02 70)", "var(--brand)", "var(--ink)"],
  ["oklch(37% 0.085 40)", "var(--brand-tint)", "var(--brand-muted)"],
];

/** The kinds of book we publish, each with a one-idea cover. */
const COVERS = [
  { words: ["Fiction"], art: <><circle cx="50" cy="112" r="38" fill="var(--b)" /><path d="M0 112H100V142H0Z" fill="var(--c)" /><path d="M14 120H86M24 127H76M36 134H64" stroke="var(--b)" strokeWidth="2.4" strokeLinecap="round" /></> },
  { words: ["Academic", "texts"], art: <path d="M9 132V84M23 132V72M37 132V96M51 132V60M65 132V78M79 132V66M91 132V90" stroke="var(--b)" strokeWidth="7" /> },
  { words: ["First", "books"], art: <path d="M50 74C38 62 20 62 9 68V126C20 120 38 120 50 132C62 120 80 120 91 126V68C80 62 62 62 50 74ZM50 74V132" stroke="var(--b)" strokeWidth="2.6" strokeLinejoin="round" /> },
  { words: ["Non-", "fiction"], art: <path d="M9 132L91 58M9 112L69 58M9 92L47 58M29 132L91 76M49 132L91 94M69 132L91 112" stroke="var(--b)" strokeWidth="2.6" /> },
  { words: ["Research", "papers"], art: <>{[0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3, 4, 5].map((c) => <circle key={`${r}${c}`} cx={13 + c * 14.8} cy={70 + r * 14.8} r={1.4 + ((r * 7 + c * 5) % 5)} fill="var(--b)" />))}</> },
];
const WALL = [-1, 0, 1].flatMap((y) => [-2, -1, 0, 1, 2].map((x) => ({ x, y }))).filter(({ x, y }) => x || y);

/** One cover on a wall of them is still blank. Scrolling flies into it, and it takes your title. */
export default function TitleWall() {
  const motion = useMotion();
  const [title, setTitle] = useState("");

  const root = useZoom<HTMLElement>(motion, (p, el) => {
    if (!motion) return;
    const far = el.clientWidth < 820 ? 0.36 : 0.25;
    const t = glide(p / TRAVEL);
    el.style.setProperty("--z", (far * (1 / far) ** t).toFixed(4));
    const { bottom } = el.getBoundingClientRect();
    fillScreen(el, t > 0.9 && bottom > 120);
  });

  /** Tabbing or tapping into the cover while it is still small goes all the way in. */
  const goIn = () => {
    const el = root.current!;
    const { top } = el.getBoundingClientRect();
    const full = el.firstElementChild!.clientHeight * (TRAVEL + 0.05);
    if (motion && top > -full * 0.95) window.scrollTo({ top: window.scrollY + top + full });
  };

  return (
    <section ref={root} className="wall cloth scene" data-live={motion ? "" : undefined} style={{ "--screens": 2.4 }} aria-labelledby="wall-title">
      <div className="wall__view">
        <div className="wall__world">
          {WALL.map(({ x, y }, i) => {
            const [c, a, b] = INKS[(i * 2 + (y + 1)) % INKS.length];
            const cover = COVERS[(i * 3) % COVERS.length];
            return (
              <div key={i} className="wall__cover" aria-hidden="true" style={{ "--x": x, "--y": y, "--a": a, "--b": b, "--c": c, background: c }}>
                <svg viewBox="0 0 100 141.42" fill="none">
                  {cover.words.map((word, line) => <text key={word} x="8" y={24 + line * 17} fill="var(--a)">{word}</text>)}
                  {cover.art}
                </svg>
              </div>
            );
          })}
          <div className="wall__blank" onFocus={goIn}>
            <Form action="/contact" className="wall__form">
              <label htmlFor="wall-input">
                <h2 id="wall-title">What is your book called?</h2>
              </label>
              <input
                id="wall-input"
                name="title"
                type="text"
                maxLength={120}
                autoComplete="off"
                placeholder="Your title"
                value={title}
                style={{ "--len": Math.max(14, title.length) }}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div className="wall__foot">
                <p>A working title is fine. Send it with a few lines about the book and an editor replies within 24 hours.</p>
                <div className="wall__actions">
                  <a href={`mailto:${CONTACT_EMAIL}`}>Email the editors</a>
                  <button type="submit" className="btn btn--paper">
                    Start this book <Arrow />
                  </button>
                </div>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </section>
  );
}

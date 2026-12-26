"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Slow at both ends, for camera moves tied to the scrollbar. */
export const glide = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };

/** Also still when a full-screen scene would not fit: small phones, and phones held sideways. Keep in step with .scene in press.css. */
const STILL = "(prefers-reduced-motion: reduce), (max-height: 550px)";
const watchMotion = (changed: () => void) => {
  const query = window.matchMedia(STILL);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
/** False on the server, when the visitor has asked for less motion, and on very short screens. */
export const useMotion = () => useSyncExternalStore(watchMotion, () => !window.matchMedia(STILL).matches, () => false);

/** Scenes that fill the screen right now. The site header steps aside while there is one. */
const full = new Set<Element>();
export function fillScreen(scene: Element, on: boolean) {
  if (on) full.add(scene);
  else full.delete(scene);
  document.querySelector(".nav")?.toggleAttribute("data-away", full.size > 0);
}

/**
 * Drives a sticky scene: calls `draw` with how many screens the visitor has
 * scrolled into it. The value trails the wheel slightly so moves stay smooth.
 * Without motion it is called with 0, on load and on resize.
 */
export function useZoom<T extends HTMLElement>(motion: boolean, draw: (p: number, root: T) => void) {
  const ref = useRef<T>(null);
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; });

  useEffect(() => {
    const root = ref.current!;
    if (!motion) {
      const once = () => latest.current(0, root);
      once();
      window.addEventListener("resize", once);
      return () => window.removeEventListener("resize", once);
    }
    let raf = 0, shown = NaN, last = 0;
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    function frame(now: number) {
      raf = 0;
      if (!root.isConnected) return; // the visitor is already on another page
      const screen = (root.firstElementChild as HTMLElement).clientHeight || 1;
      const max = Math.max(0, root.clientHeight / screen - 1);
      const goal = Math.min(max, Math.max(0, -root.getBoundingClientRect().top / screen));
      const dt = Math.min(64, now - (last || now));
      last = now;
      const gap = goal - shown;
      const settled = !(Math.abs(gap) > 0.0008) || Math.abs(gap) > 2;
      shown = settled ? goal : shown + gap * (1 - Math.exp(-dt / 80));
      latest.current(shown, root);
      if (settled) last = 0; else wake();
    }
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      fillScreen(root, false); // the header outlives the page
    };
  }, [motion]);
  return ref;
}

// The camera
export interface Shot { s: number; x: number; y: number }

/** A straight fly-in from one shot to another at a steady rate of zoom; a plain slide when the size stays put. */
export function between(a: Shot, b: Shot, t: number): Shot {
  const s = a.s * (b.s / a.s) ** t;
  const u = Math.abs(b.s / a.s - 1) < 0.001 ? t : (s - a.s) / (b.s - a.s);
  return { s, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}

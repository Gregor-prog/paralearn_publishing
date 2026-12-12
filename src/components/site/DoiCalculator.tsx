"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { formatNaira } from "@/lib/format";

const MAX = 1000;

/** ₦5,000 per DOI. Indicative only: the quotation is authoritative. */
export default function DoiCalculator({ unitKobo }: { unitKobo: number }) {
  const id = useId();
  const [raw, setRaw] = useState("12");
  const n = Math.floor(Number(raw));
  const valid = Number.isFinite(n) && n >= 1 && n <= MAX;
  const count = valid ? n : 0;

  const set = (v: number) => setRaw(String(Math.min(MAX, Math.max(1, v))));

  return (
    <div className="calc cloth" aria-labelledby={`${id}-title`}>
      <div>
        <p className="kicker" id={`${id}-title`}>Estimate</p>
        <div className="field">
          <label htmlFor={`${id}-n`}>How many DOIs?</label>
          <div className="calc__count">
            <button type="button" aria-label="One fewer" onClick={() => set((valid ? n : 1) - 1)}>
              −
            </button>
            <input
              id={`${id}-n`}
              className="input"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              aria-invalid={!valid}
              aria-describedby={`${id}-help`}
            />
            <button type="button" aria-label="One more" onClick={() => set((valid ? n : 0) + 1)}>
              +
            </button>
          </div>
          <input
            type="range"
            min={1}
            max={200}
            value={Math.min(200, Math.max(1, count || 1))}
            onChange={(e) => setRaw(e.target.value)}
            aria-label="Number of DOIs (slider)"
          />
          <p id={`${id}-help`} className="field-help" style={{ color: valid ? "var(--cloth-soft)" : "oklch(80% 0.12 25)" }}>
            {valid ? "Type any number up to 1,000. For larger batches, ask for a quotation." : `Enter a whole number from 1 to ${MAX.toLocaleString("en-GB")}.`}
          </p>
        </div>
      </div>

      <div aria-live="polite">
        <p className="calc__total money">{formatNaira(count * unitKobo)}</p>
        <p className="calc__sum">
          {count.toLocaleString("en-GB")} × {formatNaira(unitKobo)} per DOI
        </p>
        <p className="calc__sum" style={{ marginTop: 14 }}>
          Excludes onboarding fees, taxes or discounts. Your quotation confirms the final amount.
        </p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <Link href="/request?service=doi-registration" className="btn btn--paper">
          Request DOI registration <Arrow />
        </Link>
        <Link href="/portal/journals/new" className="btn btn--line-light">
          Register a journal
        </Link>
      </div>
    </div>
  );
}

"use client";

import { useId, useState, type FormEvent } from "react";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { Quotation } from "@/lib/api/types";
import { formatNaira, koboToNairaInput, lagosDateToIso, nairaToKobo, todayInLagos } from "@/lib/format";
import { splitByPlan } from "@/lib/status";

type Line = { description: string; naira: string };
type Part = { label: string; percent: string };

const PRESETS: { label: string; plan: Part[] }[] = [
  { label: "50 / 30 / 20", plan: [{ label: "Deposit", percent: "50" }, { label: "Mid-project", percent: "30" }, { label: "On completion", percent: "20" }] },
  { label: "50 / 50", plan: [{ label: "Deposit", percent: "50" }, { label: "On delivery", percent: "50" }] },
  { label: "Full upfront", plan: [{ label: "Full payment", percent: "100" }] },
];

function Remove({ onClick, label, disabled }: { onClick: () => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" className="icon-btn" onClick={onClick} aria-label={label} disabled={disabled}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/** Create or revise a quotation. Amounts are typed in naira and sent as integer kobo. */
export default function QuotationEditor({ requestId, version, previous, onSent }: { requestId: string; version: number; previous: Quotation | undefined; onSent: () => void }) {
  const id = useId();
  // The request as it was when this form was filled in from it.
  const [openedAt] = useState(version);
  const [lines, setLines] = useState<Line[]>(
    previous ? previous.items.map((i) => ({ description: i.description, naira: koboToNairaInput(i.amountKobo) })) : [{ description: "", naira: "" }],
  );
  const [plan, setPlan] = useState<Part[]>(previous ? previous.paymentPlan.map((p) => ({ label: p.label, percent: String(p.percent) })) : PRESETS[0].plan);
  const [validUntil, setValidUntil] = useState(todayInLagos(14));
  const [notes, setNotes] = useState(previous?.notes ?? "");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const kobo = lines.map((l) => nairaToKobo(l.naira));
  const total = kobo.reduce<number>((s, k) => s + (k ?? 0), 0);
  const percents = plan.map((p) => (/^\d+$/.test(p.percent.trim()) ? Number(p.percent) : NaN));
  const planSum = percents.reduce((s, p) => s + (Number.isFinite(p) ? p : 0), 0);
  const split = splitByPlan(total, plan.map((p, i) => ({ label: p.label, percent: Number.isFinite(percents[i]) ? percents[i] : 0 })));

  const lineErr = (i: number) => {
    if (!touched) return { d: null, a: null };
    return {
      d: lines[i].description.trim() ? null : "Describe the item.",
      a: kobo[i] !== null && kobo[i]! > 0 ? null : "Enter an amount in naira, e.g. 45000 or 45,000.50.",
    };
  };
  const partErr = (i: number) => {
    if (!touched) return { l: null, p: null };
    return {
      l: plan[i].label.trim() ? null : "Name this instalment.",
      p: Number.isFinite(percents[i]) && percents[i] > 0 ? null : "Whole number above 0.",
    };
  };

  const valid =
    lines.length > 0 &&
    lines.every((l, i) => l.description.trim() && kobo[i] !== null && kobo[i]! > 0) &&
    plan.length > 0 &&
    plan.every((p, i) => p.label.trim() && Number.isFinite(percents[i]) && percents[i] > 0) &&
    planSum === 100 &&
    !!validUntil &&
    validUntil > todayInLagos();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!valid) {
      setError(planSum !== 100 ? `The payment plan adds up to ${planSum}%. It must be exactly 100%.` : "Fix the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      await api.requests.createQuotation(requestId, {
        items: lines.map((l, i) => ({ description: l.description.trim(), amountKobo: kobo[i]! })),
        paymentPlan: plan.map((p, i) => ({ label: p.label.trim(), percent: percents[i] })),
        validUntil: lagosDateToIso(validUntil),
        notes: notes.trim() || undefined,
        version: openedAt,
      });
      onSent();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 28 }}>
      {previous && (
        <p className="form-note form-note--info" style={{ display: "block" }}>
          Starting from version {previous.version}. Sending creates version {previous.version + 1}
          {previous.status === "sent" ? " and replaces the open one." : "."}
        </p>
      )}

      <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <legend style={{ fontWeight: 700, marginBottom: 12 }}>Line items (₦)</legend>
        <div className="edit-rows">
          {lines.map((l, i) => {
            const er = lineErr(i);
            return (
              <div className="edit-row" key={i}>
                <div className="field">
                  <label htmlFor={`${id}-d${i}`}>Description</label>
                  <input id={`${id}-d${i}`} className="input" value={l.description} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} aria-invalid={er.d ? true : undefined} />
                  {er.d && <span className="field-error">{er.d}</span>}
                </div>
                <div className="field">
                  <label htmlFor={`${id}-a${i}`}>Amount (₦)</label>
                  <input id={`${id}-a${i}`} className="input money" inputMode="decimal" placeholder="0" value={l.naira} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, naira: e.target.value } : x)))} aria-invalid={er.a ? true : undefined} />
                  {er.a && <span className="field-error">{er.a}</span>}
                </div>
                <Remove label={`Remove line ${i + 1}`} disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} />
              </div>
            );
          })}
        </div>
        <button type="button" className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setLines((ls) => [...ls, { description: "", naira: "" }])}>
          Add line
        </button>
        <div className="sum-line" style={{ marginTop: 16 }}>
          <span>Total</span>
          <span className="money">{formatNaira(total)}</span>
        </div>
      </fieldset>

      <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <legend style={{ fontWeight: 700, marginBottom: 12 }}>Payment plan</legend>
        <div className="filters" style={{ marginBottom: 16 }} role="group" aria-label="Plan presets">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" aria-pressed={JSON.stringify(p.plan) === JSON.stringify(plan)} onClick={() => setPlan(p.plan)}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="edit-rows">
          {plan.map((p, i) => {
            const er = partErr(i);
            return (
              <div className="edit-row" key={i}>
                <div className="field">
                  <label htmlFor={`${id}-pl${i}`}>Instalment</label>
                  <input id={`${id}-pl${i}`} className="input" value={p.label} onChange={(e) => setPlan((ps) => ps.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} aria-invalid={er.l ? true : undefined} />
                  {er.l && <span className="field-error">{er.l}</span>}
                </div>
                <div className="field">
                  <label htmlFor={`${id}-pp${i}`}>
                    Percent <span>· {formatNaira(split[i]?.amountKobo ?? 0)}</span>
                  </label>
                  <input id={`${id}-pp${i}`} className="input money" inputMode="numeric" value={p.percent} onChange={(e) => setPlan((ps) => ps.map((x, j) => (j === i ? { ...x, percent: e.target.value } : x)))} aria-invalid={er.p ? true : undefined} />
                  {er.p && <span className="field-error">{er.p}</span>}
                </div>
                <Remove label={`Remove instalment ${i + 1}`} disabled={plan.length === 1} onClick={() => setPlan((ps) => ps.filter((_, j) => j !== i))} />
              </div>
            );
          })}
        </div>
        <button type="button" className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setPlan((ps) => [...ps, { label: "", percent: "" }])}>
          Add instalment
        </button>
        <div className="sum-line" data-ok={planSum === 100} style={{ marginTop: 16 }} aria-live="polite">
          <span>Plan total</span>
          <span>{planSum}% {planSum === 100 ? "" : "(must be 100%)"}</span>
        </div>
      </fieldset>

      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${id}-valid`}>Valid until</label>
          <input id={`${id}-valid`} className="input" type="date" min={todayInLagos(1)} value={validUntil} onChange={(e) => setValidUntil(e.target.value)} aria-invalid={touched && !(validUntil > todayInLagos()) ? true : undefined} />
          {touched && !(validUntil > todayInLagos()) && <span className="field-error">Choose a date after today.</span>}
        </div>
        <div className="field full">
          <label htmlFor={`${id}-notes`}>
            Notes for the client <span>(optional)</span>
          </label>
          <textarea id={`${id}-notes`} className="input" style={{ minHeight: 100 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Assumptions, exclusions, what would change the price." />
        </div>
      </div>

      {error && (
        <p className="form-note form-note--error" role="alert">
          {error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Sending…" : `Send quotation · ${formatNaira(total)}`}
        </button>
      </div>
    </form>
  );
}

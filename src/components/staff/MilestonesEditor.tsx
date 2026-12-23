"use client";

import { useId, useState, type FormEvent } from "react";
import { ProgressBar } from "@/components/ui/bits";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { Milestone, RequestDetail } from "@/lib/api/types";
import { isoToLagosDate, lagosDateToIso } from "@/lib/format";
import { milestoneProgress } from "@/lib/status";

type Row = { title: string; weight: string; due: string };

const TEMPLATE: Row[] = [
  { title: "Kick-off and plan", weight: "10", due: "" },
  { title: "Main work", weight: "60", due: "" },
  { title: "Quality review and revisions", weight: "20", due: "" },
  { title: "Final delivery", weight: "10", due: "" },
];

const STATUS_LABEL: Record<Milestone["status"], string> = { pending: "Not started", in_progress: "In progress", done: "Done" };

export default function MilestonesEditor({ detail, onChanged }: { detail: RequestDetail; onChanged: (r: RequestDetail) => void }) {
  const id = useId();
  const [rows, setRows] = useState<Row[]>(detail.milestones.map((m) => ({ title: m.title, weight: String(m.weight), due: isoToLagosDate(m.dueDate) })));
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const weights = rows.map((r) => (/^\d+$/.test(r.weight.trim()) ? Number(r.weight) : NaN));
  const sum = weights.reduce((s, w) => s + (Number.isFinite(w) ? w : 0), 0);
  const p = milestoneProgress(detail.milestones);
  const set = (i: number, patch: Partial<Row>) => {
    setSaved(false);
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!rows.length) return setError("Add at least one milestone.");
    if (rows.some((r, i) => !r.title.trim() || !(weights[i] > 0))) return setError("Every milestone needs a title and a whole-number weight above 0.");
    if (sum !== 100) return setError(`Weights add up to ${sum}. They must total exactly 100.`);
    setBusy("save");
    try {
      await api.requests.setMilestones(
        detail.id,
        rows.map((row, i) => ({ title: row.title.trim(), weight: weights[i], dueDate: row.due ? lagosDateToIso(row.due) : undefined })),
        detail.version,
      );
      // The endpoint returns only the new milestones; reload the request so progress and status stay in sync.
      onChanged(await api.requests.get(detail.id));
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const setStatus = async (m: Milestone, status: Milestone["status"]) => {
    setBusy(m.id);
    setError(null);
    try {
      await api.milestones.setStatus(m.id, status);
      onChanged({ ...detail, milestones: detail.milestones.map((x) => (x.id === m.id ? { ...x, status } : x)) });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div style={{ display: "grid", gap: 28 }}>
      {detail.milestones.length > 0 && (
        <div style={{ display: "grid", gap: 14 }}>
          <ProgressBar percent={p.percent} detail={`${p.done} of ${p.total} done`} label="Client-visible progress" />
          <ul className="files">
            {detail.milestones.map((m) => (
              <li key={m.id}>
                <span>
                  <span className="files__name">{m.title}</span>
                  <br />
                  <span className="files__meta">Weight {m.weight}</span>
                </span>
                <label className="sr-only" htmlFor={`${id}-st-${m.id}`}>
                  Status of {m.title}
                </label>
                <select id={`${id}-st-${m.id}`} className="input" style={{ minHeight: 44, width: "auto", padding: "8px 40px 8px 12px" }} value={m.status} disabled={busy !== null} onChange={(e) => setStatus(m, e.target.value as Milestone["status"])}>
                  {(Object.keys(STATUS_LABEL) as Milestone["status"][]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
          <p className="faint" style={{ margin: 0, fontSize: "0.8125rem" }}>
            Progress is the sum of the weights of milestones marked done. Nothing else moves the bar.
          </p>
        </div>
      )}

      <form onSubmit={save} noValidate>
        <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <legend style={{ fontWeight: 700, marginBottom: 12 }}>{detail.milestones.length ? "Edit the plan" : "Set the plan"}</legend>
          {rows.length === 0 && (
            <p className="muted" style={{ marginTop: 0 }}>
              No milestones yet.{" "}
              <button type="button" className="text-link" style={{ border: 0, background: "none", padding: 0, font: "inherit", cursor: "pointer" }} onClick={() => setRows(TEMPLATE)}>
                Start from a template
              </button>
            </p>
          )}
          <div className="edit-rows">
            {rows.map((r, i) => (
              <div className="edit-row edit-row--3" key={i}>
                <div className="field">
                  <label htmlFor={`${id}-t${i}`}>Milestone</label>
                  <input id={`${id}-t${i}`} className="input" value={r.title} onChange={(e) => set(i, { title: e.target.value })} aria-invalid={touched && !r.title.trim() ? true : undefined} />
                </div>
                <div className="field">
                  <label htmlFor={`${id}-w${i}`}>Weight</label>
                  <input id={`${id}-w${i}`} className="input money" inputMode="numeric" value={r.weight} onChange={(e) => set(i, { weight: e.target.value })} aria-invalid={touched && !(weights[i] > 0) ? true : undefined} />
                </div>
                <div className="field">
                  <label htmlFor={`${id}-due${i}`}>
                    Due <span>(optional)</span>
                  </label>
                  <input id={`${id}-due${i}`} className="input" type="date" value={r.due} onChange={(e) => set(i, { due: e.target.value })} />
                </div>
                <button type="button" className="icon-btn" aria-label={`Remove milestone ${i + 1}`} onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setRows((rs) => [...rs, { title: "", weight: "", due: "" }])}>
            Add milestone
          </button>
          <div className="sum-line" data-ok={sum === 100} style={{ marginTop: 16 }} aria-live="polite">
            <span>Weights</span>
            <span>
              {sum} / 100 {sum === 100 ? "" : "(must total 100)"}
            </span>
          </div>
        </fieldset>
        {error && (
          <p className="form-note form-note--error" role="alert" style={{ marginTop: 12 }}>
            {error}
          </p>
        )}
        {saved && (
          <p className="form-note form-note--ok" role="status" style={{ marginTop: 12 }}>
            Milestones saved.
          </p>
        )}
        <div style={{ marginTop: 16 }}>
          <button type="submit" className="btn btn--ink" disabled={busy !== null || rows.length === 0}>
            {busy === "save" ? "Saving…" : "Save milestones"}
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import type { FormField } from "@/lib/api/types";

export type Answers = Record<string, unknown>;

/** Validates one field from a service's formSchema. Returns a message or null. */
export function validateField(field: FormField, value: unknown): string | null {
  const empty =
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "") ||
    (Array.isArray(value) && value.length === 0);

  if (field.type === "file") return null; // files are handled in the documents step
  if (field.type === "checkbox") return field.required && value !== true ? "Please confirm this to continue." : null;
  if (empty) return field.required ? (field.type === "select" || field.type === "multiselect" ? "Choose an option." : "This is required.") : null;

  if (field.type === "number") {
    const n = Number(value);
    if (!Number.isFinite(n)) return "Enter a number.";
    if (field.min !== undefined && n < field.min) return `Must be at least ${field.min.toLocaleString("en-GB")}.`;
    if (field.max !== undefined && n > field.max) return `Must be ${field.max.toLocaleString("en-GB")} or less.`;
  }
  if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) return "Enter a valid email address.";
  if (field.type === "tel" && !/^\+?[\d\s()-]{7,20}$/.test(String(value))) return "Enter a valid phone number.";
  if ((field.type === "text" || field.type === "textarea") && field.max !== undefined && String(value).length > field.max) {
    return `Keep this under ${field.max} characters.`;
  }
  return null;
}

/** Human-readable value for the review step and the portal. */
export function displayAnswer(field: FormField | undefined, value: unknown): string {
  if (value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length)) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const label = (v: unknown) => field?.options?.find((o) => o.value === v)?.label ?? String(v);
  if (Array.isArray(value)) return value.map(label).join(", ");
  if (field?.type === "number" && Number.isFinite(Number(value))) return Number(value).toLocaleString("en-GB");
  return label(value);
}

export default function DynamicField({
  field,
  value,
  error,
  onChange,
}: {
  field: FormField;
  value: unknown;
  error: string | null;
  onChange: (value: unknown) => void;
}) {
  const id = `f-${field.name}`;
  const help = field.help ? `${id}-help` : undefined;
  const err = error ? `${id}-err` : undefined;
  const describedBy = [help, err].filter(Boolean).join(" ") || undefined;
  const optional = !field.required && field.type !== "checkbox";

  const helpEl = field.help && (
    <p id={help} className="field-help">
      {field.help}
    </p>
  );
  const errEl = error && (
    <span id={err} className="field-error">
      {error}
    </span>
  );

  if (field.type === "file") {
    return (
      <div className="field">
        <span style={{ fontSize: "0.875rem", fontWeight: 700 }}>{field.label}</span>
        <p className="field-help">You can attach this in the Documents step.</p>
      </div>
    );
  }

  if (field.type === "checkbox") {
    return (
      <div>
        <label className="check">
          <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} aria-invalid={error ? true : undefined} aria-describedby={describedBy} />
          <span>
            {field.label}
            {field.help && <small id={help}>{field.help}</small>}
          </span>
        </label>
        {errEl}
      </div>
    );
  }

  if (field.type === "multiselect") {
    const picked = Array.isArray(value) ? (value as string[]) : [];
    return (
      <div>
        <fieldset className="chips" aria-describedby={describedBy} aria-invalid={error ? true : undefined}>
          <legend>
            {field.label} {optional && <span className="faint" style={{ fontWeight: 500 }}>(optional)</span>}
            {!optional && <span className="faint" style={{ fontWeight: 500 }}> (pick any)</span>}
          </legend>
          {(field.options ?? []).map((o) => (
            <label className="chip" key={o.value}>
              <input
                type="checkbox"
                checked={picked.includes(o.value)}
                onChange={() => onChange(picked.includes(o.value) ? picked.filter((x) => x !== o.value) : [...picked, o.value])}
              />
              <span>{o.label}</span>
            </label>
          ))}
        </fieldset>
        <div style={{ marginTop: 8 }}>
          {helpEl}
          {errEl}
        </div>
      </div>
    );
  }

  return (
    <div className="field">
      <label htmlFor={id}>
        {field.label} {optional && <span>(optional)</span>}
      </label>
      {field.type === "textarea" ? (
        <textarea id={id} className="input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={describedBy} />
      ) : field.type === "select" ? (
        <select id={id} className="input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={describedBy}>
          <option value="">Choose…</option>
          {(field.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          className="input"
          type={field.type}
          inputMode={field.type === "number" ? "numeric" : field.type === "tel" ? "tel" : field.type === "email" ? "email" : undefined}
          min={field.type === "number" ? field.min : undefined}
          max={field.type === "number" ? field.max : undefined}
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(e) => onChange(field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      )}
      {helpEl}
      {errEl}
    </div>
  );
}

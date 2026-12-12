"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: ReactNode;
  error?: string | null;
  help?: ReactNode;
  optional?: boolean;
  id?: string;
};

/** Labelled input with help text and an error wired to aria-describedby. */
export function TextField({ label, error, help, optional, id, className, ...rest }: InputProps) {
  const auto = useId();
  const fid = id ?? auto;
  const describedBy = [help ? `${fid}-help` : null, error ? `${fid}-err` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`field ${className ?? ""}`.trim()}>
      <label htmlFor={fid}>
        {label} {optional && <span>(optional)</span>}
      </label>
      <input id={fid} className="input" aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
      {help && (
        <p id={`${fid}-help`} className="field-help">
          {help}
        </p>
      )}
      {error && (
        <span id={`${fid}-err`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}

export function PasswordField({ label, error, help, id, className, ...rest }: InputProps) {
  const auto = useId();
  const fid = id ?? auto;
  const [show, setShow] = useState(false);
  const describedBy = [help ? `${fid}-help` : null, error ? `${fid}-err` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`field ${className ?? ""}`.trim()}>
      <label htmlFor={fid}>{label}</label>
      <div className="pw-field">
        <input id={fid} className="input" type={show ? "text" : "password"} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-controls={fid} aria-pressed={show}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {help && (
        <p id={`${fid}-help`} className="field-help">
          {help}
        </p>
      )}
      {error && (
        <span id={`${fid}-err`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}

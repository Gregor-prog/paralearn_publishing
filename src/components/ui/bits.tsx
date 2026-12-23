import type { ReactNode } from "react";
import { STATUS, type Tone } from "@/lib/status";
import type { RequestStatus } from "@/lib/api/types";

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function StatusBadge({ status, staff = false }: { status: RequestStatus; staff?: boolean }) {
  const s = STATUS[status];
  return <Badge tone={s.tone}>{staff ? s.staffLabel : s.label}</Badge>;
}

export function ProgressBar({ percent, label = "Progress", detail }: { percent: number; label?: string; detail?: string }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className="progress">
      <div className="progress__label">
        <span>{label}</span>
        <span>
          <strong>{p}%</strong>
          {detail ? ` · ${detail}` : ""}
        </span>
      </div>
      <div className="progress__track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={p}>
        <div className="progress__fill" style={{ "--p": `${p}%` }} />
      </div>
    </div>
  );
}

export function Loading({ lines = 6, label = "Loading" }: { lines?: number; label?: string }) {
  return (
    <div className="skeleton" role="status" aria-live="polite">
      <span className="sr-only">{label}…</span>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} aria-hidden="true" />
      ))}
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
      <p className="form-note form-note--error" role="alert">
        {message}
      </p>
      {onRetry && (
        <button type="button" className="btn btn--ghost" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <p>{children}</p>
      {action}
    </div>
  );
}

export function AppTitle({ kicker, title, lede, actions, back }: { kicker?: ReactNode; title: ReactNode; lede?: ReactNode; actions?: ReactNode; back?: ReactNode }) {
  return (
    <>
      {back}
      <header className="app-title">
        <div>
          {kicker && <p className="kicker">{kicker}</p>}
          <h1>{title}</h1>
          {lede && <p className="lede">{lede}</p>}
        </div>
        {actions && <div className="app-title__actions">{actions}</div>}
      </header>
    </>
  );
}

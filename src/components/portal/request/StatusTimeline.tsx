import { CLIENT_PATH, STATUS } from "@/lib/status";
import type { RequestDetail, RequestStatus } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

const MAIN = new Set<RequestStatus>(CLIENT_PATH);

/** The request's history, then the steps still ahead on the usual path. */
export default function StatusTimeline({ detail, staff = false }: { detail: Pick<RequestDetail, "status" | "statusHistory">; staff?: boolean }) {
  const history = detail.statusHistory.filter((h, i, all) => h.status !== "draft" && (i === 0 || all[i - 1].status !== h.status));
  const lastMain = [...history].reverse().find((h) => MAIN.has(h.status))?.status;
  const closed = detail.status === "completed" || detail.status === "cancelled";
  const ahead = closed || !lastMain ? [] : CLIENT_PATH.slice(CLIENT_PATH.indexOf(lastMain) + 1);
  const label = (s: RequestStatus) => (staff ? STATUS[s].staffLabel : STATUS[s].label);

  return (
    <ol className="status-line" aria-label="Request timeline">
      {history.map((h, i) => {
        const isLast = i === history.length - 1;
        const state = isLast ? (closed ? "done" : "current") : MAIN.has(h.status) ? "done" : "aside";
        return (
          <li key={`${h.status}-${h.at}`} data-state={state} aria-current={isLast ? "step" : undefined}>
            <span className="status-line__dot" aria-hidden="true" />
            <span className="status-line__label">{label(h.status)}</span>
            <span className="status-line__meta">
              {formatDateTime(h.at)}
              {staff && h.by ? ` · ${h.by}` : ""}
            </span>
            {h.note && <p className="status-line__note">{h.note}</p>}
          </li>
        );
      })}
      {ahead.map((s) => (
        <li key={s} data-state="todo">
          <span className="status-line__dot" aria-hidden="true" />
          <span className="status-line__label">{label(s)}</span>
        </li>
      ))}
    </ol>
  );
}

import { Badge, ProgressBar } from "@/components/ui/bits";
import type { Milestone } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { milestoneProgress } from "@/lib/status";

const LABEL: Record<Milestone["status"], { text: string; tone: "muted" | "progress" | "done" }> = {
  pending: { text: "Not started", tone: "muted" },
  in_progress: { text: "In progress", tone: "progress" },
  done: { text: "Done", tone: "done" },
};

/** Progress comes only from the weights of completed milestones. */
export default function Milestones({ milestones }: { milestones: Milestone[] }) {
  if (!milestones.length) return <p className="muted">Milestones are set once the project is confirmed.</p>;
  const p = milestoneProgress(milestones);
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <ProgressBar percent={p.percent} detail={`${p.done} of ${p.total} milestones`} />
      <ul className="files">
        {milestones.map((m) => (
          <li key={m.id}>
            <span>
              <span className="files__name">{m.title}</span>
              <br />
              <span className="files__meta">
                {m.weight}% of the project{m.dueDate ? ` · due ${formatDate(m.dueDate)}` : ""}
              </span>
            </span>
            <Badge tone={LABEL[m.status].tone}>{LABEL[m.status].text}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

import Link from "next/link";
import { ProgressBar, StatusBadge } from "@/components/ui/bits";
import type { RequestSummary } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export default function RequestRow({ r, href, staff = false }: { r: RequestSummary; href: string; staff?: boolean }) {
  return (
    <li>
      <Link href={href} className="ledger__row">
        <div>
          <span className="ledger__ref">{r.reference}</span>
          <span className="ledger__title">{r.title}</span>
          <span className="ledger__meta">
            {staff && <span>{r.client.name}</span>}
            <span>{r.service.name}</span>
            <span>Updated {formatDate(r.updatedAt)}</span>
            {r.deadline && <span>Deadline {formatDate(r.deadline)}</span>}
          </span>
          {r.progress && r.progress.totalMilestones > 0 && (
            <div style={{ maxWidth: 360, marginTop: 12 }}>
              <ProgressBar percent={r.progress.percent} detail={`${r.progress.completedMilestones}/${r.progress.totalMilestones}`} />
            </div>
          )}
        </div>
        <div className="ledger__side">
          <StatusBadge status={r.status} staff={staff} />
        </div>
      </Link>
    </li>
  );
}

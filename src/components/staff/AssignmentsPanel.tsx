"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { AssignmentRole, RequestDetail, StaffMember } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/status";

const ROLES: { role: AssignmentRole; hint: string }[] = [
  { role: "consultant", hint: "Does the work: research, analysis, editing." },
  { role: "qa_reviewer", hint: "Checks the work before the client sees it. Only they can pass quality review." },
  { role: "publishing_specialist", hint: "Journal, metadata and production tasks." },
];
const CLOSED = ["draft", "cancelled", "completed"];

/** Who is working on a request. Operations managers add and remove people; everyone else sees the list. */
export default function AssignmentsPanel({ detail, canManage, onChanged }: { detail: RequestDetail; canManage: boolean; onChanged: () => void }) {
  const id = useId();
  const assignments = detail.assignments ?? [];
  const [role, setRole] = useState<AssignmentRole>("consultant");
  const [people, setPeople] = useState<StaffMember[] | null>(null);
  const [userId, setUserId] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const open = canManage && !CLOSED.includes(detail.status);

  useEffect(() => {
    if (!open) return;
    let live = true;
    api.staff
      .list({ role })
      .then((list) => live && setPeople(list))
      .catch((e) => live && (setPeople([]), setError(errorMessage(e))));
    return () => {
      live = false;
    };
  }, [role, open]);

  const pickRole = (next: AssignmentRole) => {
    setRole(next);
    setPeople(null);
    setUserId("");
  };

  const taken = new Set(assignments.filter((a) => a.role === role).map((a) => a.user.id));
  const choices = (people ?? []).filter((p) => !taken.has(p.id));
  const consultants = new Set(assignments.filter((a) => a.role === "consultant" || a.role === "publishing_specialist").map((a) => a.user.id));
  const selfReview = role === "qa_reviewer" && consultants.has(userId);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) return setError("Choose a person.");
    setBusy("add");
    setError(null);
    try {
      await api.requests.assign(detail.id, { userId, role });
      setUserId("");
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const remove = async (assignmentId: string, name: string) => {
    if (!window.confirm(`Take ${name} off this request? They lose access to it straight away.`)) return;
    setBusy(assignmentId);
    setError(null);
    try {
      await api.requests.unassign(assignmentId);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {assignments.length === 0 ? (
        <p className="muted" style={{ margin: 0 }}>
          No one is assigned yet.{" "}
          {canManage ? "Add a consultant to do the work and a QA reviewer to check it." : "An operations manager assigns the team."}
        </p>
      ) : (
        <ul className="ledger" aria-label="Assigned team">
          {assignments.map((a) => (
            <li key={a.id}>
              <div className="ledger__row">
                <div>
                  <span className="ledger__title">{a.user.name}</span>
                  <span className="ledger__meta">
                    <span>{ROLE_LABEL[a.role]}</span>
                    <span>Since {formatDate(a.assignedAt)}</span>
                    <a href={`mailto:${a.user.email}`} className="text-link">
                      {a.user.email}
                    </a>
                  </span>
                </div>
                {canManage && (
                  <div className="ledger__side">
                    <button type="button" className="btn btn--ghost" disabled={!!busy} onClick={() => void remove(a.id, a.user.name)} aria-label={`Remove ${a.user.name} (${ROLE_LABEL[a.role]})`}>
                      {busy === a.id ? "Removing…" : "Remove"}
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <form onSubmit={add} noValidate style={{ display: "grid", gap: 16, maxWidth: 560 }}>
          <fieldset className="chips">
            <legend>Add someone as</legend>
            {ROLES.map((r) => (
              <label className="chip" key={r.role}>
                <input type="radio" name={`${id}-role`} value={r.role} checked={role === r.role} onChange={() => pickRole(r.role)} />
                <span>{ROLE_LABEL[r.role]}</span>
              </label>
            ))}
          </fieldset>
          <p className="field-help" style={{ margin: "-6px 0 0" }}>
            {ROLES.find((r) => r.role === role)!.hint}
          </p>
          <div className="field">
            <label htmlFor={`${id}-person`}>Person</label>
            {people === null ? (
              <p className="muted" style={{ margin: 0 }}>Loading people…</p>
            ) : choices.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                {people.length ? `Everyone with the ${ROLE_LABEL[role]} role is already on this request.` : `No active staff have the ${ROLE_LABEL[role]} role yet. `}
                {!people.length && "A system admin can give someone the role on the Team page."}
              </p>
            ) : (
              <select id={`${id}-person`} className="input" value={userId} onChange={(e) => setUserId(e.target.value)} aria-describedby={selfReview ? `${id}-warn` : undefined}>
                <option value="">Choose a person</option>
                {choices.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.email}
                  </option>
                ))}
              </select>
            )}
          </div>
          {selfReview && (
            <p id={`${id}-warn`} className="form-note form-note--error" role="note" style={{ margin: 0 }}>
              This person is already doing the work on this request. They can be added, but they won&apos;t be able to pass its quality review. Pick someone independent.
            </p>
          )}
          {error && (
            <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
              {error}
            </p>
          )}
          <div>
            <button type="submit" className="btn btn--ink" disabled={!!busy || !userId}>
              {busy === "add" ? "Adding…" : `Add ${ROLE_LABEL[role].toLowerCase()}`}
            </button>
          </div>
        </form>
      )}
      {!open && error && (
        <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}
      {canManage && !open && detail.status !== "draft" && (
        <p className="faint" style={{ margin: 0, fontSize: "0.875rem" }}>
          This request is {detail.status === "completed" ? "completed" : "closed"}, so the team can&apos;t change. See <Link href="/staff/requests" className="text-link">the inbox</Link> for live work.
        </p>
      )}
    </div>
  );
}

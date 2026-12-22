"use client";

import { useId, useState, type FormEvent } from "react";
import { AppTitle, Badge, Empty, ErrorNote, Loading } from "@/components/ui/bits";
import { useSession } from "@/components/portal/Session";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { Role, StaffMember } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/status";
import { useApi } from "@/lib/useApi";

/** Staff roles in the order an admin thinks about them, with what each one is for. */
const STAFF_ROLES: { role: Role; does: string }[] = [
  { role: "operations_manager", does: "Runs delivery: triage, quotes, milestones, assigns the team." },
  { role: "cx_officer", does: "Client intake and communication; triages new requests." },
  { role: "finance_officer", does: "Quotes, invoices and instalments; sees all invoices." },
  { role: "consultant", does: "Does assigned work only. Sees only requests they're assigned to." },
  { role: "qa_reviewer", does: "Checks assigned work before release. Can't review their own work." },
  { role: "publishing_specialist", does: "Journals, metadata and production on assigned requests." },
  { role: "legal_officer", does: "Reads requests and agreements." },
  { role: "executive", does: "Read-only overview of everything." },
  { role: "auditor", does: "Read-only access for audits." },
  { role: "system_admin", does: "Manages staff accounts and roles. Doesn't work on requests." },
];

const STATUS_BADGE = { invited: ["action", "Invited"], active: ["done", "Active"], suspended: ["muted", "Suspended"] } as const;

function RolePicker({ value, onChange, legend, disabled }: { value: Role[]; onChange: (r: Role[]) => void; legend: string; disabled?: boolean }) {
  const id = useId();
  return (
    <fieldset className="chips" disabled={disabled}>
      <legend>{legend}</legend>
      {STAFF_ROLES.map(({ role, does }) => (
        <label className="chip" key={role} title={does}>
          <input
            type="checkbox"
            name={`${id}-roles`}
            value={role}
            checked={value.includes(role)}
            onChange={(e) => onChange(e.target.checked ? [...value, role] : value.filter((r) => r !== role))}
            aria-describedby={`${id}-${role}`}
          />
          <span>{ROLE_LABEL[role]}</span>
          <span id={`${id}-${role}`} className="sr-only">
            {does}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function InviteForm({ onInvited }: { onInvited: (m: StaffMember) => void }) {
  const id = useId();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [roles, setRoles] = useState<Role[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return setError("Enter their first and last name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError("Enter a valid email address.");
    if (!roles.length) return setError("Choose at least one role.");
    setBusy(true);
    setError(null);
    try {
      const m = await api.staff.invite({ ...form, email: form.email.trim(), roles });
      setForm({ firstName: "", lastName: "", email: "" });
      setRoles([]);
      onInvited(m);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (k: keyof typeof form, label: string, type = "text", autoComplete = "off") => (
    <div className="field">
      <label htmlFor={`${id}-${k}`}>{label}</label>
      <input id={`${id}-${k}`} className="input" type={type} autoComplete={autoComplete} value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        {field("firstName", "First name")}
        {field("lastName", "Last name")}
        {field("email", "Work email", "email")}
      </div>
      <RolePicker legend="Roles" value={roles} onChange={setRoles} disabled={busy} />
      <p className="field-help" style={{ margin: "-6px 0 0" }}>
        Give each person only what they need. Hover a role to see what it allows. One person can hold several roles.
      </p>
      {error && (
        <p className="form-note form-note--error" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Sending…" : "Send invitation"}
        </button>
      </div>
    </form>
  );
}

function MemberRow({ m, me, onChanged }: { m: StaffMember; me: boolean; onChanged: (m: StaffMember | null, note?: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [roles, setRoles] = useState<Role[]>(m.roles);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tone, label] = STATUS_BADGE[m.status];

  const run = async (key: string, fn: () => Promise<StaffMember | void>, note?: string) => {
    setBusy(key);
    setError(null);
    try {
      const r = await fn();
      onChanged(r ?? null, note);
      setEditing(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <li>
      <div className="ledger__row">
        <div>
          <span className="ledger__ref">{m.reference}</span>
          <span className="ledger__title">
            {m.name}
            {me && <span className="faint"> (you)</span>}
          </span>
          <span className="ledger__meta">
            <a href={`mailto:${m.email}`} className="text-link" style={{ fontWeight: 600 }}>
              {m.email}
            </a>
            <span>{m.roles.map((r) => ROLE_LABEL[r]).join(", ")}</span>
            {m.status === "active" && <span>{m.mfaEnabled ? "Two-factor on" : "Two-factor off"}</span>}
            <span>{m.lastLoginAt ? `Last signed in ${formatDate(m.lastLoginAt)}` : `Invited ${formatDate(m.createdAt)}`}</span>
          </span>
        </div>
        <div className="ledger__side">
          <Badge tone={tone}>{label}</Badge>
          {!me && !editing && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
              {m.status !== "suspended" && (
                <button type="button" className="btn btn--ghost" disabled={!!busy} onClick={() => setEditing(true)}>
                  Edit roles
                </button>
              )}
              {m.mfaEnabled && m.status === "active" && (
                <button
                  type="button"
                  className="btn btn--ghost"
                  disabled={!!busy}
                  onClick={() => {
                    if (window.confirm(`Reset two-factor sign-in for ${m.name}? Only do this if you're sure it's them asking. They're signed out and set up their phone again.`))
                      void run("mfa", () => api.staff.resetMfa(m.id), `Two-factor sign-in reset for ${m.name}.`);
                  }}
                >
                  {busy === "mfa" ? "Resetting…" : "Reset two-factor"}
                </button>
              )}
              {m.status === "invited" && (
                <button type="button" className="btn btn--ghost" disabled={!!busy} onClick={() => void run("invite", () => api.staff.resendInvite(m.id), `Invitation sent again to ${m.email}.`)}>
                  {busy === "invite" ? "Sending…" : "Resend invite"}
                </button>
              )}
              {m.status === "suspended" ? (
                <button type="button" className="btn btn--ghost" disabled={!!busy} onClick={() => void run("toggle", () => api.staff.reactivate(m.id))}>
                  {busy === "toggle" ? "Reactivating…" : "Reactivate"}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--ghost"
                  disabled={!!busy}
                  onClick={() => {
                    if (window.confirm(`Suspend ${m.name}? They're signed out straight away and taken off every request they're assigned to.`)) void run("toggle", () => api.staff.suspend(m.id));
                  }}
                >
                  {busy === "toggle" ? "Suspending…" : "Suspend"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {editing && (
        <div style={{ display: "grid", gap: 14, padding: "4px 0 20px" }}>
          <RolePicker legend={`Roles for ${m.name}`} value={roles} onChange={setRoles} disabled={!!busy} />
          <p className="field-help" style={{ margin: "-4px 0 0" }}>
            Removing a role also takes them off any request they were assigned to under it.
          </p>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn btn--ink" disabled={!!busy || !roles.length} onClick={() => void run("roles", () => api.staff.setRoles(m.id, roles))}>
              {busy === "roles" ? "Saving…" : "Save roles"}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              disabled={!!busy}
              onClick={() => {
                setRoles(m.roles);
                setEditing(false);
                setError(null);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {error && (
        <p className="form-note form-note--error" role="alert" style={{ margin: "0 0 16px" }}>
          {error}
        </p>
      )}
    </li>
  );
}

export default function Team() {
  const { user } = useSession();
  const isAdmin = user.roles.includes("system_admin");
  const [showSuspended, setShowSuspended] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const { data, error, loading, reload, setData } = useApi(
    () => (isAdmin ? api.staff.list({ includeSuspended: showSuspended }) : Promise.resolve([] as StaffMember[])),
    [showSuspended, isAdmin],
  );

  if (!isAdmin) {
    return (
      <div className="wrap">
        <AppTitle kicker="Staff desk" title="Team" />
        <Empty>Only a system admin can manage staff accounts. Ask them if you need a role changed.</Empty>
      </div>
    );
  }

  const replace = (m: StaffMember | null, msg?: string) => {
    if (msg) setNote(msg);
    if (!m) return;
    setData((prev) => {
      const list = prev ?? [];
      const hidden = m.status === "suspended" && !showSuspended;
      const without = list.filter((x) => x.id !== m.id);
      return hidden ? without : list.some((x) => x.id === m.id) ? list.map((x) => (x.id === m.id ? m : x)) : [m, ...list];
    });
  };

  return (
    <div className="wrap">
      <AppTitle
        kicker="Staff desk"
        title="Team"
        lede="Invite colleagues and give each one the roles their work needs. Every change is recorded in the audit log."
        actions={
          !inviting && (
            <button type="button" className="btn btn--primary" onClick={() => setInviting(true)}>
              Invite a staff member
            </button>
          )
        }
      />

      {inviting && (
        <section className="panel" aria-labelledby="t-invite" style={{ marginBottom: 28 }}>
          <div className="panel__head">
            <h2 id="t-invite">Invite a staff member</h2>
            <button type="button" className="btn btn--ghost" onClick={() => setInviting(false)}>
              Close
            </button>
          </div>
          <p className="muted" style={{ marginTop: 0 }}>
            They get an email with a link to choose their own password. It works once and expires after 72 hours.
          </p>
          <InviteForm
            onInvited={(m) => {
              replace(m, `Invitation sent to ${m.email}.`);
              setInviting(false);
            }}
          />
        </section>
      )}

      {note && (
        <p className="form-note form-note--ok" role="status" style={{ marginBottom: 20 }}>
          {note}
        </p>
      )}

      <div className="toolbar">
        <label style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: "0.9375rem" }}>
          <input type="checkbox" checked={showSuspended} onChange={(e) => setShowSuspended(e.target.checked)} />
          Show suspended accounts
        </label>
      </div>

      {!data ? (
        loading ? <Loading lines={6} label="Loading the team" /> : <ErrorNote message={error ?? "Couldn't load the team."} onRetry={() => void reload()} />
      ) : data.length === 0 ? (
        <Empty>No staff yet. Invite your first colleague.</Empty>
      ) : (
        <ul className="ledger" aria-label="Staff accounts" aria-busy={loading}>
          {data.map((m) => (
            <MemberRow key={m.id} m={m} me={m.id === user.id} onChanged={replace} />
          ))}
        </ul>
      )}
    </div>
  );
}

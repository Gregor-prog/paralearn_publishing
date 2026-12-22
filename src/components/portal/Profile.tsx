"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AppTitle } from "@/components/ui/bits";
import { TextField } from "@/components/ui/fields";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { User } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { isStaff, ROLE_LABEL } from "@/lib/status";
import { TwoFactorPanel } from "@/components/staff/TwoFactor";
import { useSession } from "./Session";

type Draft = {
  firstName: string;
  lastName: string;
  phone: string;
  country: string;
};
type Errors = Partial<Record<keyof Draft, string>>;

function check(d: Draft): Errors {
  const e: Errors = {};
  if (!d.firstName.trim()) e.firstName = "Enter your first name.";
  else if (d.firstName.trim().length > 100)
    e.firstName = "Use 100 characters or fewer.";
  if (!d.lastName.trim()) e.lastName = "Enter your last name.";
  else if (d.lastName.trim().length > 100)
    e.lastName = "Use 100 characters or fewer.";
  if (d.phone.trim() && !/^\+?[\d\s()-]{7,20}$/.test(d.phone.trim()))
    e.phone = "Use digits only, e.g. +234 803 000 0000.";
  if (d.country.trim().length > 60) e.country = "Use 60 characters or fewer.";
  return e;
}

/** Name, phone and country. Email and roles are changed by the team, not here. */
function DetailsForm({
  user,
  onDone,
}: {
  user: User;
  onDone: (saved: boolean) => void;
}) {
  const { refresh } = useSession();
  const [draft, setDraft] = useState<Draft>({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone ?? "",
    country: user.country ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setDraft((d) => ({ ...d, [k]: value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = check(draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setFailure(null);
    try {
      await api.users.updateMe({
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        phone: draft.phone.trim(),
        country: draft.country.trim(),
      });
      await refresh();
      onDone(true);
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 16 }}>
      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        }}
      >
        <TextField
          label="First name"
          autoComplete="given-name"
          value={draft.firstName}
          onChange={set("firstName")}
          error={errors.firstName}
        />
        <TextField
          label="Last name"
          autoComplete="family-name"
          value={draft.lastName}
          onChange={set("lastName")}
          error={errors.lastName}
        />
        <TextField
          label="Phone"
          optional
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={draft.phone}
          onChange={set("phone")}
          error={errors.phone}
          help="Leave blank to remove it."
        />
        <TextField
          label="Country"
          optional
          autoComplete="country-name"
          value={draft.country}
          onChange={set("country")}
          error={errors.country}
        />
      </div>
      <p className="field-help" style={{ margin: 0 }}>
        To change the email you sign in with,{" "}
        <Link href="/contact" className="text-link">
          contact us
        </Link>
        .
      </p>
      {failure && (
        <p
          className="form-note form-note--error"
          role="alert"
          style={{ margin: 0 }}
        >
          {failure}
        </p>
      )}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Saving…" : "Save details"}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={busy}
          onClick={() => onDone(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Profile() {
  const { user, signOut } = useSession();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const staff = isStaff(user);
  return (
    <div className="wrap" style={{ maxWidth: 880 }}>
      <AppTitle
        kicker={staff ? "Staff desk" : "Client portal"}
        title="Profile & settings"
      />

      <section className="panel" aria-labelledby="pr-details">
        <div className="panel__head">
          <h2 id="pr-details">Your details</h2>
          {!editing && (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setSaved(false);
                setEditing(true);
              }}
            >
              Edit details
            </button>
          )}
        </div>
        {saved && !editing && (
          <p
            className="form-note form-note--ok"
            role="status"
            style={{ marginTop: 0 }}
          >
            Your details are saved.
          </p>
        )}
        {editing ? (
          <DetailsForm
            user={user}
            onDone={(ok) => {
              setEditing(false);
              setSaved(ok);
            }}
          />
        ) : (
          <dl className="kv">
            <div>
              <dt>Name</dt>
              <dd>
                {user.firstName} {user.lastName}
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                {user.email}{" "}
                {user.emailVerified ? (
                  <span className="faint">(verified)</span>
                ) : (
                  <span className="field-error">(not verified)</span>
                )}
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{user.phone ?? "—"}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{user.country ?? "—"}</dd>
            </div>
            <div>
              <dt>{staff ? "Staff reference" : "Client reference"}</dt>
              <dd className="money">{user.reference}</dd>
            </div>
            {user.organisation && (
              <div>
                <dt>Institution</dt>
                <dd>
                  {user.organisation.name}{" "}
                  <span className="faint">
                    (
                    {user.organisation.role === "admin"
                      ? "administrator"
                      : "member"}
                    )
                  </span>
                </dd>
              </div>
            )}
            <div>
              <dt>Account type</dt>
              <dd>{user.roles.map((r) => ROLE_LABEL[r]).join(", ")}</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        )}
      </section>

      <section className="panel" aria-labelledby="pr-security">
        <div className="panel__head">
          <h2 id="pr-security">Sign-in & security</h2>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link
            href={`/forgot-password?email=${encodeURIComponent(user.email)}`}
            className="btn btn--ghost"
          >
            Change password
          </Link>
          <button
            type="button"
            className="btn btn--ink"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </div>
        <p className="faint" style={{ fontSize: "0.875rem", marginTop: 16 }}>
          To change your password we email you a secure link. On a shared or
          public computer, always sign out when you finish.
        </p>
      </section>

      {staff && <TwoFactorPanel />}

      <section className="panel" aria-labelledby="pr-privacy">
        <div className="panel__head">
          <h2 id="pr-privacy">Privacy</h2>
        </div>
        <p style={{ marginTop: 0, maxWidth: "60ch" }}>
          Read how we use your information in the{" "}
          <Link href="/policies/privacy" className="text-link">
            privacy notice
          </Link>
          . To access, correct or delete your data, or to stop marketing emails,{" "}
          <Link href="/contact" className="text-link">
            contact us
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

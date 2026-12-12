"use client";

import Link from "next/link";
import { AppTitle } from "@/components/ui/bits";
import { formatDate } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/status";
import { useSession } from "./Session";

export default function Profile() {
  const { user, signOut } = useSession();
  return (
    <div className="wrap" style={{ maxWidth: 880 }}>
      <AppTitle kicker="Client portal" title="Profile & settings" />

      <section className="panel" aria-labelledby="pr-details">
        <div className="panel__head">
          <h2 id="pr-details">Your details</h2>
        </div>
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
              {user.email} {user.emailVerified ? <span className="faint">(verified)</span> : <span className="field-error">(not verified)</span>}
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
            <dt>Client reference</dt>
            <dd className="money">{user.reference}</dd>
          </div>
          {user.organisation && (
            <div>
              <dt>Institution</dt>
              <dd>
                {user.organisation.name} <span className="faint">({user.organisation.role === "admin" ? "administrator" : "member"})</span>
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
        <p className="faint" style={{ fontSize: "0.875rem", marginTop: 16 }}>
          Editing these details online is coming soon. To change them now, <Link href="/contact" className="text-link">contact us</Link>.
        </p>
      </section>

      <section className="panel" aria-labelledby="pr-security">
        <div className="panel__head">
          <h2 id="pr-security">Sign-in & security</h2>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link href={`/forgot-password?email=${encodeURIComponent(user.email)}`} className="btn btn--ghost">
            Change password
          </Link>
          <button type="button" className="btn btn--ink" onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
        <p className="faint" style={{ fontSize: "0.875rem", marginTop: 16 }}>
          To change your password we email you a secure link. On a shared or public computer, always sign out when you finish.
        </p>
      </section>

      <section className="panel" aria-labelledby="pr-privacy">
        <div className="panel__head">
          <h2 id="pr-privacy">Privacy</h2>
        </div>
        <p style={{ marginTop: 0, maxWidth: "60ch" }}>
          Read how we use your information in the <Link href="/policies/privacy" className="text-link">privacy notice</Link>. To access,
          correct or delete your data, or to stop marketing emails, <Link href="/contact" className="text-link">contact us</Link>.
        </p>
      </section>
    </div>
  );
}

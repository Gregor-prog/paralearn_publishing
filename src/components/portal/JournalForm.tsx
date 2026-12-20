"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AppTitle } from "@/components/ui/bits";
import { TextField } from "@/components/ui/fields";
import { Arrow } from "@/components/ui/Arrow";
import { api } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import type { JournalInput } from "@/lib/api/types";
import { EMAIL_RE } from "@/lib/nav";

const ISSN_RE = /^\d{4}-\d{3}[\dXx]$/;
const FREQUENCIES = ["Annual", "Twice a year", "Three times a year", "Quarterly", "Monthly", "Continuous publication"];

function validate(f: JournalInput): Partial<Record<keyof JournalInput, string>> {
  const e: Partial<Record<keyof JournalInput, string>> = {};
  if (!f.title.trim()) e.title = "Enter the journal's full title.";
  if (f.issnPrint && !ISSN_RE.test(f.issnPrint.trim())) e.issnPrint = "Use the format 1234-5678.";
  if (f.issnOnline && !ISSN_RE.test(f.issnOnline.trim())) e.issnOnline = "Use the format 1234-5678.";
  if (!f.publisher.trim()) e.publisher = "Who publishes the journal?";
  try {
    const u = new URL(f.url.trim());
    if (!/^https?:$/.test(u.protocol)) throw new Error();
  } catch {
    e.url = "Enter the journal's web address, starting with https://";
  }
  if (!EMAIL_RE.test(f.contactEmail.trim())) e.contactEmail = "Enter a valid editorial contact email.";
  if (!f.frequency) e.frequency = "Choose how often it publishes.";
  return e;
}

export default function JournalForm() {
  const [form, setForm] = useState<JournalInput>({ title: "", issnPrint: "", issnOnline: "", publisher: "", url: "", contactEmail: "", frequency: "" });
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const errors = touched ? validate(form) : {};
  const set = (k: keyof JournalInput) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (Object.keys(validate(form)).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try {
      const j = await api.journals.create({
        title: form.title.trim(),
        issnPrint: form.issnPrint?.trim() || undefined,
        issnOnline: form.issnOnline?.trim() || undefined,
        publisher: form.publisher.trim(),
        url: form.url.trim(),
        contactEmail: form.contactEmail.trim(),
        frequency: form.frequency,
      });
      setDone(j.title);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const back = (
    <Link href="/portal/journals" className="back-link">
      <span aria-hidden="true">←</span> Journals
    </Link>
  );

  if (done) {
    return (
      <div className="wrap" style={{ maxWidth: 760 }}>
        <AppTitle back={back} kicker="Journal registered" title={done} />
        <p className="lede" role="status" style={{ marginBottom: 24 }}>
          Thanks. We&apos;ll check the journal&apos;s details and ownership and update its status, usually within a few business days.
        </p>
        <Link href="/portal/journals" className="btn btn--primary">
          Back to journals <Arrow />
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap" style={{ maxWidth: 760 }}>
      <AppTitle back={back} kicker="Journals" title="Register a journal" lede="We verify each journal's details once, so later requests for it move faster." />
      <form onSubmit={submit} noValidate className="auth__form">
        <TextField label="Journal title" value={form.title} onChange={set("title")} error={errors.title} />
        <div className="form-grid" style={{ gap: 20 }}>
          <TextField label="Print ISSN" optional placeholder="1234-5678" value={form.issnPrint} onChange={set("issnPrint")} error={errors.issnPrint} />
          <TextField label="Online ISSN" optional placeholder="1234-5678" value={form.issnOnline} onChange={set("issnOnline")} error={errors.issnOnline} />
        </div>
        <TextField label="Publisher" help="The institution, society or company that owns the journal." value={form.publisher} onChange={set("publisher")} error={errors.publisher} />
        <TextField label="Journal website" type="url" inputMode="url" placeholder="https://" value={form.url} onChange={set("url")} error={errors.url} />
        <TextField label="Editorial contact email" type="email" inputMode="email" value={form.contactEmail} onChange={set("contactEmail")} error={errors.contactEmail} />
        <div className="field">
          <label htmlFor="j-frequency">Publication frequency</label>
          <select id="j-frequency" className="input" value={form.frequency} onChange={set("frequency")} aria-invalid={errors.frequency ? true : undefined} aria-describedby={errors.frequency ? "j-frequency-err" : undefined}>
            <option value="">Choose…</option>
            {FREQUENCIES.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          {errors.frequency && (
            <span id="j-frequency-err" className="field-error">
              {errors.frequency}
            </span>
          )}
        </div>
        {error && (
          <p className="form-note form-note--error" role="alert">
            {error}
          </p>
        )}
        <div>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? "Registering…" : "Register journal"} {!busy && <Arrow />}
          </button>
        </div>
      </form>
    </div>
  );
}

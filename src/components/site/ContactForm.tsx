"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { sendContactEmail } from "@/lib/emailjs";
import { CONTACT_EMAIL } from "@/lib/site";

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export interface ContactFormProps {
  /** Radio chips ("Where is the book now?"). */
  stageLegend?: string;
  stages?: string[];
  /** Checkbox chips ("What do you need?"). */
  needsLegend?: string;
  needs?: string[];
  messageLabel?: string;
  messagePlaceholder?: string;
  submitLabel?: string;
  /** Adds an organisation field and prefixes the message with it. */
  withOrganisation?: boolean;
  subjectPrefix?: string;
  idPrefix?: string;
  /** What the message starts out as. */
  opening?: string;
}

/** The contact form, opened with the book title typed on the homepage (?title=). */
export function TitledContactForm(props: ContactFormProps) {
  const title = useSearchParams().get("title")?.trim().slice(0, 120);
  return <ContactForm key={title} {...props} opening={title ? `Title: ${title}\n\n` : ""} />;
}

export default function ContactForm({
  stageLegend = "Where is the book now?",
  stages = [],
  needsLegend = "What do you need?",
  needs = [],
  messageLabel = "About your book",
  messagePlaceholder = "Title, genre, rough length, and when you'd like it published.",
  submitLabel = "Send to the editors",
  withOrganisation = false,
  subjectPrefix,
  idPrefix = "c",
  opening = "",
}: ContactFormProps) {
  const [form, setForm] = useState({ name: "", email: "", organisation: "", stage: "", message: opening });
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [touched, setTouched] = useState(false);

  const set = (field: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const toggle = (name: string) => setPicked((n) => (n.includes(name) ? n.filter((x) => x !== name) : [...n, name]));

  const emailInvalid = touched && !EMAIL_RE.test(form.email);
  const nameInvalid = touched && !form.name.trim();
  const orgInvalid = touched && withOrganisation && !form.organisation.trim();
  const messageInvalid = touched && !form.message.trim();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!form.name.trim() || !EMAIL_RE.test(form.email) || !form.message.trim() || (withOrganisation && !form.organisation.trim())) return;

    const details = [
      subjectPrefix,
      withOrganisation && form.organisation.trim() && `Organisation: ${form.organisation.trim()}`,
      form.stage && `${stageLegend.replace(/\?$/, "")}: ${form.stage}`,
      picked.length > 0 && `Interested in: ${picked.join(", ")}`,
    ].filter(Boolean) as string[];
    const body = [...details, details.length ? "" : null, form.message.trim()].filter((line) => line !== null).join("\n");

    setStatus("sending");
    try {
      await sendContactEmail(form.name.trim(), form.email.trim(), body);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div className="sent" role="status">
        <p className="kicker">Received</p>
        <h2 className="display display--md" style={{ marginBottom: 16 }}>
          Thank you, {form.name.split(" ")[0]}.
        </h2>
        <p className="lede">
          Your message is with our team. Expect a reply at <strong>{form.email}</strong> within 24 hours.
        </p>
      </div>
    );
  }

  const err = (id: string, text: string) => (
    <span id={id} className="field-error">
      {text}
    </span>
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${idPrefix}-name`}>Your name</label>
          <input id={`${idPrefix}-name`} className="input" autoComplete="name" value={form.name} onChange={set("name")} aria-invalid={nameInvalid} aria-describedby={nameInvalid ? `${idPrefix}-name-err` : undefined} />
          {nameInvalid && err(`${idPrefix}-name-err`, "Please add your name.")}
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-email`}>Email</label>
          <input id={`${idPrefix}-email`} className="input" type="email" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={emailInvalid} aria-describedby={emailInvalid ? `${idPrefix}-email-err` : undefined} />
          {emailInvalid && err(`${idPrefix}-email-err`, "We need a valid email to reply.")}
        </div>

        {withOrganisation && (
          <div className="field full">
            <label htmlFor={`${idPrefix}-org`}>Institution or organisation</label>
            <input id={`${idPrefix}-org`} className="input" autoComplete="organization" value={form.organisation} onChange={set("organisation")} aria-invalid={orgInvalid} aria-describedby={orgInvalid ? `${idPrefix}-org-err` : undefined} />
            {orgInvalid && err(`${idPrefix}-org-err`, "Tell us which institution you're writing from.")}
          </div>
        )}

        {stages.length > 0 && (
          <fieldset className="chips full">
            <legend>
              {stageLegend} <span className="faint" style={{ fontWeight: 500 }}>(optional)</span>
            </legend>
            {stages.map((s) => (
              <label className="chip" key={s}>
                <input type="radio" name={`${idPrefix}-stage`} value={s} checked={form.stage === s} onChange={set("stage")} />
                <span>{s}</span>
              </label>
            ))}
          </fieldset>
        )}

        {needs.length > 0 && (
          <fieldset className="chips full">
            <legend>
              {needsLegend} <span className="faint" style={{ fontWeight: 500 }}>(pick any)</span>
            </legend>
            {needs.map((s) => (
              <label className="chip" key={s}>
                <input type="checkbox" checked={picked.includes(s)} onChange={() => toggle(s)} />
                <span>{s}</span>
              </label>
            ))}
          </fieldset>
        )}

        <div className="field full">
          <label htmlFor={`${idPrefix}-message`}>{messageLabel}</label>
          <textarea id={`${idPrefix}-message`} className="input" placeholder={messagePlaceholder} value={form.message} onChange={set("message")} aria-invalid={messageInvalid} aria-describedby={messageInvalid ? `${idPrefix}-message-err` : undefined} />
          {messageInvalid && err(`${idPrefix}-message-err`, "A sentence or two is enough to get started.")}
        </div>

        {status === "error" && (
          <p className="form-note form-note--error full" role="alert">
            That didn&apos;t send. Please try again, or email us directly at {CONTACT_EMAIL}.
          </p>
        )}

        <div className="full">
          <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : submitLabel} {status !== "sending" && <Arrow />}
          </button>
        </div>
      </div>
    </form>
  );
}

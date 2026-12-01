import React, { useState } from "react";
import Layout from "../components/Layout";
import { Arrow, Reveal } from "../components/ui";
import { EmailResponse } from "../helper/contactEmail";
import { CONTACT_EMAIL, SERVICES } from "../data/content";

const STAGES = ["Still writing", "Draft finished", "Edited, needs design", "Ready to print"];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", stage: "", message: "" });
  const [needs, setNeeds] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [touched, setTouched] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const toggleNeed = (name) => setNeeds((n) => (n.includes(name) ? n.filter((x) => x !== name) : [...n, name]));

  const emailInvalid = touched && !/^\S+@\S+\.\S+$/.test(form.email);
  const nameInvalid = touched && !form.name.trim();
  const messageInvalid = touched && !form.message.trim();

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.message.trim()) return;

    const details = [
      form.stage && `Stage: ${form.stage}`,
      needs.length > 0 && `Interested in: ${needs.join(", ")}`,
    ].filter(Boolean);
    const body = [...details, details.length ? "" : null, form.message.trim()]
      .filter((line) => line !== null)
      .join("\n");

    setStatus("sending");
    try {
      await EmailResponse(form.name.trim(), form.email.trim(), body);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <Layout
      seo={{
        title: "Contact | Parakletus Publishing",
        description: "Tell us about your book. Parakletus Publishing replies to every enquiry within 24 hours.",
        path: "/contact",
      }}
    >
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">Start your book</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              Tell us about the <em>book</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Where it is, what it needs, and when you'd like to hold it. An editor replies within 24 hours.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap contact-grid">
          <Reveal>
            {status === "sent" ? (
              <div className="sent" role="status">
                <p className="kicker">Received</p>
                <h2 className="display display--md" style={{ marginBottom: 16 }}>
                  Thank you, {form.name.split(" ")[0]}.
                </h2>
                <p className="lede">
                  Your message is with our editors. Expect a reply at <strong>{form.email}</strong> within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="c-name">Your name</label>
                    <input id="c-name" className="input" autoComplete="name" value={form.name} onChange={set("name")} aria-invalid={nameInvalid} aria-describedby={nameInvalid ? "c-name-err" : undefined} />
                    {nameInvalid && <span id="c-name-err" className="faint" style={{ color: "var(--proof)", fontSize: "0.8125rem", fontWeight: 600 }}>Please add your name.</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="c-email">Email</label>
                    <input id="c-email" className="input" type="email" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={emailInvalid} aria-describedby={emailInvalid ? "c-email-err" : undefined} />
                    {emailInvalid && <span id="c-email-err" style={{ color: "var(--proof)", fontSize: "0.8125rem", fontWeight: 600 }}>We need a valid email to reply.</span>}
                  </div>

                  <fieldset className="chips full">
                    <legend>Where is the book now? <span className="faint" style={{ fontWeight: 500 }}>(optional)</span></legend>
                    {STAGES.map((s) => (
                      <label className="chip" key={s}>
                        <input type="radio" name="stage" value={s} checked={form.stage === s} onChange={set("stage")} />
                        <span>{s}</span>
                      </label>
                    ))}
                  </fieldset>

                  <fieldset className="chips full">
                    <legend>What do you need? <span className="faint" style={{ fontWeight: 500 }}>(pick any)</span></legend>
                    {SERVICES.map((s) => (
                      <label className="chip" key={s.slug}>
                        <input type="checkbox" checked={needs.includes(s.spine)} onChange={() => toggleNeed(s.spine)} />
                        <span>{s.spine}</span>
                      </label>
                    ))}
                  </fieldset>

                  <div className="field full">
                    <label htmlFor="c-message">About your book</label>
                    <textarea
                      id="c-message"
                      className="input"
                      placeholder="Title, genre, rough length, and when you'd like it published."
                      value={form.message}
                      onChange={set("message")}
                      aria-invalid={messageInvalid}
                      aria-describedby={messageInvalid ? "c-message-err" : undefined}
                    />
                    {messageInvalid && <span id="c-message-err" style={{ color: "var(--proof)", fontSize: "0.8125rem", fontWeight: 600 }}>A sentence or two is enough to get started.</span>}
                  </div>

                  {status === "error" && (
                    <p className="form-note form-note--error full" role="alert">
                      That didn't send. Please try again, or email us directly at {CONTACT_EMAIL}.
                    </p>
                  )}

                  <div className="full">
                    <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
                      {status === "sending" ? "Sending…" : "Send to the editors"} {status !== "sending" && <Arrow />}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </Reveal>

          <Reveal as="aside" className="cloth card-cloth" delay={120} aria-label="Contact details">
            <dl className="dl">
              <div>
                <dt>Email</dt>
                <dd><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd>
              </div>
              <div>
                <dt>Studio</dt>
                <dd>Port Harcourt, Nigeria</dd>
              </div>
              <div>
                <dt>Reply time</dt>
                <dd>Within 24 hours</dd>
              </div>
              <div>
                <dt>Helpful to include</dt>
                <dd style={{ fontFamily: "var(--font-ui)", fontSize: "0.9375rem", lineHeight: 1.6, color: "var(--cloth-soft)" }}>
                  Your title and genre, the word count, and any deadline like a launch, a convocation or a conference.
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}

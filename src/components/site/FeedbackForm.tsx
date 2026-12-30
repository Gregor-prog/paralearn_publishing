"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { TextField } from "@/components/ui/fields";
import { sendContactEmail } from "@/lib/emailjs";
import {
  ASPECTS,
  checkFeedback,
  EMPTY_FEEDBACK,
  feedbackMessage,
  LIKELIHOOD,
  OTHER_SERVICE,
  RATINGS,
  replyAddress,
  RESPONDENTS,
  SERVICES,
  SHORT_MAX,
  STATUSES,
  TEXT_MAX,
  type Feedback,
  type FeedbackErrors,
} from "@/lib/feedback";
import { CONTACT_EMAIL } from "@/lib/site";

const newReference = () => {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "FB-" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => letters[n % letters.length]).join("");
};

function Choices({ name, legend, options, value, onChange, optional, error }: { name: string; legend: string; options: readonly string[]; value: string; onChange: (v: string) => void; optional?: boolean; error?: string }) {
  return (
    <fieldset className="chips" aria-describedby={error ? `${name}-err` : undefined}>
      <legend>
        {legend} {optional && <span className="faint" style={{ fontWeight: 500 }}>(optional)</span>}
      </legend>
      {options.map((o) => (
        <label className="chip" key={o}>
          <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} data-invalid={error ? true : undefined} />
          <span>{o}</span>
        </label>
      ))}
      {error && <p id={`${name}-err`} className="field-error" style={{ flexBasis: "100%", margin: 0 }}>{error}</p>}
    </fieldset>
  );
}

function LongText({ id, label, help, value, onChange }: { id: string; label: string; help?: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} <span>(optional)</span>
      </label>
      {help && <p id={`${id}-help`} className="field-help">{help}</p>}
      <textarea id={id} className="input" style={{ minHeight: 120 }} maxLength={TEXT_MAX} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={help ? `${id}-help` : undefined} />
    </div>
  );
}

export default function FeedbackForm() {
  const [form, setForm] = useState<Feedback>(EMPTY_FEEDBACK);
  const [errors, setErrors] = useState<FeedbackErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState<string | null>(null);
  const reference = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "sent") thanks.current?.focus();
  }, [status]);

  const set = (patch: Partial<Feedback>, clears?: keyof FeedbackErrors) => {
    setForm((f) => ({ ...f, ...patch }));
    if (clears) setErrors((e) => ({ ...e, [clears]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    setFailure(null);
    const found = checkFeedback(form);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')?.focus());
      return;
    }
    // Kept for every retry, so the team can spot a response that arrived twice.
    reference.current ??= newReference();
    setStatus("sending");
    try {
      // A field people can't see. Only bots fill it in; let them think it worked.
      if (!trap.current?.value) {
        // Without an email address to reply to, replies go to our own inbox.
        await sendContactEmail(`Customer feedback 2026 (${form.service})`, replyAddress(form) ?? CONTACT_EMAIL, feedbackMessage(form, reference.current));
      }
      return setStatus("sent");
    } catch (err) {
      console.warn("Feedback not sent", err);
      setFailure(`We couldn't send your feedback just now. Your answers are still here, so please try again, or email ${CONTACT_EMAIL}.`);
    }
    setStatus("idle");
  };

  if (status === "sent") {
    return (
      <div className="sent">
        <p className="kicker">Received</p>
        <h2 ref={thanks} tabIndex={-1} className="display display--md" style={{ marginBottom: 16, outline: "none" }}>
          Thank you for your feedback.
        </h2>
        <p className="lede">
          Our team has your answers and will use them to improve our services in 2027.
          {form.contactMe && " We'll contact you using the details you gave."}
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="feedback" aria-label="2026 customer feedback">
      <section aria-labelledby="fb-about">
        <h2 id="fb-about" className="display display--sm">About your experience</h2>
        <Choices name="service" legend="Which service are you reviewing? Choose one." options={SERVICES} value={form.service} onChange={(service) => set({ service }, "service")} error={errors.service} />
        {form.service === OTHER_SERVICE && (
          <TextField label="Which service was it?" optional maxLength={SHORT_MAX} value={form.otherService} onChange={(e) => set({ otherService: e.target.value })} />
        )}
        <Choices name="respondent" legend="Who are you responding for?" optional options={RESPONDENTS} value={form.respondent} onChange={(respondent) => set({ respondent })} />
        <Choices name="status" legend="What is the status of the service you are reviewing?" optional options={STATUSES} value={form.status} onChange={(s) => set({ status: s })} />
      </section>

      <section aria-labelledby="fb-rate">
        <h2 id="fb-rate" className="display display--sm">Rate your experience</h2>
        <div>
          <p className="feedback__ask">How satisfied were you with each part of the service?</p>
          <p className="field-help">1 is very dissatisfied, 3 is neutral and 5 is very satisfied. Choose N/A if you can&apos;t rate something.</p>
        </div>
        <div>
          {ASPECTS.map(({ key, label }) => {
            const error = key === "overall" ? errors.overall : undefined;
            return (
              <fieldset key={key} className="rating" aria-describedby={error ? "overall-err" : undefined}>
                <legend>
                  {label} {key !== "overall" && <span className="sr-only">(optional)</span>}
                </legend>
                <div className="scale scale--6">
                  {RATINGS.map((r) => (
                    <label key={r.value}>
                      <input type="radio" name={`rating-${key}`} value={r.value} checked={form.ratings[key] === r.value} onChange={() => set({ ratings: { ...form.ratings, [key]: r.value } }, key === "overall" ? "overall" : undefined)} data-invalid={error ? true : undefined} />
                      <span>
                        {r.value}
                        <span className="sr-only"> {r.label}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {error && <p id="overall-err" className="field-error" style={{ margin: "8px 0 0" }}>{error}</p>}
              </fieldset>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="fb-comments">
        <h2 id="fb-comments" className="display display--sm">Recommendations and comments</h2>
        <fieldset className="rating rating--wide" aria-describedby="recommend-help">
          <legend>
            How likely are you to recommend us to someone who needs similar services? <span className="faint" style={{ fontWeight: 500 }}>(optional)</span>
          </legend>
          <div className="scale scale--11">
            {LIKELIHOOD.map((n) => (
              <label key={n}>
                <input type="radio" name="recommend" value={n} checked={form.recommend === n} onChange={() => set({ recommend: n })} />
                <span>{n}</span>
              </label>
            ))}
          </div>
          <p id="recommend-help" className="field-help feedback__ends">
            <span>0 = Not at all likely</span> <span>10 = Extremely likely</span>
          </p>
        </fieldset>
        <LongText id="fb-worked" label="What worked well for you?" value={form.workedWell} onChange={(workedWell) => set({ workedWell })} />
        <LongText id="fb-improve" label="What is the one thing we should improve in 2027?" value={form.improve} onChange={(improve) => set({ improve })} />
      </section>

      <section aria-labelledby="fb-follow">
        <h2 id="fb-follow" className="display display--sm">Optional follow-up</h2>
        <label className="check">
          <input type="checkbox" checked={form.contactMe} onChange={(e) => set({ contactMe: e.target.checked }, "contact")} />
          <span>Please contact me about my feedback.</span>
        </label>
        <TextField label="Email address or phone number" optional={!form.contactMe} autoComplete="email" maxLength={SHORT_MAX} value={form.contact} onChange={(e) => set({ contact: e.target.value }, "contact")} error={errors.contact} />
      </section>

      <section aria-labelledby="fb-review">
        <h2 id="fb-review" className="display display--sm">Optional public review</h2>
        <LongText id="fb-review-text" label="Your review" help="If you'd like to leave a review, please leave out names and confidential details." value={form.review} onChange={(review) => set({ review })} />
        <label className="check">
          <input type="checkbox" checked={form.mayPublish} onChange={(e) => set({ mayPublish: e.target.checked })} />
          <span>You may publish the review above without my name or organisation on your website and social media.</span>
        </label>
      </section>

      <div className="sr-only" aria-hidden="true">
        <label>
          Website
          <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {failure && <p className="form-note form-note--error" role="alert">{failure}</p>}
      <div>
        <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send feedback"} {status !== "sending" && <Arrow />}
        </button>
      </div>
    </form>
  );
}

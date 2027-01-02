"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { Loading } from "@/components/ui/bits";
import { DIVISIONS } from "@/data/catalogue";
import { api } from "@/lib/api/endpoints";
import { ApiError, errorMessage, loginUrl } from "@/lib/api/client";
import type { Attachment, Declarations, FormSchema, RequestDetail, ServiceWithForm, User } from "@/lib/api/types";
import { formatBytes, isoToLagosDate, lagosDateToIso, todayInLagos } from "@/lib/format";
import { PRICING_NOTE, priceLabel } from "@/lib/pricing";
import { tellTeamAboutRequest } from "@/lib/team-email";
import DynamicField, { displayAnswer, validateField, type Answers } from "./DynamicField";

const STORE_KEY = "pp_request_in_progress";
const MAX_BYTES = 25 * 1024 * 1024;
const ACCEPT = [".pdf", ".docx", ".doc", ".xlsx", ".xls", ".csv", ".sav", ".dta", ".txt", ".zip", ".png", ".jpg", ".jpeg"];

type DeclKey = keyof Declarations;

interface WizardState {
  v: 1;
  serviceSlug: string;
  title: string;
  deadline: string; // YYYY-MM-DD in Lagos
  answers: Answers;
  declarations: Record<DeclKey, boolean>;
  marketingOptIn: boolean;
  step: number;
  furthest: number;
  draftId: string | null;
  /** The draft's version as last read, so an older tab can't save over a newer one. */
  draftVersion?: number;
  /** Identifies this submission: if the reply is lost, trying again doesn't make a second request. */
  submitKey?: string;
  uploaded: Pick<Attachment, "id" | "fileName" | "sizeBytes">[];
}

const EMPTY: WizardState = {
  v: 1,
  serviceSlug: "",
  title: "",
  deadline: "",
  answers: {},
  declarations: { privacy: false, terms: false, authority: false, integrity: false },
  marketingOptIn: false,
  step: 0,
  furthest: 0,
  draftId: null,
  uploaded: [],
};

const DECLARATIONS: { key: DeclKey; label: React.ReactNode }[] = [
  { key: "privacy", label: <>I have read the <Link href="/policies/privacy" target="_blank">privacy notice</Link> and understand how my information and documents will be used.</> },
  { key: "terms", label: <>I accept the <Link href="/policies/terms" target="_blank">platform terms of use</Link>.</> },
  { key: "authority", label: <>I have the right to share the documents and data I upload, and consent from anyone they concern where that is needed.</> },
  { key: "integrity", label: <>I accept the <Link href="/policies/integrity" target="_blank">academic integrity policy</Link>. I won&apos;t submit work produced by Parakletus as my own assessed work.</> },
];

function readStore(): WizardState | null {
  try {
    const raw = window.sessionStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WizardState;
    return parsed.v === 1 ? { ...EMPTY, ...parsed } : null;
  } catch {
    return null;
  }
}

function writeStore(s: WizardState) {
  try {
    window.sessionStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    /* private mode or full: the form still works in memory */
  }
}

function newKey(): string {
  return Array.from(window.crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
}

function saveError(err: unknown): string {
  // Reloading would only bring this tab's older copy back, so send them to the saved one.
  if (err instanceof ApiError && err.code === "STALE_VERSION")
    return "This draft was changed in another tab or on another device. Open it again from Requests in your portal to get the latest version.";
  return errorMessage(err);
}

export function clearStoredRequest() {
  try {
    window.sessionStorage.removeItem(STORE_KEY);
  } catch {
    /* ignore */
  }
}

export default function RequestWizard({ catalogue }: { catalogue: ServiceWithForm[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const [state, setState] = useState<WizardState | null>(null);
  const [replaced, setReplaced] = useState<WizardState | null>(null);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [schemas, setSchemas] = useState<Record<string, FormSchema>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<null | "save" | "submit" | "upload">(null);
  const [note, setNote] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [submitted, setSubmitted] = useState<RequestDetail | null>(null);
  const [sentEarlier, setSentEarlier] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const firstRender = useRef(true);

  // ----- bootstrapping: session, stored answers, ?service=, ?draft= -----
  useEffect(() => {
    let live = true;
    const draftId = params.get("draft");
    const serviceParam = params.get("service");
    const resume = params.get("resume") === "1";

    api.auth.me("optional").then(
      ({ user }) => live && setUser(user),
      () => live && setUser(null),
    );

    const stored = readStore();

    if (draftId) {
      api.requests.get(draftId).then(
        (r) => {
          if (!live) return;
          if (r.status !== "draft") {
            setLoadError(`${r.reference} has already been submitted. You can follow it in your portal.`);
            return;
          }
          setState({
            ...EMPTY,
            serviceSlug: r.service.slug,
            title: r.title,
            deadline: isoToLagosDate(r.deadline),
            answers: r.answers ?? {},
            draftId: r.id,
            draftVersion: r.version,
            uploaded: r.attachments.map((a) => ({ id: a.id, fileName: a.fileName, sizeBytes: a.sizeBytes })),
            step: 1,
            furthest: 99,
          });
        },
        (err) => live && setLoadError(errorMessage(err)),
      );
      return () => {
        live = false;
      };
    }

    const fromParam = serviceParam && catalogue.some((s) => s.slug === serviceParam) ? serviceParam : null;
    queueMicrotask(() => {
      if (!live) return;
      if (stored && (resume || !fromParam || stored.serviceSlug === fromParam)) {
        setState(stored);
      } else if (fromParam) {
        if (stored && stored.serviceSlug) setReplaced(stored);
        setState({ ...EMPTY, serviceSlug: fromParam, step: 1, furthest: 1 });
      } else {
        setState(EMPTY);
      }
    });
    return () => {
      live = false;
    };
    // Bootstrapping runs once; later URL changes are made by the wizard itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep answers in sessionStorage so nothing is lost on sign-in or reload.
  useEffect(() => {
    if (state && !submitted) writeStore(state);
  }, [state, submitted]);

  const service = useMemo(() => catalogue.find((s) => s.slug === state?.serviceSlug), [catalogue, state?.serviceSlug]);

  // Prefer the live formSchema from the API; fall back to the static catalogue copy.
  useEffect(() => {
    const slug = service?.slug;
    if (!slug || schemas[slug]) return;
    let live = true;
    api.services.get(slug).then(
      (s) => live && s.formSchema?.steps?.length && setSchemas((m) => ({ ...m, [slug]: s.formSchema })),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [service?.slug, schemas]);

  const schema = service ? schemas[service.slug] ?? service.formSchema : null;

  const steps = useMemo(() => {
    const list: { id: string; title: string; description?: string }[] = [
      { id: "service", title: "Service" },
      { id: "project", title: "Title & deadline" },
    ];
    for (const s of schema?.steps ?? []) list.push({ id: `schema:${s.id}`, title: s.title, description: s.description });
    // Declarations come before documents: the privacy notice and terms are accepted before anything is uploaded
    // (workflow step 3), and the server only creates a request, even a draft, once they are accepted.
    list.push({ id: "declarations", title: "Declarations" }, { id: "documents", title: "Documents" }, { id: "review", title: "Review & submit" });
    return list;
  }, [schema]);

  const stepIndex = state ? Math.min(state.step, steps.length - 1) : 0;
  const current = steps[stepIndex];

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [stepIndex]);

  const update = useCallback((patch: Partial<WizardState> | ((s: WizardState) => Partial<WizardState>)) => {
    setState((s) => (s ? { ...s, ...(typeof patch === "function" ? patch(s) : patch) } : s));
  }, []);

  const clearError = (name: string) =>
    setErrors((e) => {
      if (!e[name]) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });

  const setAnswer = (name: string, value: unknown) => {
    update((s) => ({ answers: { ...s.answers, [name]: value } }));
    clearError(name);
  };

  // ----- validation -----
  const validateStep = (id: string, s: WizardState): Record<string, string> => {
    const e: Record<string, string> = {};
    if (id === "service" && !s.serviceSlug) e.serviceSlug = "Choose the service you need.";
    if (id === "project") {
      if (!s.title.trim()) e.title = "Give your request a short title.";
      else if (s.title.trim().length > 160) e.title = "Keep the title under 160 characters.";
      if (s.deadline && s.deadline < todayInLagos()) e.deadline = "The deadline can't be in the past.";
    }
    if (id.startsWith("schema:")) {
      const step = schema?.steps.find((x) => `schema:${x.id}` === id);
      for (const f of step?.fields ?? []) {
        const msg = validateField(f, s.answers[f.name]);
        if (msg) e[f.name] = msg;
      }
    }
    if (id === "declarations") {
      for (const d of DECLARATIONS) if (!s.declarations[d.key]) e[`decl_${d.key}`] = "Required before you can submit.";
    }
    return e;
  };

  const goTo = (i: number) => {
    setErrors({});
    setNote(null);
    update((s) => ({ step: i, furthest: Math.max(s.furthest, i) }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    if (!state) return;
    const e = validateStep(current.id, state);
    setErrors(e);
    if (Object.keys(e).length) {
      setNote({ kind: "error", text: "Please fix the highlighted answers." });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    goTo(stepIndex + 1);
  };

  const firstInvalidStep = (s: WizardState): number => {
    for (let i = 0; i < steps.length - 1; i++) {
      if (Object.keys(validateStep(steps[i].id, s)).length) return i;
    }
    return -1;
  };

  // ----- persistence to the account -----
  const sendToLogin = () => {
    if (state) writeStore({ ...state });
    window.location.assign(loginUrl("/request?resume=1"));
  };

  const allDeclared = (s: WizardState) => DECLARATIONS.every((d) => s.declarations[d.key]);

  const ensureDraft = async (s: WizardState): Promise<string> => {
    const payload = {
      title: s.title.trim() || service?.name || "Untitled request",
      answers: s.answers,
      deadline: s.deadline ? lagosDateToIso(s.deadline) : undefined,
    };
    if (s.draftId) {
      const saved = await api.requests.update(s.draftId, { ...payload, deadline: payload.deadline ?? null, version: s.draftVersion });
      update({ draftVersion: saved.version });
      return s.draftId;
    }
    if (!allDeclared(s)) {
      goTo(steps.findIndex((x) => x.id === "declarations"));
      throw new Error("Please accept the declarations first. They're needed before we can store your request or files.");
    }
    const created = await api.requests.create({
      serviceSlug: s.serviceSlug,
      ...payload,
      declarations: s.declarations as unknown as Declarations,
      marketingOptIn: s.marketingOptIn,
      submit: false,
    });
    update({ draftId: created.id, draftVersion: created.version });
    return created.id;
  };

  const saveDraft = async () => {
    if (!state) return;
    if (!user) {
      setNote({ kind: "info", text: "Saved in this browser tab. Sign in to keep the draft in your account and come back to it anywhere." });
      return;
    }
    if (!state.draftId && !allDeclared(state)) {
      setNote({ kind: "info", text: "Saved in this browser tab. Accept the declarations to save the draft to your account." });
      return;
    }
    setBusy("save");
    setNote(null);
    try {
      await ensureDraft(state);
      const t = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" }).format(new Date());
      setNote({ kind: "ok", text: `Draft saved to your account at ${t}. Find it under Requests in your portal.` });
    } catch (err) {
      setNote({ kind: "error", text: saveError(err) });
    } finally {
      setBusy(null);
    }
  };

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length || !state) return;
    const bad = files.find((f) => f.size > MAX_BYTES || !ACCEPT.includes(`.${f.name.split(".").pop()?.toLowerCase()}`));
    if (bad) {
      setNote({ kind: "error", text: bad.size > MAX_BYTES ? `${bad.name} is larger than 25 MB.` : `${bad.name} isn't an accepted file type.` });
      return;
    }
    setBusy("upload");
    setNote(null);
    try {
      const id = await ensureDraft(state);
      const added: WizardState["uploaded"] = [];
      for (const f of files) {
        const a = await api.requests.upload(id, f, "brief");
        added.push({ id: a.id, fileName: a.fileName, sizeBytes: a.sizeBytes });
      }
      update((s) => ({ uploaded: [...s.uploaded, ...added], draftId: id }));
      setNote({ kind: "ok", text: `${added.length === 1 ? "File" : `${added.length} files`} uploaded. We scan every file before anyone opens it.` });
    } catch (err) {
      setNote({ kind: "error", text: saveError(err) });
    } finally {
      setBusy(null);
    }
  };

  const received = (r: RequestDetail) => {
    clearStoredRequest();
    setSubmitted(r);
    tellTeamAboutRequest({ id: r.id, reference: r.reference, service: r.service.name, name: r.client.name, email: r.client.email });
  };

  const submit = async () => {
    if (!state) return;
    const bad = firstInvalidStep(state);
    if (bad >= 0) {
      goTo(bad);
      setErrors(validateStep(steps[bad].id, state));
      setNote({ kind: "error", text: `Something on “${steps[bad].title}” needs your attention.` });
      return;
    }
    if (!user) {
      sendToLogin();
      return;
    }
    setBusy("submit");
    setNote(null);
    try {
      const declarations: Declarations = { privacy: true, terms: true, authority: true, integrity: true };
      let result: RequestDetail;
      if (state.draftId) {
        const saved = await api.requests.update(state.draftId, {
          title: state.title.trim(),
          answers: state.answers,
          deadline: state.deadline ? lagosDateToIso(state.deadline) : null,
          version: state.draftVersion,
        });
        update({ draftVersion: saved.version });
        result = await api.requests.submit(state.draftId);
      } else {
        const submitKey = state.submitKey ?? newKey();
        update({ submitKey });
        result = await api.requests.create({
          submitKey,
          serviceSlug: state.serviceSlug,
          title: state.title.trim(),
          answers: state.answers,
          deadline: state.deadline ? lagosDateToIso(state.deadline) : undefined,
          declarations,
          marketingOptIn: state.marketingOptIn,
          submit: true,
        });
      }
      received(result);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return; // redirected to sign in; answers are stored
      if (err instanceof ApiError && err.code === "NOT_DRAFT" && state.draftId) {
        // An earlier try went through, but its answer never reached this page.
        const sent = await api.requests.get(state.draftId).catch(() => null);
        if (sent) {
          setSentEarlier(true);
          received(sent);
          return;
        }
      }
      setNote({ kind: "error", text: saveError(err) });
    } finally {
      setBusy(null);
    }
  };

  const startOver = () => {
    if (!window.confirm("Clear this form and start a new request?")) return;
    clearStoredRequest();
    setReplaced(null);
    setErrors({});
    setNote(null);
    setState({ ...EMPTY });
    router.replace("/request", { scroll: false });
  };

  // ----- render -----
  if (loadError) {
    return (
      <div className="wrap">
        <p className="form-note form-note--error" role="alert" style={{ marginBottom: 20 }}>
          {loadError}
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/portal/requests" className="btn btn--primary">
            Go to my requests <Arrow />
          </Link>
          <Link href="/request" className="btn btn--ghost">
            Start a new request
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="wrap" role="status">
        <div className="sent" style={{ maxWidth: 720 }}>
          <p className="kicker">Request received</p>
          <h2 className="display display--md" style={{ marginBottom: 16 }}>
            Thank you. Your reference is <span className="money">{submitted.reference}</span>.
          </h2>
          <p className="lede" style={{ marginBottom: 28 }}>
            A consultant will review your brief and reply in your portal, usually within two business days. You&apos;ll get a
            written quotation before any work or payment.
          </p>
          {sentEarlier && (
            <p className="form-note form-note--info" style={{ display: "block", marginBottom: 28 }}>
              We had already received this request. If you changed anything since, it isn&apos;t included: send us a message from the request page.
            </p>
          )}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href={`/portal/requests/${submitted.id}`} className="btn btn--primary">
              Track this request <Arrow />
            </Link>
            <Link href="/portal" className="btn btn--ghost">
              Go to my portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="wrap">
        <Loading lines={5} label="Loading the form" />
      </div>
    );
  }

  const isLast = current.id === "review";
  const schemaStep = current.id.startsWith("schema:") ? schema?.steps.find((s) => `schema:${s.id}` === current.id) : null;
  const allFields = schema?.steps.flatMap((s) => s.fields) ?? [];

  return (
    <div className="wrap wizard">
      <nav className="steps-nav" aria-label="Request steps">
        <ol>
          {steps.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                disabled={i > state.furthest || (i > 0 && !state.serviceSlug)}
                aria-current={i === stepIndex ? "step" : undefined}
                data-done={i < stepIndex || i <= state.furthest ? "true" : undefined}
              >
                {s.title}
              </button>
            </li>
          ))}
        </ol>
        {service && (
          <p className="faint" style={{ fontSize: "0.8125rem", marginTop: 16 }}>
            {service.name}
            <br />
            {priceLabel(service)}
          </p>
        )}
      </nav>

      <section className="wizard__step" aria-labelledby="step-title">
        <p className="steps-mobile">
          Step {stepIndex + 1} of {steps.length}
          {service ? ` · ${service.name}` : ""}
        </p>
        <h2 id="step-title" ref={headingRef} tabIndex={-1} style={{ outline: "none" }}>
          {current.id === "service" ? "What do you need?" : current.title}
        </h2>

        {replaced && stepIndex <= 1 && (
          <div className="form-note form-note--info" style={{ display: "block", marginBottom: 20, maxWidth: 640 }}>
            You had an unsent request for another service in this tab.{" "}
            <button
              type="button"
              className="text-link"
              style={{ border: 0, background: "none", padding: 0, font: "inherit", cursor: "pointer" }}
              onClick={() => {
                setState(replaced);
                setReplaced(null);
              }}
            >
              Go back to it
            </button>
          </div>
        )}

        {/* Step: service */}
        {current.id === "service" && (
          <>
            <p className="muted">Pick the closest match. You can explain the details next, and we&apos;ll adjust the scope in your quotation.</p>
            <div role="radiogroup" aria-label="Services" aria-describedby={errors.serviceSlug ? "svc-err" : undefined}>
              {DIVISIONS.map((d) => {
                const list = catalogue.filter((s) => s.division === d.slug);
                if (!list.length) return null;
                return (
                  <div className="choice-group" key={d.slug}>
                    <h3>{d.name}</h3>
                    <div className="choices">
                      {list.map((s) => (
                        <label className="choice" key={s.slug}>
                          <input
                            type="radio"
                            name="service"
                            value={s.slug}
                            checked={state.serviceSlug === s.slug}
                            onChange={() => {
                              update((st) => ({ serviceSlug: s.slug, furthest: st.serviceSlug === s.slug ? st.furthest : 0 }));
                              setErrors({});
                            }}
                          />
                          <strong>{s.name}</strong>
                          <span>{priceLabel(s)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {errors.serviceSlug && (
              <span id="svc-err" className="field-error">
                {errors.serviceSlug}
              </span>
            )}
          </>
        )}

        {/* Step: project basics */}
        {current.id === "project" && service && (
          <>
            <p className="muted">{service.summary}</p>
            <div className="wizard__fields">
              <div className="field">
                <label htmlFor="r-title">Project title</label>
                <input
                  id="r-title"
                  className="input"
                  value={state.title}
                  maxLength={200}
                  placeholder={`e.g. ${service.division === "publishing" ? "Publishing my first novel" : "Chapter four analysis for my MSc thesis"}`}
                  onChange={(e) => {
                    update({ title: e.target.value });
                    clearError("title");
                  }}
                  aria-invalid={errors.title ? true : undefined}
                  aria-describedby={`r-title-help${errors.title ? " r-title-err" : ""}`}
                />
                <p id="r-title-help" className="field-help">
                  A short name you&apos;ll recognise in your portal.
                </p>
                {errors.title && (
                  <span id="r-title-err" className="field-error">
                    {errors.title}
                  </span>
                )}
              </div>
              <div className="field">
                <label htmlFor="r-deadline">
                  Deadline <span>(optional)</span>
                </label>
                <input
                  id="r-deadline"
                  className="input"
                  type="date"
                  min={todayInLagos()}
                  value={state.deadline}
                  onChange={(e) => {
                    update({ deadline: e.target.value });
                    clearError("deadline");
                  }}
                  aria-invalid={errors.deadline ? true : undefined}
                  aria-describedby={`r-deadline-help${errors.deadline ? " r-deadline-err" : ""}`}
                />
                <p id="r-deadline-help" className="field-help">
                  A submission date, launch or conference. We&apos;ll tell you honestly if it&apos;s too tight.
                </p>
                {errors.deadline && (
                  <span id="r-deadline-err" className="field-error">
                    {errors.deadline}
                  </span>
                )}
              </div>
            </div>
          </>
        )}

        {/* Steps from the service's formSchema */}
        {schemaStep && (
          <>
            {schemaStep.description && <p className="muted">{schemaStep.description}</p>}
            <div className="wizard__fields" style={{ marginTop: schemaStep.description ? 0 : 20 }}>
              {schemaStep.fields.map((f) => (
                <DynamicField key={f.name} field={f} value={state.answers[f.name]} error={errors[f.name] ?? null} onChange={(v) => setAnswer(f.name, v)} />
              ))}
            </div>
          </>
        )}

        {/* Step: documents */}
        {current.id === "documents" && (
          <>
            <p className="muted">
              Attach anything that helps us scope the work: a draft, a dataset, a questionnaire or guidelines. Up to 25 MB each.
              Documents are optional; you can also add them later from your portal.
            </p>
            {user === undefined ? (
              <Loading lines={2} />
            ) : user ? (
              <div style={{ maxWidth: 640 }}>
                {state.uploaded.length > 0 && (
                  <ul className="files" aria-label="Uploaded documents">
                    {state.uploaded.map((f) => (
                      <li key={f.id}>
                        <span>
                          <span className="files__name">{f.fileName}</span>
                          <span className="files__meta"> · {formatBytes(f.sizeBytes)}</span>
                        </span>
                        <span className="badge badge--neutral">Uploaded</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="dropzone">
                  <label htmlFor="r-files" style={{ fontWeight: 700 }}>
                    Add documents
                  </label>
                  <input ref={fileRef} id="r-files" type="file" multiple accept={ACCEPT.join(",")} onChange={onFiles} disabled={busy === "upload"} style={{ maxWidth: "100%" }} />
                  <p className="field-help">PDF, Word, Excel, CSV, SPSS (.sav), Stata (.dta), text, ZIP, PNG or JPG.</p>
                  {busy === "upload" && <p className="field-help" role="status">Uploading…</p>}
                </div>
                <p className="field-help" style={{ marginTop: 10 }}>
                  Uploading saves this request as a draft in your account.
                </p>
              </div>
            ) : (
              <div className="form-note form-note--info" style={{ display: "block", maxWidth: 640 }}>
                <strong>Sign in to attach documents.</strong> Files are stored against your account so only you and the team on your
                project can open them. Your answers so far are kept in this tab.
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
                  <button type="button" className="btn btn--primary" onClick={sendToLogin}>
                    Sign in
                  </button>
                  <Link href={`/register?next=${encodeURIComponent("/request?resume=1")}`} className="btn btn--ghost" onClick={() => writeStore(state)}>
                    Create an account
                  </Link>
                </div>
                <p style={{ margin: "12px 0 0" }}>Or skip this step and add documents later.</p>
              </div>
            )}
          </>
        )}

        {/* Step: declarations */}
        {current.id === "declarations" && (
          <>
            <p className="muted">Four confirmations we need for every request. Marketing emails are separate and optional.</p>
            <fieldset className="checks" style={{ maxWidth: 680 }}>
              <legend>Required</legend>
              {DECLARATIONS.map((d) => (
                <div key={d.key}>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={state.declarations[d.key]}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        update((s) => ({ declarations: { ...s.declarations, [d.key]: checked } }));
                        setErrors((x) => {
                          const n = { ...x };
                          delete n[`decl_${d.key}`];
                          return n;
                        });
                      }}
                      aria-invalid={errors[`decl_${d.key}`] ? true : undefined}
                      aria-describedby={errors[`decl_${d.key}`] ? `decl-${d.key}-err` : undefined}
                    />
                    <span>{d.label}</span>
                  </label>
                  {errors[`decl_${d.key}`] && (
                    <span id={`decl-${d.key}-err`} className="field-error">
                      {errors[`decl_${d.key}`]}
                    </span>
                  )}
                </div>
              ))}
            </fieldset>
            <fieldset className="checks" style={{ maxWidth: 680, marginTop: 28 }}>
              <legend>Optional</legend>
              <label className="check">
                <input type="checkbox" checked={state.marketingOptIn} onChange={(e) => update({ marketingOptIn: e.target.checked })} />
                <span>
                  Send me occasional emails about workshops, new services and publishing advice.
                  <small>You can unsubscribe at any time. This doesn&apos;t affect your request.</small>
                </span>
              </label>
            </fieldset>
          </>
        )}

        {/* Step: review */}
        {current.id === "review" && service && (
          <>
            <p className="muted">
              Check your answers. When you submit, a consultant reviews the brief and sends a written quotation. {PRICING_NOTE}
            </p>
            <div className="review">
              <section>
                <h3>
                  Service
                  <button type="button" onClick={() => goTo(0)}>
                    Change<span className="sr-only"> service</span>
                  </button>
                </h3>
                <dl className="kv">
                  <div>
                    <dt>Service</dt>
                    <dd>{service.name}</dd>
                  </div>
                  <div>
                    <dt>Pricing</dt>
                    <dd>{priceLabel(service)}</dd>
                  </div>
                </dl>
              </section>
              <section>
                <h3>
                  Title &amp; deadline
                  <button type="button" onClick={() => goTo(1)}>
                    Edit<span className="sr-only"> project details</span>
                  </button>
                </h3>
                <dl className="kv">
                  <div>
                    <dt>Title</dt>
                    <dd>{state.title || "—"}</dd>
                  </div>
                  <div>
                    <dt>Deadline</dt>
                    <dd>{state.deadline ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${state.deadline}T12:00:00Z`)) : "None given"}</dd>
                  </div>
                </dl>
              </section>
              {(schema?.steps ?? []).map((s) => (
                <section key={s.id}>
                  <h3>
                    {s.title}
                    <button type="button" onClick={() => goTo(steps.findIndex((x) => x.id === `schema:${s.id}`))}>
                      Edit<span className="sr-only"> {s.title}</span>
                    </button>
                  </h3>
                  <dl className="kv">
                    {s.fields
                      .filter((f) => f.type !== "file")
                      .map((f) => (
                        <div key={f.name}>
                          <dt>{f.label}</dt>
                          <dd>{displayAnswer(allFields.find((x) => x.name === f.name), state.answers[f.name])}</dd>
                        </div>
                      ))}
                  </dl>
                </section>
              ))}
              <section>
                <h3>
                  Documents
                  <button type="button" onClick={() => goTo(steps.findIndex((x) => x.id === "documents"))}>
                    {state.uploaded.length ? "Add more" : "Add"}
                    <span className="sr-only"> documents</span>
                  </button>
                </h3>
                <p className="muted" style={{ margin: 0 }}>
                  {state.uploaded.length ? state.uploaded.map((f) => f.fileName).join(", ") : "None attached. You can add documents later."}
                </p>
              </section>
              <section>
                <h3>
                  Declarations
                  <button type="button" onClick={() => goTo(steps.findIndex((x) => x.id === "declarations"))}>
                    Edit<span className="sr-only"> declarations</span>
                  </button>
                </h3>
                <p className="muted" style={{ margin: 0 }}>
                  {Object.values(state.declarations).every(Boolean) ? "All four confirmed." : "Not all confirmed yet."}
                  {state.marketingOptIn ? " Marketing emails: yes." : " Marketing emails: no."}
                </p>
              </section>
              {user === null && (
                <p className="form-note form-note--info" style={{ display: "block" }}>
                  You&apos;ll be asked to sign in or create an account to submit. Your answers stay in this tab and come with you.
                </p>
              )}
            </div>
          </>
        )}

        {note && (
          <p className={`form-note form-note--${note.kind}`} role={note.kind === "error" ? "alert" : "status"} style={{ marginTop: 24, maxWidth: 640 }}>
            {note.text}
          </p>
        )}

        <div className="wizard__nav">
          <div>
            {stepIndex > 0 && (
              <button type="button" className="btn btn--ghost" onClick={() => goTo(stepIndex - 1)} disabled={!!busy}>
                Back
              </button>
            )}
            {state.serviceSlug && stepIndex > 0 && (
              <button type="button" className="btn btn--ghost" onClick={saveDraft} disabled={!!busy}>
                {busy === "save" ? "Saving…" : "Save draft"}
              </button>
            )}
          </div>
          <div>
            {isLast ? (
              <button type="button" className="btn btn--primary" onClick={submit} disabled={!!busy}>
                {busy === "submit" ? "Submitting…" : user ? "Submit request" : "Sign in to submit"} {!busy && <Arrow />}
              </button>
            ) : (
              <button type="button" className="btn btn--primary" onClick={next} disabled={!!busy}>
                Continue <Arrow />
              </button>
            )}
          </div>
        </div>
        <p className="save-note">
          {user ? "Answers are kept in this tab as you go. Save a draft to keep them in your account." : "Answers are kept in this tab as you go."}{" "}
          {(state.serviceSlug || state.title) && (
            <button type="button" onClick={startOver} className="text-link" style={{ border: 0, background: "none", padding: 0, font: "inherit", cursor: "pointer" }}>
              Start over
            </button>
          )}
        </p>
      </section>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { displayAnswer } from "@/components/request/DynamicField";
import { getCatalogueService } from "@/data/catalogue";
import { api } from "@/lib/api/endpoints";
import type { FormField } from "@/lib/api/types";

function humanise(key: string) {
  return key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());
}

const fieldsOf = (schema: { steps: { fields: FormField[] }[] } | undefined): FormField[] => schema?.steps.flatMap((s) => s.fields) ?? [];

/**
 * The client's answers, labelled from the service's form. The live form comes from the API (the same one the
 * wizard used); the built-in catalogue is only a fallback while it loads or if the API is unavailable.
 */
export default function AnswersList({ serviceSlug, answers }: { serviceSlug: string; answers: Record<string, unknown> }) {
  const [fields, setFields] = useState<FormField[]>(() => fieldsOf(getCatalogueService(serviceSlug)?.formSchema));

  useEffect(() => {
    let live = true;
    api.services
      .get(serviceSlug)
      .then((s) => {
        if (live && s.formSchema) setFields(fieldsOf(s.formSchema));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [serviceSlug]);

  const known = fields.filter((f) => f.type !== "file" && f.name in answers);
  const extra = Object.keys(answers).filter((k) => !fields.some((f) => f.name === k));
  if (!known.length && !extra.length) return <p className="muted">No answers recorded.</p>;
  return (
    <dl className="kv">
      {known.map((f) => (
        <div key={f.name}>
          <dt>{f.label}</dt>
          <dd>{displayAnswer(f, answers[f.name])}</dd>
        </div>
      ))}
      {extra.map((k) => (
        <div key={k}>
          <dt>{humanise(k)}</dt>
          <dd>{displayAnswer(undefined, answers[k])}</dd>
        </div>
      ))}
    </dl>
  );
}

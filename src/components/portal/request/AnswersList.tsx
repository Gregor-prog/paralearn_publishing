import { displayAnswer } from "@/components/request/DynamicField";
import { getCatalogueService } from "@/data/catalogue";
import type { FormField } from "@/lib/api/types";

function humanise(key: string) {
  return key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());
}

/** The client's answers, labelled from the service's form where we know it. */
export default function AnswersList({ serviceSlug, answers }: { serviceSlug: string; answers: Record<string, unknown> }) {
  const fields: FormField[] = getCatalogueService(serviceSlug)?.formSchema.steps.flatMap((s) => s.fields) ?? [];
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

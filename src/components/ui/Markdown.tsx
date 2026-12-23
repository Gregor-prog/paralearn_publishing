import type { ReactNode } from "react";

/**
 * A deliberately small markdown renderer for policy and agreement text: `#`/`##`/`###` headings,
 * `> notes`, `- bullet` and `1. numbered` lists, paragraphs and **bold**. Lists may follow a
 * paragraph line directly. Everything is rendered as React text, so there is no HTML injection.
 */
export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] = [];

  const flush = () => {
    const k = out.length;
    if (para.length) out.push(<p key={k}>{inline(para.join(" "))}</p>);
    if (list) {
      const items = list.items.map((t, j) => <li key={j}>{inline(t)}</li>);
      out.push(
        list.ordered ? (
          <ol key={`${k}l`}>
            {items}
          </ol>
        ) : (
          <ul key={`${k}l`} className="shelf__list">
            {items}
          </ul>
        ),
      );
    }
    if (quote.length) out.push(<blockquote key={`${k}q`}>{inline(quote.join(" "))}</blockquote>);
    para = [];
    list = null;
    quote = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flush();
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      // Pages provide their own h1, so document headings start at h2.
      const level = Math.min(heading[1].length + 1, 4);
      const Tag = `h${level}` as "h2" | "h3" | "h4";
      out.push(<Tag key={out.length}>{inline(heading[2])}</Tag>);
      continue;
    }
    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      const ordered = !!numbered;
      if (para.length || quote.length || (list && list.ordered !== ordered)) flush();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
      continue;
    }
    const q = /^>\s?(.*)$/.exec(line);
    if (q) {
      if (para.length || list) flush();
      quote.push(q[1]);
      continue;
    }
    if (list || quote.length) flush();
    para.push(line.trim());
  }
  flush();
  return <>{out}</>;
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

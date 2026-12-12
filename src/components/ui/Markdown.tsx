import type { ReactNode } from "react";

/**
 * A deliberately small markdown renderer for policy text: `## headings`, `- lists`, paragraphs and
 * **bold**. Everything is rendered as React text, so there is no HTML injection.
 */
export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const out: ReactNode[] = [];
  blocks.forEach((block, i) => {
    const lines = block.split("\n").filter((l) => l.trim() !== "");
    if (!lines.length) return;
    if (lines[0].startsWith("## ")) {
      out.push(<h2 key={i}>{inline(lines[0].slice(3))}</h2>);
      if (lines.length > 1) out.push(<p key={`${i}p`}>{inline(lines.slice(1).join(" "))}</p>);
      return;
    }
    if (lines[0].startsWith("# ")) {
      out.push(<h2 key={i}>{inline(lines[0].slice(2))}</h2>);
      return;
    }
    if (lines.every((l) => /^\s*[-*] /.test(l))) {
      out.push(
        <ul key={i} className="shelf__list">
          {lines.map((l, j) => (
            <li key={j}>{inline(l.replace(/^\s*[-*] /, ""))}</li>
          ))}
        </ul>,
      );
      return;
    }
    out.push(<p key={i}>{inline(lines.join(" "))}</p>);
  });
  return <>{out}</>;
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

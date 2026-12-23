import type { Ref } from "react";
import { ean13Layout } from "@/lib/ean13";

/** Renders a scannable EAN-13 barcode as SVG. Pure black on white for print. */
export default function Barcode({
  code13,
  animate = false,
  title,
  ref,
}: {
  code13: string;
  animate?: boolean;
  title?: string;
  ref?: Ref<SVGSVGElement>;
}) {
  const g = ean13Layout(code13);
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${g.width} ${g.height}`}
      width={g.width}
      height={g.height}
      role="img"
      aria-label={title || `EAN-13 barcode for ${code13}`}
    >
      <rect x="0" y="0" width={g.width} height={g.height} fill="#FFFFFF" />
      {g.bars.map((b, i) => (
        <rect
          key={`${code13}-${i}`}
          x={b.x}
          y={b.y}
          width={b.width}
          height={b.height}
          fill="#000000"
          style={
            animate
              ? { transformOrigin: `${b.x}px ${b.y + b.height}px`, animation: `barFadeIn 420ms cubic-bezier(0.16,1,0.3,1) ${i * 6}ms both` }
              : undefined
          }
        />
      ))}
      <g fontFamily="Courier New, monospace" fontSize="16" fill="#000000">
        <text x={g.firstDigitX} y={g.textY} textAnchor="end">{code13[0]}</text>
        <text x={g.leftGroupX} y={g.textY} textAnchor="middle" letterSpacing="1">{code13.slice(1, 7)}</text>
        <text x={g.rightGroupX} y={g.textY} textAnchor="middle" letterSpacing="1">{code13.slice(7, 13)}</text>
      </g>
    </svg>
  );
}

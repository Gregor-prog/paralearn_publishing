const L_PATTERNS = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
const G_PATTERNS = ["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"];
const R_PATTERNS = ["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"];
const PARITY_TABLE: Record<number, string> = {
  0: "LLLLLL", 1: "LLGLGG", 2: "LLGGLG", 3: "LLGGGL", 4: "LGLLGG",
  5: "LGGLLG", 6: "LGGGLL", 7: "LGLGLG", 8: "LGLGGL", 9: "LGGLGL",
};

export function computeEanCheckDigit(first12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = parseInt(first12[i], 10);
    sum += i % 2 === 0 ? d : d * 3;
  }
  const mod = sum % 10;
  return mod === 0 ? 0 : 10 - mod;
}

function validateIsbn10(s: string): boolean {
  if (!/^\d{9}[\dXx]$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const c = s[i];
    const val = c.toUpperCase() === "X" ? 10 : parseInt(c, 10);
    sum += (10 - i) * val;
  }
  return sum % 11 === 0;
}

function isbn10To13(s: string): string {
  const core = "978" + s.slice(0, 9);
  return core + computeEanCheckDigit(core);
}

export interface ParsedIsbn {
  empty?: boolean;
  error?: string;
  partial?: boolean;
  code13?: string;
  from10?: boolean;
}

export function parseIsbn(raw: string): ParsedIsbn {
  const cleaned = raw.replace(/[^0-9Xx]/g, "");
  if (!cleaned) return { empty: true };
  if (cleaned.length === 10) {
    if (!validateIsbn10(cleaned)) return { error: "The ISBN-10 check digit doesn't match. Check the last digit." };
    return { code13: isbn10To13(cleaned), from10: true };
  }
  if (cleaned.length === 13) {
    if (!/^97[89]/.test(cleaned)) return { error: "A 13-digit ISBN starts with 978 or 979." };
    const check = computeEanCheckDigit(cleaned.slice(0, 12));
    if (check !== parseInt(cleaned[12], 10)) return { error: "The ISBN-13 check digit doesn't match. Check the last digit." };
    return { code13: cleaned };
  }
  return { error: `An ISBN has 10 or 13 digits. You have ${cleaned.length} so far.`, partial: true };
}

export function encodeEan13(code13: string): string {
  const digits = code13.split("").map(Number);
  const parity = PARITY_TABLE[digits[0]];
  let bits = "101";
  digits.slice(1, 7).forEach((d, i) => {
    bits += parity[i] === "L" ? L_PATTERNS[d] : G_PATTERNS[d];
  });
  bits += "01010";
  digits.slice(7, 13).forEach((d) => {
    bits += R_PATTERNS[d];
  });
  bits += "101";
  return bits;
}

/** Geometry for an EAN-13 SVG, shared by the tool and the footer colophon. */
export function ean13Layout(code13: string, { unit = 3, barHeight = 72 }: { unit?: number; barHeight?: number } = {}) {
  const bits = encodeEan13(code13);
  const GUARD_EXTRA = Math.round(barHeight * 0.14);
  const TOP_PAD = 12;
  const SIDE_QUIET = 8 * unit;
  const LEFT_PAD = 6 * unit;
  const BOTTOM_H = 26;
  const barsStartX = LEFT_PAD + SIDE_QUIET;

  const bars: { x: number; y: number; width: number; height: number }[] = [];
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === "1") {
      const isGuard = i < 3 || (i >= 45 && i < 50) || i >= 92;
      bars.push({
        x: barsStartX + i * unit,
        y: TOP_PAD,
        width: unit,
        height: barHeight + (isGuard ? GUARD_EXTRA : 0),
      });
    }
  }

  return {
    bars,
    width: LEFT_PAD + SIDE_QUIET * 2 + 95 * unit,
    height: TOP_PAD + barHeight + GUARD_EXTRA + BOTTOM_H,
    textY: TOP_PAD + barHeight + GUARD_EXTRA + 17,
    firstDigitX: barsStartX - 6,
    leftGroupX: barsStartX + 3 * unit + (42 * unit) / 2,
    rightGroupX: barsStartX + 50 * unit + (42 * unit) / 2,
  };
}

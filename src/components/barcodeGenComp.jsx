import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";

const L_PATTERNS = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
const G_PATTERNS = ["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"];
const R_PATTERNS = ["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"];
const PARITY_TABLE = {
  0: "LLLLLL", 1: "LLGLGG", 2: "LLGGLG", 3: "LLGGGL", 4: "LGLLGG",
  5: "LGGLLG", 6: "LGGGLL", 7: "LGLGLG", 8: "LGLGGL", 9: "LGGLGL"
};

function computeEanCheckDigit(first12) {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = parseInt(first12[i], 10);
    sum += (i % 2 === 0) ? d : d * 3;
  }
  const mod = sum % 10;
  return mod === 0 ? 0 : 10 - mod;
}

function validateIsbn10(s) {
  if (!/^\d{9}[\dXx]$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const c = s[i];
    const val = c.toUpperCase() === "X" ? 10 : parseInt(c, 10);
    sum += (10 - i) * val;
  }
  return sum % 11 === 0;
}

function isbn10To13(s) {
  const core = "978" + s.slice(0, 9);
  return core + computeEanCheckDigit(core);
}

function parseIsbn(raw) {
  const cleaned = raw.replace(/[^0-9Xx]/g, "");
  if (!cleaned) return { empty: true };
  if (cleaned.length === 10) {
    if (!validateIsbn10(cleaned)) return { error: "That doesn't look right — the ISBN-10 check digit doesn't match." };
    return { code13: isbn10To13(cleaned) };
  }
  if (cleaned.length === 13) {
    if (!/^97[89]/.test(cleaned)) return { error: "A 13-digit ISBN must start with 978 or 979." };
    const check = computeEanCheckDigit(cleaned.slice(0, 12));
    if (check !== parseInt(cleaned[12], 10)) return { error: "That doesn't look right — the ISBN-13 check digit doesn't match." };
    return { code13: cleaned };
  }
  return { error: `Enter a 10 or 13-digit ISBN (${cleaned.length} digit${cleaned.length === 1 ? "" : "s"} so far).` };
}

function encodeEan13(code13) {
  const digits = code13.split("").map(Number);
  const first = digits[0];
  const left = digits.slice(1, 7);
  const right = digits.slice(7, 13);
  const parity = PARITY_TABLE[first];
  let bits = "101";
  left.forEach((d, i) => { bits += parity[i] === "L" ? L_PATTERNS[d] : G_PATTERNS[d]; });
  bits += "01010";
  right.forEach((d) => { bits += R_PATTERNS[d]; });
  bits += "101";
  return bits;
}

export default function BarcodeGenComponent() {
  const [input, setInput] = useState("");
  const svgRef = useRef(null);

  const parsed = parseIsbn(input);
  const code13 = parsed.code13 || null;
  const errorMessage = parsed.error || null;
  const stateEmpty = !input.trim();

  let bars = [];
  let svgWidth = 400;
  let svgHeight = 140;
  let firstDigitX = 0;
  let leftGroupX = 0;
  let rightGroupX = 0;
  let textY = 0;

  if (code13) {
    const bits = encodeEan13(code13);
    const UNIT = 3, BAR_H = 72, GUARD_EXTRA = 10, TOP_PAD = 16, SIDE_QUIET = 24, LEFT_PAD = 20, BOTTOM_H = 26;
    const barsStartX = LEFT_PAD + SIDE_QUIET;
    bars = [];
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] === "1") {
        const isGuard = i < 3 || (i >= 45 && i < 50) || i >= 92;
        bars.push({
          x: barsStartX + i * UNIT,
          y: TOP_PAD,
          width: UNIT,
          height: BAR_H + (isGuard ? GUARD_EXTRA : 0),
          delay: bars.length * 4,
        });
      }
    }
    svgWidth = LEFT_PAD + SIDE_QUIET * 2 + 95 * UNIT;
    svgHeight = TOP_PAD + BAR_H + GUARD_EXTRA + BOTTOM_H;
    textY = TOP_PAD + BAR_H + GUARD_EXTRA + 17;
    firstDigitX = barsStartX - 6;
    leftGroupX = barsStartX + 3 * UNIT + (42 * UNIT) / 2;
    rightGroupX = barsStartX + 50 * UNIT + (42 * UNIT) / 2;
  }

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const source = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([source], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `isbn-${code13 || "barcode"}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadPng = () => {
    if (!svgRef.current) return;
    const source = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const scale = 4;
      const canvas = document.createElement("canvas");
      canvas.width = svgWidth * scale;
      canvas.height = svgHeight * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        const pngUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `isbn-${code13 || "barcode"}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(pngUrl);
      }, "image/png");
    };
    img.src = url;
  };

  return (
    <div style={{ background: "#F3EEE3", minHeight: "100vh", fontFamily: "'Manrope', sans-serif" }}>
      {/* Header section */}
      <section style={{ padding: "64px 0 40px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" }}>
            <span style={{ position: "relative", display: "inline-block", width: "20px", height: "20px", flexShrink: 0, animation: "floatSlow 5s ease-in-out infinite" }}>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(0deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(60deg)" }}></span>
              <span style={{ position: "absolute", top: "50%", left: "50%", width: "20px", height: "3.5px", background: "#4A3AEB", borderRadius: "2px", transform: "translate(-50%,-50%) rotate(120deg)" }}></span>
            </span>
            <span style={{ fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#726C60" }}>
              Free tool
            </span>
          </div>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(32px, 4.6vw, 54px)", lineHeight: 1.12, letterSpacing: "-0.01em", color: "#1A1917", margin: "0 0 24px", maxWidth: "760px" }}>
            ISBN Barcode Generator
          </h1>
          <p style={{ fontSize: "clamp(16px, 1.6vw, 19px)", color: "#726C60", maxWidth: "660px", lineHeight: 1.65, margin: 0 }}>
            Generate a print-ready, scannable barcode for your book's back cover. Enter your ISBN-10 or ISBN-13 — we validate it and build the EAN-13 barcode automatically.
          </p>
        </div>
      </section>

      {/* Tool Input & Result Section */}
      <section style={{ padding: "0 0 32px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "720px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.12)", borderRadius: "32px", padding: "clamp(24px, 4vw, 40px)", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "20px" }}>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "13px", fontWeight: 700, color: "#1A1917" }}>ISBN-10 or ISBN-13</label>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. 9781234567897 or 0-13-110362-8"
                style={{
                  padding: "16px 18px",
                  borderRadius: "16px",
                  border: "1.5px solid rgba(26,25,23,0.16)",
                  fontSize: "16px",
                  fontFamily: "'Manrope', sans-serif",
                  background: "#FCFAF6",
                  color: "#1A1917",
                  boxSizing: "border-box",
                  letterSpacing: "0.02em",
                  outline: "none",
                }}
              />
            </div>

            {stateEmpty && (
              <p style={{ margin: 0, fontSize: "14px", color: "#726C60" }}>Enter an ISBN above to generate your barcode.</p>
            )}

            {errorMessage && (
              <div style={{ padding: "14px 18px", borderRadius: "16px", background: "rgba(194,69,59,0.08)", color: "#B23A30", fontSize: "14px", fontWeight: 600 }}>
                {errorMessage}
              </div>
            )}

            {code13 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ background: "#FFFFFF", border: "1px solid rgba(26,25,23,0.14)", borderRadius: "20px", padding: "24px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg ref={svgRef} viewBox={`0 0 ${svgWidth} ${svgHeight}`} width={svgWidth} height={svgHeight} style={{ display: "block", width: "100%", maxWidth: `${svgWidth}px`, height: "auto" }}>
                    <rect x="0" y="0" width={svgWidth} height={svgHeight} fill="#FFFFFF" />
                    {bars.map((b, i) => (
                      <rect key={i} x={b.x} y={b.y} width={b.width} height={b.height} fill="#000000" style={{ opacity: 1, animation: `barFadeIn 0.35s ease-out ${b.delay}ms forwards` }} />
                    ))}
                    <g style={{ opacity: 1 }}>
                      <text x={firstDigitX} y={textY} textAnchor="end" fontFamily="Courier New, monospace" fontSize="16" fill="#000000">{code13[0]}</text>
                      <text x={leftGroupX} y={textY} textAnchor="middle" fontFamily="Courier New, monospace" fontSize="16" letterSpacing="1" fill="#000000">{code13.slice(1, 7)}</text>
                      <text x={rightGroupX} y={textY} textAnchor="middle" fontFamily="Courier New, monospace" fontSize="16" letterSpacing="1" fill="#000000">{code13.slice(7, 13)}</text>
                    </g>
                  </svg>
                </div>
                
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                  <span style={{ fontSize: "13.5px", color: "#726C60" }}>
                    ISBN-13: <strong style={{ color: "#1A1917" }}>{code13}</strong>
                  </span>
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                      onClick={downloadSvg}
                      style={{
                        padding: "12px 20px",
                        borderRadius: "100px",
                        border: "1.5px solid #1A1917",
                        background: "transparent",
                        color: "#1A1917",
                        fontWeight: 700,
                        fontSize: "13.5px",
                        cursor: "pointer",
                        fontFamily: "'Manrope', sans-serif",
                      }}
                    >
                      Download SVG
                    </button>
                    <button
                      onClick={downloadPng}
                      style={{
                        padding: "12px 20px",
                        borderRadius: "100px",
                        border: "none",
                        background: "#1A1917",
                        color: "#F3EEE3",
                        fontWeight: 700,
                        fontSize: "13.5px",
                        cursor: "pointer",
                        fontFamily: "'Manrope', sans-serif",
                      }}
                    >
                      Download PNG
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* Tips Section */}
      <section style={{ padding: "40px 0 32px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(22px, 2.8vw, 28px)", color: "#1A1917", margin: "0 0 28px" }}>Good to know</h2>
          
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "20px" }}>
            <div style={{ flex: "1 1 260px", maxWidth: "320px", boxSizing: "border-box" }}>
              <div style={{ background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.12)", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "8px", boxSizing: "border-box" }}>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "16px", color: "#1A1917" }}>Where do I get an ISBN?</span>
                <p style={{ fontSize: "13.5px", color: "#726C60", lineHeight: 1.6, margin: 0 }}>In Nigeria, ISBNs are issued by the National Library of Nigeria. Each edition — paperback, hardcover, ebook — needs its own number.</p>
              </div>
            </div>

            <div style={{ flex: "1 1 260px", maxWidth: "320px", boxSizing: "border-box" }}>
              <div style={{ background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.12)", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "8px", boxSizing: "border-box" }}>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "16px", color: "#1A1917" }}>Where does the barcode go?</span>
                <p style={{ fontSize: "13.5px", color: "#726C60", lineHeight: 1.6, margin: 0 }}>Bottom-right corner of the back cover is standard, sitting on a plain white or light background so it stays scannable.</p>
              </div>
            </div>

            <div style={{ flex: "1 1 260px", maxWidth: "320px", boxSizing: "border-box" }}>
              <div style={{ background: "#FFFFFF", border: "1.5px solid rgba(26,25,23,0.12)", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "8px", boxSizing: "border-box" }}>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "16px", color: "#1A1917" }}>Which file should I use?</span>
                <p style={{ fontSize: "13.5px", color: "#726C60", lineHeight: 1.6, margin: 0 }}>SVG stays sharp at any size for print. PNG is the easy option for quick previews or digital mockups.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: "24px 0 96px", boxSizing: "border-box" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 64px)", boxSizing: "border-box" }}>
          <div style={{ background: "#1A1917", borderRadius: "40px", padding: "clamp(32px, 5vw, 56px)", display: "flex", flexWrap: "wrap", gap: "28px", alignItems: "center", justifyContent: "space-between", boxSizing: "border-box" }}>
            <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "clamp(22px, 2.6vw, 30px)", color: "#F3EEE3", margin: 0, flex: "1 1 320px" }}>Need help getting your book print-ready?</h2>
            <Link
              to="/services"
              style={{
                flexShrink: 0,
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "16px 28px",
                borderRadius: "100px",
                background: "#F3EEE3",
                color: "#1A1917",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: "15px",
                fontFamily: "'Manrope', sans-serif",
              }}
            >
              See our services
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "24px", height: "24px", borderRadius: "50%", background: "#4A3AEB", color: "#F3EEE3", fontSize: "13px" }}>↗</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
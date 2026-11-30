import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Barcode from "./Barcode";
import { Arrow, Reveal } from "./ui";
import { ean13Layout, parseIsbn } from "../lib/ean13";

export default function BarcodeGenComponent() {
  const [input, setInput] = useState("");
  const svgRef = useRef(null);

  const parsed = parseIsbn(input);
  const code13 = parsed.code13 || null;
  // Don't shout while someone is still typing a valid-length prefix.
  const showError = parsed.error && (!parsed.partial || input.replace(/[^0-9Xx]/g, "").length > 13);
  const hint = parsed.partial && !showError ? parsed.error : null;

  const download = (type) => {
    if (!svgRef.current || !code13) return;
    // Serialize a clean copy: no animation styles in the files we hand to printers.
    const clone = svgRef.current.cloneNode(true);
    clone.querySelectorAll("[style]").forEach((el) => el.removeAttribute("style"));
    const source = new XMLSerializer().serializeToString(clone);
    const filename = `isbn-${code13}.${type}`;
    const save = (url) => {
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    };

    if (type === "svg") {
      save(URL.createObjectURL(new Blob([source], { type: "image/svg+xml" })));
      return;
    }

    const { width, height } = ean13Layout(code13);
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.onload = () => {
      const scale = 4;
      const canvas = document.createElement("canvas");
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => save(URL.createObjectURL(blob)), "image/png");
    };
    img.src = url;
  };

  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">Free tool</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              ISBN barcode <em>generator</em>
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Type your ISBN-10 or ISBN-13. We check it and build a scannable EAN-13 barcode for your back cover.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap tool">
          <div className="rise" style={{ "--delay": "240ms" }}>
            <div className="field">
              <label htmlFor="isbn">Your ISBN</label>
              <input
                id="isbn"
                className="input isbn-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                spellCheck="false"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="978-978-…"
                aria-invalid={Boolean(showError)}
                aria-describedby="isbn-status"
              />
            </div>

            <div id="isbn-status" aria-live="polite" style={{ marginTop: 14, minHeight: 52 }}>
              {parsed.empty && (
                <p className="faint" style={{ margin: 0, fontSize: "0.9375rem" }}>
                  Hyphens and spaces are fine. Try 0-13-110362-8 to see it work.
                </p>
              )}
              {hint && <p className="faint" style={{ margin: 0, fontSize: "0.9375rem" }}>{hint}</p>}
              {showError && <p className="form-note form-note--error">{parsed.error}</p>}
              {code13 && (
                <p className="form-note form-note--ok">
                  Valid. EAN-13: {code13}
                  {parsed.from10 ? " (converted from ISBN-10)" : ""}
                </p>
              )}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
              <button type="button" className="btn btn--primary" onClick={() => download("svg")} disabled={!code13}>
                Download SVG
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => download("png")} disabled={!code13}>
                Download PNG
              </button>
            </div>
            <p className="faint" style={{ fontSize: "0.8125rem", marginTop: 14 }}>
              SVG for your printer and cover designer. PNG for quick mockups.
            </p>
          </div>

          <figure className="rise" style={{ "--delay": "320ms", margin: 0 }}>
            <div className="backcover">
              <p className="backcover__blurb">
                “A back cover has three jobs: hook the reader, name the publisher, and scan at the till. We can't write the
                first one for you here, but we can do the last.”
              </p>
              <div className="backcover__label">
                {code13 ? (
                  <Barcode ref={svgRef} code13={code13} animate />
                ) : (
                  <span className="backcover__empty">Your barcode appears here</span>
                )}
              </div>
            </div>
            <figcaption className="faint" style={{ fontSize: "0.8125rem", marginTop: 12 }}>
              Preview: bottom-right of the back cover, on a white panel.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section section--deep" aria-labelledby="notes-title">
        <div className="wrap split" style={{ alignItems: "start" }}>
          <Reveal>
            <p className="kicker">Notes</p>
            <h2 id="notes-title" className="display display--md">Good to know</h2>
          </Reveal>
          <ol className="notes">
            <Reveal as="li">
              <strong>Where do I get an ISBN?</strong>
              <p>In Nigeria, ISBNs are issued by the National Library of Nigeria. Each edition (paperback, hardcover, ebook) needs its own number.</p>
            </Reveal>
            <Reveal as="li" delay={60}>
              <strong>Where does the barcode go?</strong>
              <p>The bottom-right corner of the back cover is standard, on a plain white or light panel so it stays scannable.</p>
            </Reveal>
            <Reveal as="li" delay={120}>
              <strong>Can I change its colour?</strong>
              <p>Keep it black on white. Scanners read contrast, and low-contrast colours are a common reason a barcode fails at the till.</p>
            </Reveal>
          </ol>
        </div>
      </section>

      <section className="section cta-paper" aria-labelledby="tool-cta">
        <div className="wrap cta-band">
          <Reveal>
            <h2 id="tool-cta" className="display display--lg">
              Need the rest of the <em>cover</em> too?
            </h2>
          </Reveal>
          <Reveal className="cta-band__actions" delay={120}>
            <Link to="/services#cover-design" className="btn btn--primary">
              Cover design <Arrow />
            </Link>
            <Link to="/contact" className="btn btn--ghost">
              Talk to us
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

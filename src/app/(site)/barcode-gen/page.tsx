import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/ui/Reveal";
import BarcodeTool from "@/components/site/BarcodeTool";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Free ISBN Barcode Generator",
  description:
    "Turn any ISBN-10 or ISBN-13 into a print-ready EAN-13 barcode for your book's back cover. Validated, free, and downloadable as SVG or PNG.",
  path: "/barcode-gen",
});

export default function BarcodeGenPage() {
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
        <BarcodeTool />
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
            <Link href="/services#cover-design" className="btn btn--primary">
              Cover design <Arrow />
            </Link>
            <Link href="/contact" className="btn btn--ghost">
              Talk to us
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

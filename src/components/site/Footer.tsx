import Link from "next/link";
import Barcode from "./Barcode";
import NewsletterForm from "./NewsletterForm";
import { CONTACT_EMAIL } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer cloth">
      <div className="wrap">
        <div className="footer__top">
          <div>
            <p className="kicker">Notes from the press</p>
            <h2 className="display display--md" style={{ maxWidth: "16ch", marginBottom: 20 }}>
              Writing and publishing advice, a few times a year.
            </h2>
            <p className="lede" style={{ marginBottom: 28 }}>
              Editing tips, launch lessons and workshop dates. No spam.
            </p>
            <NewsletterForm />
          </div>

          <div className="footer__cols">
            <nav aria-label="Footer">
              <h2 className="footer__label">The house</h2>
              <ul>
                <li><Link href="/">Home</Link></li>
                <li><Link href="/services">Services</Link></li>
                <li><Link href="/about">About</Link></li>
                <li><Link href="/blog">Journal</Link></li>
                <li><Link href="/contact">Contact</Link></li>
              </ul>
            </nav>
            <div>
              <h2 className="footer__label">For authors</h2>
              <ul>
                <li><Link href="/contact">Start your book</Link></li>
                <li><Link href="/barcode-gen">ISBN barcode tool</Link></li>
                <li><Link href="/services#workshops">Workshops</Link></li>
                <li><a href={`mailto:${CONTACT_EMAIL}`}>Email the editors</a></li>
              </ul>
            </div>
            <div>
              <h2 className="footer__label">Platform</h2>
              <ul>
                <li><Link href="/request">Request a service</Link></li>
                <li><Link href="/doi">DOI advice</Link></li>
                <li><Link href="/institutions">For institutions</Link></li>
                <li><Link href="/portal">Client portal</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="footer__label">Policies</h2>
              <ul>
                <li><Link href="/policies/terms">Terms of use</Link></li>
                <li><Link href="/policies/privacy">Privacy</Link></li>
                <li><Link href="/policies/refund">Refunds</Link></li>
                <li><Link href="/policies/integrity">Academic integrity</Link></li>
                <li><Link href="/policies/ai-use">AI use</Link></li>
                <li><Link href="/policies/cookies">Cookies</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <p className="footer__wordmark" aria-hidden="true">
          Parakletus<span>.</span>
        </p>

        <div className="colophon">
          <div>
            <p>
              <strong style={{ color: "var(--cloth-text)" }}>Colophon.</strong> This site is set in Literata, a typeface
              drawn for long-form reading, with Manrope for everything else. Made in Port Harcourt, Nigeria.
            </p>
            <p>© {new Date().getFullYear()} Parakletus Publishing. All rights reserved.</p>
          </div>
          <Link href="/barcode-gen" className="colophon__barcode">
            <span className="sr-only">Make an ISBN barcode for your book</span>
            <span aria-hidden="true">
              <Barcode code13="9789780000004" title="Decorative barcode linking to the ISBN barcode tool" />
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

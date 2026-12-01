import React from "react";
import { Link } from "react-router-dom";
import Barcode from "./Barcode";
import NewsletterForm from "./NewsletterForm";
import { CONTACT_EMAIL } from "../data/content";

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
                <li><Link to="/">Home</Link></li>
                <li><Link to="/services">Services</Link></li>
                <li><Link to="/about">About</Link></li>
                <li><Link to="/blog">Journal</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              </ul>
            </nav>
            <div>
              <h2 className="footer__label">For authors</h2>
              <ul>
                <li><Link to="/contact">Start your book</Link></li>
                <li><Link to="/barcode-gen">ISBN barcode tool</Link></li>
                <li><Link to="/services#workshops">Workshops</Link></li>
                <li><a href={`mailto:${CONTACT_EMAIL}`}>Email the editors</a></li>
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
          <Link to="/barcode-gen" className="colophon__barcode" aria-label="Make an ISBN barcode for your book">
            <Barcode code13="9789780000004" title="Decorative barcode linking to the ISBN barcode tool" />
          </Link>
        </div>
      </div>
    </footer>
  );
}

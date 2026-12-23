import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo_1.jpg";
import { MockBanner } from "@/components/ui/MockBanner";
import { PRIVATE_METADATA } from "@/lib/metadata";

export const metadata = PRIVATE_METADATA;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MockBanner />
      <div className="auth">
        <div className="auth__main">
          <a className="skip-link" href="#main">Skip to content</a>
          <Link href="/" className="brand" aria-label="Parakletus Publishing · Port Harcourt, home">
            <Image src={logo} alt="" width={40} height={40} priority />
            <span className="brand__name">
              Parakletus{" "}
              <small>Publishing · Port Harcourt</small>
            </span>
          </Link>
          <main id="main" className="auth__body">
            {children}
          </main>
          <p className="faint" style={{ fontSize: "0.8125rem", marginTop: 40 }}>
            <Link href="/policies/privacy" className="text-link" style={{ fontWeight: 600, color: "inherit" }}>Privacy</Link>
            {" · "}
            <Link href="/policies/terms" className="text-link" style={{ fontWeight: 600, color: "inherit" }}>Terms</Link>
            {" · "}
            <Link href="/contact" className="text-link" style={{ fontWeight: 600, color: "inherit" }}>Help</Link>
          </p>
        </div>
        <aside className="auth__aside cloth" aria-label="About your account">
          <blockquote>
            <p>
              One account for every <em>request</em>, quotation, agreement and invoice.
            </p>
          </blockquote>
          <ul>
            <li>Send a brief and get a written quotation before you pay anything</li>
            <li>Sign agreements and pay securely with Paystack</li>
            <li>Follow progress, files and messages in one place</li>
          </ul>
        </aside>
      </div>
    </>
  );
}

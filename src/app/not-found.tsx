import Link from "next/link";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import { Arrow } from "@/components/ui/Arrow";

export default function NotFound() {
  return (
    <div className="page">
      <Navbar />
      <main id="main">
        <header className="page-head" style={{ borderBottom: 0 }}>
          <div className="wrap">
            <p className="kicker">Error 404</p>
            <h1 className="display display--lg" style={{ maxWidth: "16ch" }}>
              This page is <em>out of print</em>.
            </h1>
            <p className="lede" style={{ marginTop: 24 }}>
              The link may be old, or the page may have moved. Try the services list or head back to the front cover.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 32 }}>
              <Link href="/" className="btn btn--primary">
                Home <Arrow />
              </Link>
              <Link href="/services" className="btn btn--ghost">
                Services
              </Link>
            </div>
          </div>
        </header>
      </main>
      <Footer />
    </div>
  );
}

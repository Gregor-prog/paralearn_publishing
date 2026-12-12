import { Suspense } from "react";
import RequestWizard from "@/components/request/RequestWizard";
import { Loading } from "@/components/ui/bits";
import { CATALOGUE } from "@/data/catalogue";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Request a service",
  description:
    "Send a brief for research support, data analysis, publishing, DOI registration, journal set-up or training. You'll get a written quotation before any work or payment.",
  path: "/request",
});

export default function RequestPage() {
  return (
    <>
      <header className="page-head" style={{ paddingBottom: "clamp(32px, 4vw, 56px)" }}>
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">Request a service</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              Send us a <em>brief</em>.
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            A few questions about the work. A consultant reviews it and sends a written quotation; nothing is charged until you
            accept and sign.
          </p>
        </div>
      </header>
      <section className="section section--tight">
        <Suspense
          fallback={
            <div className="wrap">
              <Loading lines={5} label="Loading the form" />
            </div>
          }
        >
          <RequestWizard catalogue={CATALOGUE} />
        </Suspense>
      </section>
    </>
  );
}

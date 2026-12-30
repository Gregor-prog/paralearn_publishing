import FeedbackForm from "@/components/site/FeedbackForm";
import { pageMetadata } from "@/lib/metadata";

/** Reached from the home page or a shared link; kept out of the menu, the sitemap and search results. */
export const metadata = {
  ...pageMetadata({
    title: "2026 customer feedback",
    description: "Tell us how we did in 2026. It takes about 3 minutes and you don't need to give your name.",
    path: "/feedback",
  }),
  robots: { index: false, follow: true },
};

export default function FeedbackPage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">2026 customer feedback</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              How did we <em>do</em>?
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Help us improve our services for 2027. It takes about 3 minutes, and you can respond without giving your name. Think about
            the most recent service you used in 2026, even if work is ongoing.
          </p>
        </div>
      </header>
      <section className="section section--tight">
        <div className="wrap">
          <FeedbackForm />
        </div>
      </section>
    </>
  );
}

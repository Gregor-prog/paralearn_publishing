import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/ui/Markdown";
import { POLICY_KEYS, PLACEHOLDER_POLICIES } from "@/data/policies";
import type { PolicyKey } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { getPolicy } from "@/lib/server/public-data";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ key: string }> };

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return POLICY_KEYS.map((key) => ({ key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  const p = PLACEHOLDER_POLICIES[key as PolicyKey];
  if (!p) return {};
  return pageMetadata({ title: p.title, description: `${p.title} for Parakletus Publishing.`, path: `/policies/${key}` });
}

export default async function PolicyPage({ params }: Props) {
  const { key } = await params;
  if (!POLICY_KEYS.includes(key as PolicyKey)) notFound();
  const { policy, placeholder } = await getPolicy(key as PolicyKey);

  return (
    <>
      <header className="page-head">
        <div className="wrap page-head__grid">
          <div>
            <p className="kicker rise">Policies</p>
            <h1 className="display display--lg rise" style={{ "--delay": "80ms" }}>
              {policy.title}
            </h1>
          </div>
          <p className="lede rise" style={{ "--delay": "180ms" }}>
            Version {policy.version}
            {placeholder ? "" : `, published ${formatDate(policy.publishedAt)}`}.
          </p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="wrap policy-layout">
          <nav aria-label="Policies" className="policy-nav">
            <ul>
              {POLICY_KEYS.map((k) => (
                <li key={k}>
                  <Link href={`/policies/${k}`} aria-current={k === key ? "page" : undefined}>
                    {PLACEHOLDER_POLICIES[k].title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            {placeholder && (
              <p className="draft-banner" role="note">
                <strong>Draft — pending legal review.</strong> This text is a placeholder and is not yet in force.
              </p>
            )}
            <div className="prose prose--policy">
              <Markdown source={policy.content} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

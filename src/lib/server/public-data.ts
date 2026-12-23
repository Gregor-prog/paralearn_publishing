import { CATALOGUE, getCatalogueService } from "@/data/catalogue";
import { PLACEHOLDER_POLICIES } from "@/data/policies";
import type { Policy, PolicyKey, Service, ServiceWithForm } from "@/lib/api/types";

/**
 * Public pages read the catalogue and policies from the API when BACKEND_URL is configured (cached for
 * an hour), and fall back to the static copies in src/data so they always render and stay crawlable.
 */
const BACKEND = process.env.NEXT_PUBLIC_API_MOCK === "1" ? undefined : process.env.BACKEND_URL?.replace(/\/+$/, "");

async function fromApi<T>(path: string): Promise<T | null> {
  if (!BACKEND) return null;
  try {
    const res = await fetch(`${BACKEND}/api/v1${path}`, {
      headers: { accept: "application/json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getServices(): Promise<Service[]> {
  const live = await fromApi<Service[]>("/services");
  return live && Array.isArray(live) && live.length ? live : CATALOGUE;
}

export async function getService(slug: string): Promise<ServiceWithForm | null> {
  const live = await fromApi<ServiceWithForm>(`/services/${encodeURIComponent(slug)}`);
  if (live && live.slug === slug && live.formSchema) return live;
  return getCatalogueService(slug) ?? null;
}

export async function getPolicy(key: PolicyKey): Promise<{ policy: Policy; placeholder: boolean }> {
  const live = await fromApi<Policy>(`/policies/${key}`);
  if (live && live.key === key && live.content) return { policy: live, placeholder: false };
  return { policy: PLACEHOLDER_POLICIES[key], placeholder: true };
}

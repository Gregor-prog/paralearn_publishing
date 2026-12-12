import type { Service } from "./api/types";
import { formatNaira } from "./format";

/** One honest line about how a service is priced. */
export function priceLabel(s: Pick<Service, "slug" | "pricingModel" | "basePriceKobo">): string {
  if (s.pricingModel === "fixed" && s.basePriceKobo !== null) {
    return s.slug === "doi-registration" ? `${formatNaira(s.basePriceKobo)} per DOI` : `${formatNaira(s.basePriceKobo)} fixed price`;
  }
  if (s.pricingModel === "milestone") return "Quoted, then paid by milestone";
  return "Priced on quotation";
}

export const PRICING_NOTE =
  "Prices exclude onboarding fees, taxes or discounts, which are confirmed in your quotation.";

import type { Business } from "../types";
import { generateCity } from "./generate";
import { getCity } from "./reference";

const cache = new Map<string, Business[]>();
const ranks = new Map<string, number>();

/** Every business of a city, including those whose site is fine. Empty for an unknown city. */
export function getBusinesses(cityId: string): Business[] {
  const cached = cache.get(cityId);
  if (cached) return cached;
  const city = getCity(cityId);
  const businesses = city ? generateCity(city) : [];
  cache.set(cityId, businesses);

  const seen = new Map<string, number>();
  for (const business of businesses) {
    const rank = seen.get(business.sector) ?? 0;
    ranks.set(business.id, rank);
    seen.set(business.sector, rank + 1);
  }
  return businesses;
}

/**
 * Position of a business among those of its trade in its city (0 for the first one).
 * Everything that must differ from one shop to its neighbours (palette, headline, layout) is dealt from this rank.
 */
export function rankInTrade(business: Business): number {
  getBusinesses(business.cityId);
  return ranks.get(business.id) ?? 0;
}

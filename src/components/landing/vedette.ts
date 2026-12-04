import { getOpportunities } from "@/lib/data";
import { takenByOthers } from "@/lib/exclusivity";
import type { Business, SectorId } from "@/lib/types";

const CITY = "lille";

/** Opportunities of the demo city that nobody else holds, best score first. */
function free(): Business[] {
  return getOpportunities(CITY).filter((business) => !takenByOthers(business.id));
}

function firstOf(list: Business[], test: (business: Business) => boolean): Business {
  return list.find(test) ?? list[0];
}

/** The business a page follows from its mockup to the call: the best one of a trade still free in Lille. */
export function getVedette(sector: SectorId = "garage"): Business {
  return firstOf(free(), (business) => business.sector === sector);
}

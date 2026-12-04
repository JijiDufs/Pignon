import type { SiteIdentity } from "@/lib/data";
import type { Business, Da, MaquetteContent } from "@/lib/types";

/** What every art-direction template receives. Templates render a complete one-page website. */
export interface MaquetteProps {
  business: Business;
  content: MaquetteContent;
  da: Da;
  /** What makes this site unlike its neighbours: palette, fonts, layout of the first screen, order of the sections */
  identity: SiteIdentity;
}

export type MaquetteTemplate = (props: MaquetteProps) => React.ReactNode;

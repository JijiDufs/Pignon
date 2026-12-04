import type { Metadata } from "next";
import { Film } from "@/components/landing/film/film";
import { Contraste, DernierAppel, FormulesEnBref, Questions } from "@/components/landing/sections";
import { getVedette } from "@/components/landing/vedette";
import { JsonLd } from "@/components/site/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getCity, getZoneStats } from "@/lib/data";
import { organizationLd, softwareLd, websiteLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Trouver des commerces sans site web à démarcher | Pignon",
  description: "Pignon scanne ta ville, repère les commerces sans site web, monte leur maquette et écrit le prompt et le script d'appel pour leur vendre leur site.",
  alternates: { canonical: "/" },
};

export default function AccueilPage() {
  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd(), softwareLd()]} />
      <SiteHeader />
      <main>
        {/* One business is followed from the map to the reservation. */}
        <Film business={getVedette()} />
        <Contraste />
        <FormulesEnBref />
        <Questions />
        <DernierAppel count={getZoneStats("lille").opportunities} city={getCity("lille")?.name ?? "Lille"} />
      </main>
      <SiteFooter />
    </>
  );
}

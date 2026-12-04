import type { Metadata } from "next";
import Link from "next/link";
import { DernierAppel } from "@/components/landing/sections";
import { JsonLd } from "@/components/site/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getCity, getOpportunities, getSector, getZoneStats } from "@/lib/data";
import { formatEuro } from "@/lib/format";
import { METIERS, metierPath } from "@/lib/metiers";
import { breadcrumbLd } from "@/lib/seo";

const description = "Garage, restaurant, coiffeur, boulangerie, plombier, fleuriste, électricien : pour chaque métier, les arguments, le prix, l'appel et le prompt.";

export const metadata: Metadata = {
  title: "Vendre un site web à un commerce : un guide par métier",
  description,
  alternates: { canonical: "/metiers" },
};

// /metiers — the eight guides, one row each.
export default function MetiersPage() {
  const city = getCity("lille")?.name ?? "Lille";

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Métiers", path: "/metiers" }])} />
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-[1240px] px-4 pt-14 pb-20 sm:px-6 lg:px-10 lg:pt-20 lg:pb-28">
          <h1 className="enseigne max-w-[18ch] text-[clamp(2.4rem,5.2vw,4.25rem)]">
            <span className="arrive block">Vendre un site web à un commerce.</span> <span className="arrive block [animation-delay:140ms]">Un guide par métier.</span>
          </h1>
          <p className="arrive mt-6 max-w-[54ch] text-lg text-brume [animation-delay:280ms]">
            On ne parle pas à un plombier comme à une fleuriste. Pour chaque métier&nbsp;: pourquoi il a besoin d&apos;un site, ce que le site doit montrer, quand appeler
            et quoi dire.
          </p>

          <ul className="mt-14 border-t border-trait">
            {METIERS.map((metier) => {
              const sector = getSector(metier.sector);
              return (
                <li key={metier.slug} className="monte border-b border-trait">
                  <Link href={metierPath(metier)} className="group grid gap-x-10 gap-y-2 rounded-lg py-7 md:grid-cols-[16rem_1fr_auto] md:items-baseline">
                    <h2 className="titre text-2xl underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-craie">{sector.label}</h2>
                    <p className="max-w-[62ch] text-brume">{metier.lead}</p>
                    <p className="cote text-sm text-pave md:text-right">
                      <span className="block text-2xl font-medium tracking-tight text-craie">{formatEuro(sector.averageDeal)}</span>
                      le site, {getOpportunities("lille", { sectors: [metier.sector] }).length} à démarcher à {city}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-2xs text-pave">Chiffres tirés de la démonstration de Pignon : les commerces comptés sont inventés.</p>
        </section>

        <DernierAppel count={getZoneStats("lille").opportunities} city={city} />
      </main>
      <SiteFooter />
    </>
  );
}

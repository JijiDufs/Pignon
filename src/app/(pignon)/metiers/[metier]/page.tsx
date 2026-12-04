import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MetierPage, metierDescription, metierTitle } from "@/components/metiers/metier-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getMetier, METIERS, metierPath } from "@/lib/metiers";

interface Props {
  params: Promise<{ metier: string }>;
}

// The page reads its trade from the URL at the top, so an unknown one is a real 404 and not a shell with a hole in it.
// The guides are all prerendered: there is nothing to wait for that a loading state would hide.
export const instant = false;

export function generateStaticParams() {
  return METIERS.map((metier) => ({ metier: metier.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const metier = getMetier((await params).metier);
  if (!metier) return {};
  return {
    title: `${metierTitle(metier)} : le guide`,
    description: metierDescription(metier),
    alternates: { canonical: metierPath(metier) },
  };
}

// /metiers/:metier — how to sell a website to one trade.
export default async function MetierRoute({ params }: Props) {
  const metier = getMetier((await params).metier);
  if (!metier) notFound();

  return (
    <>
      <SiteHeader />
      <main>
        <MetierPage metier={metier} />
      </main>
      <SiteFooter />
    </>
  );
}

import Link from "next/link";
import { LinkButton } from "@/components/pignon/link-button";
import { JsonLd } from "@/components/site/json-ld";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PLANS } from "@/lib/plans";
import { faqLd } from "@/lib/seo";
import { Bloc, Titre } from "./bloc";

const CONTRASTE: [string, string][] = [
  ["Un nom, un numéro, la mention « pas de site »", "Son site déjà dessiné, à son nom, avec ses horaires"],
  ["La même liste, vendue à tous les abonnés", "Le commerce réservé pour toi pendant 30 jours"],
  ["Aucune idée de qui appeler en premier", "Un score sur 100, et les raisons derrière"],
  ["À toi d'improviser au téléphone", "Le script de l'appel, écrit pour ce commerce"],
];

/** The positioning, shown as what you hold in each case rather than argued. */
export function Contraste() {
  return (
    <Bloc title="Les autres te vendent une liste. Pignon t'amène au rendez-vous.">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            <th scope="col" className="w-1/2 pr-6 pb-4 text-sm font-normal text-pave">
              Avec une liste de prospects
            </th>
            <th scope="col" className="pb-4 text-sm font-normal text-pave">
              Avec Pignon
            </th>
          </tr>
        </thead>
        <tbody>
          {CONTRASTE.map(([list, pignon]) => (
            <tr key={pignon} className="monte border-t border-trait align-top">
              <td className="py-6 pr-6 text-base text-pave sm:text-lg lg:text-2xl">
                <span className="derive block [--derive:10px] line-through decoration-trait-fort">{list}</span>
              </td>
              <td className="py-6 text-base font-medium sm:text-lg lg:text-2xl">{pignon}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Bloc>
  );
}

/** The four plans in one line each. The full comparison lives on /tarifs. */
export function FormulesEnBref() {
  return (
    <div className="border-y border-trait bg-nuit-800">
      <Bloc title="Quatre formules, sans engagement" lead="Commence gratuitement, passe à la suite quand tu signes ton premier site.">
        <ul className="border-t border-trait">
          {PLANS.map((plan) => (
            <li key={plan.id} className="monte grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-trait py-6 sm:grid-cols-[12rem_1fr_auto]">
              <h3 className="titre flex items-baseline gap-2.5 text-2xl">
                {plan.name}
                {plan.recommended && <span className="text-2xs font-normal text-lumiere-doux">conseillée</span>}
              </h3>
              <p className="col-span-2 row-start-2 text-brume sm:col-span-1 sm:row-start-auto">{plan.audience}</p>
              <p className="cote col-start-2 row-start-1 text-right sm:col-start-3">
                <span className={`text-3xl font-medium tracking-tight sm:text-4xl ${plan.recommended ? "text-lumiere-doux" : ""}`}>{plan.price.monthly} €</span>
                <span className="text-ui text-pave"> par mois</span>
              </p>
            </li>
          ))}
        </ul>
        <LinkButton href="/tarifs" variant="outline" size="lg" className="mt-8">
          Comparer les formules
        </LinkButton>
      </Bloc>
    </div>
  );
}

const QUESTIONS = [
  {
    id: "donnees",
    question: "D'où viennent les données ?",
    answer:
      "Du registre public des entreprises, croisé avec une analyse de la présence en ligne de chaque commerce : son site, ses réseaux, sa fiche d'établissement. Dans cette version de démonstration, les commerces sont inventés.",
  },
  {
    id: "commercant",
    question: "Que voit le commerçant quand il ouvre la maquette ?",
    answer:
      "Un site à son nom, coiffé d'un bandeau qui précise que c'est une maquette de démonstration et pas son site officiel. La page n'est jamais indexée par les moteurs de recherche.",
  },
  {
    id: "exclusivite",
    question: "Plusieurs abonnés peuvent-ils appeler le même commerce ?",
    answer:
      "Pas s'il est réservé. À partir de la formule Pro, tu réserves un commerce pour 30 jours et il s'affiche verrouillé chez les autres. La formule Agence ajoute l'exclusivité d'un métier dans une ville.",
  },
  {
    id: "coder",
    question: "Faut-il savoir coder ?",
    answer:
      "Non. Pignon te donne la maquette et le prompt prêt à coller dans ton outil de création. Le site final, tu le construis avec ce que tu utilises déjà.",
  },
  {
    id: "arreter",
    question: "Puis-je arrêter quand je veux ?",
    answer: "Oui. Les formules sont sans engagement, et la formule Découverte reste gratuite.",
  },
];

interface QuestionsProps {
  title?: string;
  /** Defaults to the questions of the home page */
  items?: { id: string; question: string; answer: string }[];
}

/** Questions and answers, with their structured data: what a search engine reads is exactly what the page shows. */
export function Questions({ title = "Les questions qu'on nous pose", items = QUESTIONS }: QuestionsProps) {
  return (
    <section id="questions" className="mx-auto grid max-w-[1240px] scroll-mt-16 gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-20 lg:px-10 lg:py-28">
      <JsonLd data={faqLd(items)} />
      <Titre title={title} />
      {/* Closed answers stay in the page: the browser's search finds them, and so do search engines. */}
      <Accordion hiddenUntilFound className="border-t border-trait">
        {items.map((item) => (
          <AccordionItem key={item.id} value={item.id} className="border-trait">
            <AccordionTrigger className="py-5 text-lg font-medium hover:no-underline">{item.question}</AccordionTrigger>
            <AccordionContent className="pb-6">
              <p className="max-w-[60ch] text-base text-brume">{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export function DernierAppel({ count, city }: { count: number; city: string }) {
  return (
    <section className="overflow-hidden border-t border-trait">
      <div className="mx-auto grid max-w-[1240px] items-end gap-x-12 gap-y-6 px-4 py-24 sm:px-6 lg:grid-cols-[auto_1fr] lg:px-10 lg:py-36">
        <p aria-hidden="true" className="grandit cote origin-bottom-left text-[clamp(7rem,22vw,17rem)] leading-[0.8] font-medium tracking-tighter text-lumiere">
          {count}
        </p>
        <div className="monte lg:pb-3">
          <h2 className="enseigne max-w-[14ch] text-[clamp(2.25rem,4.6vw,3.75rem)]">
            <span className="sr-only">{count} </span>commerces attendent leur site à {city}
          </h2>
          <p className="mt-5 max-w-[46ch] text-lg text-brume">
            La formule Découverte montre toute ta zone et ouvre trois fiches par mois. Pas de carte bancaire.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href="/inscription" size="xl">
              Essayer gratuitement
            </LinkButton>
            <Link href="/app" className="rounded-lg px-3 py-2 font-medium underline decoration-trait-fort underline-offset-4 hover:decoration-craie">
              Voir la démo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

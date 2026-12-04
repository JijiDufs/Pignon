import Link from "next/link";
import { Bloc, Titre } from "@/components/landing/bloc";
import { PromptCard } from "@/components/landing/film/props";
import { DernierAppel, Questions } from "@/components/landing/sections";
import { getVedette } from "@/components/landing/vedette";
import { LinkButton } from "@/components/pignon/link-button";
import { SitePlan } from "@/components/pignon/site-plan";
import { JsonLd } from "@/components/site/json-ld";
import { buildCallScript, buildPromptKit, DAS, getBusinesses, getCity, getIdentity, getMaquetteContent, getOpportunities, getSector, getZoneStats } from "@/lib/data";
import { formatDuration, formatEuro } from "@/lib/format";
import { METIERS, metierPath, type Metier } from "@/lib/metiers";
import { articleLd, breadcrumbLd } from "@/lib/seo";

/** The city every example of the guides is taken from. */
const CITY = "lille";
/** How far each of the three site plans drifts against the scroll: three depths. */
const DRIFT = ["18px", "-22px", "44px"];
const STAGGER = ["", "sm:mt-12", "sm:mt-24"];

export function metierTitle(metier: Metier): string {
  return `Vendre un site web ${metier.a}`;
}

export function metierDescription(metier: Metier): string {
  return `Arguments, prix, script d'appel et prompt : tout pour vendre un site web ${metier.a}, avec un exemple complet.`;
}

/**
 * The guide to one trade: why it needs a site, what the site must show, the call and the prompt.
 * Every example is the best shop of that trade still free in the demo city, and says so.
 */
export function MetierPage({ metier }: { metier: Metier }) {
  const sector = getSector(metier.sector);
  const city = getCity(CITY)?.name ?? "Lille";
  const example = getVedette(metier.sector);
  const da = example.recommendedDas[0];
  const identity = getIdentity(example, da);
  const script = buildCallScript(example, "Camille");
  const content = getMaquetteContent(example);
  const kit = buildPromptKit(example, da);
  const plural = sector.plural.toLowerCase();
  const un = metier.a.replace(/^à /, "");

  // Three shops of the trade in the same city and the same art direction: the proof that no two get the same site.
  const trio = [example, ...getBusinesses(CITY).filter((item) => item.sector === metier.sector && item.id !== example.id)].slice(0, 3);
  const styles = DAS.filter((item) => item.bestFor.includes(metier.sector));
  const promptLines = kit.steps[1].text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .slice(3, 12);
  const [, enough, price] = script.objections;
  const color = (role: string) => identity.palette.colors.find((item) => item.role === role)?.hex;

  const questions = [
    {
      id: "prix",
      question: `Combien vendre un site web ${metier.a} ?`,
      answer: `Dans les données de démonstration de Pignon, un site vendu ${metier.a} se facture autour de ${formatEuro(sector.averageDeal)}. Annonce un prix ferme, mise en ligne comprise, et garde l'entretien du site pour une option mensuelle.`,
    },
    { id: "moment", question: `Quand appeler ${sector.ownerNoun} ?`, answer: `${script.bestTime}. ${script.bestTimeWhy}` },
    {
      id: "style",
      question: `Quel style de site pour ${un} ?`,
      answer: `Pignon propose en premier ${styles.map((style) => `la direction ${style.name}`).join(" ou ")}. Chaque commerce reçoit ensuite sa propre palette, ses typographies et sa mise en page : deux ${plural} d'une même ville n'ont jamais le même site.`,
    },
    { id: "clients", question: `Que répondre à « ${enough.objection} » ?`, answer: enough.answer },
  ];

  return (
    <>
      <JsonLd
        data={[
          articleLd({ title: metierTitle(metier), description: metierDescription(metier), path: metierPath(metier) }),
          breadcrumbLd([
            { name: "Métiers", path: "/metiers" },
            { name: sector.label, path: metierPath(metier) },
          ]),
        ]}
      />

      <section className="mx-auto grid max-w-[1240px] gap-14 px-4 pt-8 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:px-10 lg:pt-12 lg:pb-24">
        <div>
          <nav aria-label="Fil d'Ariane" className="text-sm text-pave">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link href="/" className="rounded hover:text-craie">
                  Accueil
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/metiers" className="rounded hover:text-craie">
                  Métiers
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-brume">
                {sector.label}
              </li>
            </ol>
          </nav>
          <h1 className="enseigne mt-8 text-[clamp(2.4rem,5.2vw,4.25rem)]">
            <span className="arrive block">Vendre un site web</span> <span className="arrive block [animation-delay:140ms]">{metier.a}</span>
          </h1>
          <p className="arrive mt-6 max-w-[52ch] text-lg text-brume [animation-delay:280ms]">{metier.lead}</p>
          <dl className="arrive mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-trait pt-6 [animation-delay:400ms] sm:grid-cols-3">
            <div>
              <dt className="text-sm text-pave">Prix moyen d&apos;un site</dt>
              <dd className="cote mt-1 text-3xl font-medium tracking-tight">{formatEuro(sector.averageDeal)}</dd>
            </div>
            <div>
              <dt className="text-sm text-pave">À démarcher à {city}</dt>
              <dd className="cote mt-1 text-3xl font-medium tracking-tight text-lumiere-doux">{getOpportunities(CITY, { sectors: [metier.sector] }).length}</dd>
            </div>
            <div className="max-sm:col-span-2">
              <dt className="text-sm text-pave">Quand appeler</dt>
              <dd className="mt-1.5 text-lg leading-snug font-medium">{script.bestTime}</dd>
            </div>
          </dl>
          <p className="mt-5 text-2xs text-pave">Chiffres et exemples tirés de la démonstration de Pignon : les commerces cités sont inventés.</p>
        </div>

        <div>
          <p className="max-w-[30ch] text-sm text-brume">
            Trois {plural} de {city}, la même direction artistique, trois sites qui ne se ressemblent pas.
          </p>
          <ul className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
            {trio.map((shop, index) => {
              const dealt = getIdentity(shop, da);
              return (
                <li key={shop.id} className={`derive ${STAGGER[index]}`} style={{ "--derive": DRIFT[index] } as React.CSSProperties}>
                  <SitePlan identity={dealt} className="max-w-none shadow-halo" />
                  <p className="mt-3 text-sm leading-snug font-medium">{shop.name}</p>
                  <p className="mt-0.5 text-2xs text-pave">
                    {dealt.palette.name}, {dealt.fonts.display}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div className="border-y border-trait bg-nuit-800">
        <Bloc title={`Pourquoi ${sector.ownerNoun} a besoin d'un site`}>
          <ul className="grid gap-x-10 gap-y-12 md:grid-cols-3">
            {metier.why.map((reason) => (
              <li key={reason.title} className="monte">
                <span aria-hidden="true" className="trace block h-0.5 bg-craie" />
                <h3 className="titre mt-5 text-xl">{reason.title}</h3>
                <p className="mt-3 text-brume">{reason.text}</p>
              </li>
            ))}
          </ul>
        </Bloc>
      </div>

      <Bloc title="Ce que son site doit montrer" lead="Dans cet ordre : ce qui fait décrocher le téléphone passe avant ce qui fait joli.">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <ol className="border-t border-trait">
              {metier.must.map((item, index) => (
                <li key={item} className="monte flex gap-5 border-b border-trait py-5 text-lg">
                  <span aria-hidden="true" className="cote w-6 shrink-0 pt-0.5 text-sm text-pave">
                    0{index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm text-pave">Les directions artistiques que Pignon propose en premier pour ce métier</p>
            <ul className="mt-3 flex flex-col gap-3">
              {styles.map((style) => (
                <li key={style.id}>
                  <span className="font-medium">{style.name}.</span> <span className="text-brume">{style.tagline}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* The price list of the example, in the colours dealt to that shop: what the mockup shows. */}
          <figure className="derive self-start [--derive:26px]">
            <div className="rounded-2xl p-6 shadow-halo sm:p-8" style={{ background: color("fond"), color: color("texte") }}>
              <p className="text-sm opacity-80">{content.businessName}</p>
              <p className="mt-1 text-2xl leading-tight font-semibold">{content.tagline}</p>
              <span aria-hidden="true" className="mt-5 block h-1 w-14 rounded-full" style={{ background: color("accent") }} />
              <ul className="mt-5">
                {content.services.slice(0, 5).map((service) => (
                  <li key={service.name} className="flex items-baseline justify-between gap-6 border-b border-current/15 py-3">
                    <span className="font-medium">{service.name}</span>
                    <span className="cote shrink-0 text-sm">{service.price}</span>
                  </li>
                ))}
              </ul>
            </div>
            <figcaption className="mt-3 text-2xs text-pave">
              Extrait de la maquette de {example.name}, commerce de démonstration : son accroche, ses prestations, sa palette « {identity.palette.name.toLowerCase()} ».
            </figcaption>
          </figure>
        </div>
      </Bloc>

      <div className="border-y border-trait bg-nuit-700/60">
        <Bloc title="L'appel, mot pour mot" lead={`${script.bestTime}. ${script.bestTimeWhy}`}>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-20">
            <ol className="flex flex-col gap-8">
              {script.steps.map((step, index) => (
                <li key={step.id} className="monte grid grid-cols-[2.5rem_1fr] gap-x-2">
                  <span aria-hidden="true" className="cote pt-1 text-sm text-pave">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="titre text-lg">
                      {step.title} <span className="cote ml-2 text-sm font-normal text-pave">{formatDuration(step.durationSec)}</span>
                    </h3>
                    <p className="voix mt-2 max-w-[62ch] text-brume">« {step.line} »</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="monte self-start rounded-2xl bg-nuit-800 p-6 shadow-flottant">
              <h3 className="titre text-lg">Et s&apos;il répond</h3>
              <dl className="mt-4 flex flex-col gap-5">
                {[enough, price].map((item) => (
                  <div key={item.id}>
                    <dt className="font-medium">« {item.objection} »</dt>
                    <dd className="voix mt-1.5 text-sm text-brume">{item.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <p className="mt-10 text-2xs text-pave">
            Script écrit pour {example.name}, à {city}, commerce de démonstration. Dans l&apos;application, chaque commerce a le sien.
          </p>
        </Bloc>
      </div>

      <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-10 lg:py-28">
        <div>
          <Titre
            title="Le prompt qui construit son site"
            lead={`Chaque commerce reçoit sa palette, ses typographies et sa mise en page. Deux ${plural} de la même ville n'ont jamais le même site.`}
          />
          <ol className="mt-8 border-t border-trait">
            {kit.steps.map((step, index) => (
              <li key={step.id} className="grid grid-cols-[2.5rem_1fr] border-b border-trait py-3.5">
                <span aria-hidden="true" className="cote pt-0.5 text-sm text-pave">
                  0{index + 1}
                </span>
                <span>
                  <span className="font-medium">{step.title}.</span> <span className="text-brume">{step.goal}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href="/inscription" size="xl">
              Essayer gratuitement
            </LinkButton>
            <LinkButton href="/app" size="xl" variant="outline" className="bg-nuit-800">
              Voir la démo
            </LinkButton>
          </div>
        </div>
        <div className="derive [--derive:32px]">
          <PromptCard identity={identity} lines={promptLines} />
        </div>
      </section>

      <div className="border-t border-trait">
        <Questions title={`Vendre un site ${metier.a} : les questions`} items={questions} />
      </div>

      <nav aria-label="Les autres métiers" className="border-t border-trait bg-nuit-800">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:px-10">
          <h2 className="titre text-xl">Les autres métiers</h2>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {METIERS.filter((other) => other.slug !== metier.slug).map((other) => (
              <li key={other.slug}>
                <Link href={metierPath(other)} className="block rounded-lg border border-trait-fort px-3.5 py-2 text-sm font-medium transition-colors hover:border-craie">
                  {getSector(other.sector).label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <DernierAppel count={getZoneStats(CITY).opportunities} city={city} />
    </>
  );
}

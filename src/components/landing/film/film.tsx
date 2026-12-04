"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useMotionValueEvent } from "motion/react";
import { LinkButton } from "@/components/pignon/link-button";
import { ScoreDial } from "@/components/pignon/score";
import { buildCallScript, buildPromptKit, CITIES, DAS, getBusinesses, getCity, getIdentity, getSector, getZoneStats, type SiteIdentity } from "@/lib/data";
import { formatEuro } from "@/lib/format";
import type { Business } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BrowserShot, PhoneShot, PromptCard } from "./props";
import { beatAt, SHOTS, Stage, TOUR, type Beat } from "./stage";
import { CHAPTERS, type ChapterId } from "./timeline";
import { useFilmTime, useStill } from "./use-film-time";

const STORY = CHAPTERS.slice(1);

/**
 * The landing page as one take: the city, the shop, its mockup, its prompt, the call, the reservation.
 * The stage stays pinned while the chapters scroll over it. With reduced motion the same chapters are
 * laid out one under the other, each with its picture.
 */
export function Film({ business }: { business: Business }) {
  const reduced = useStill();
  const track = useRef<HTMLDivElement>(null);
  const time = useFilmTime(track);
  const [beat, setBeat] = useState<Beat>(() => beatAt(0));

  useMotionValueEvent(time, "change", (value) => {
    const next = beatAt(value);
    setBeat((current) => (current.chapter === next.chapter && current.da === next.da && current.found === next.found && current.reserved === next.reserved ? current : next));
  });

  const city = getCity(business.cityId) ?? CITIES[0];
  const da = business.recommendedDas[0];
  const identity = getIdentity(business, da);
  const kit = buildPromptKit(business, da);
  const script = buildCallScript(business, "Camille");
  // The start of the "identity" prompt: enough lines to see it is written for this shop.
  const promptLines = kit.steps[1].text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .slice(3, 12);
  const sms = script.smsTemplate.replace("{lien}", `pignon.app/m/${business.slug}`);
  // The proof that the identity is dealt, not copied: what the same trade gets two streets away.
  const neighbours = getBusinesses(business.cityId)
    .filter((item) => item.sector === business.sector && item.id !== business.id)
    .slice(0, 3)
    .map((item) => ({ id: item.id, name: item.name, identity: getIdentity(item, da) }));
  const content = { business, identity, neighbours, promptLines, sms, proof: script.steps[2].line, beat };

  if (reduced) {
    return (
      <div>
        {CHAPTERS.map((chapter) => (
          <section key={chapter.id} id={chapter.id === "hero" ? undefined : chapter.id} className="mx-auto grid max-w-[1240px] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-10 lg:py-24">
            <div>
              <Text id={chapter.id} {...content} />
            </div>
            {chapter.id === "hero" ? (
              <div className="h-[420px] overflow-hidden rounded-3xl">
                <Stage time={time} beat={beat} city={city} business={business} identity={identity} promptLines={promptLines} sms={sms} />
              </div>
            ) : (
              <Still id={chapter.id} {...content} />
            )}
          </section>
        ))}
      </div>
    );
  }

  return (
    <div ref={track} className="relative">
      <div data-scene className="sticky top-16 z-10 h-[42svh] lg:z-0 lg:h-[calc(100svh-4rem)]">
        <Stage time={time} beat={beat} city={city} business={business} identity={identity} promptLines={promptLines} sms={sms} />
        <nav aria-label="Chapitres" className="absolute top-1/2 right-5 z-10 -translate-y-1/2 max-lg:hidden">
          <ol className="flex flex-col items-end">
            {STORY.map((chapter, index) => (
              <li key={chapter.id}>
                {/* Ticks only at rest: the objects of the stage come right up to the rail. */}
                <a href={`#${chapter.id}`} aria-current={beat.chapter === index + 1 ? "step" : undefined} className="group flex min-h-6 items-center justify-end gap-2.5 rounded-md text-2xs">
                  <span className="rounded-md bg-nuit-800 px-1.5 py-0.5 opacity-0 shadow-flottant transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {chapter.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn("transition-[width,background-color] duration-300", beat.chapter === index + 1 ? "h-0.5 w-7 bg-craie" : "h-px w-3.5 bg-pave group-hover:bg-craie")}
                  />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="relative lg:-mt-[calc(100svh-4rem)]">
        {CHAPTERS.map((chapter) => (
          <section key={chapter.id} data-chapitre id={chapter.id === "hero" ? undefined : chapter.id} style={{ height: `${chapter.vh}svh` }} className="relative scroll-mt-16">
            <div
              className={cn(
                "sticky top-[calc(4rem+42svh)] flex h-[calc(58svh-4rem)] items-start bg-nuit-900 px-4 pt-6 sm:px-6 lg:top-16 lg:h-[calc(100svh-4rem)] lg:items-center lg:bg-transparent lg:px-10 lg:pt-0",
                // The opening text is the longest: on a phone it flows with the page, so a short screen never cuts its buttons.
                chapter.id === "hero" && "max-lg:static max-lg:h-auto",
              )}
            >
              <div className="mx-auto w-full max-w-[1240px]">
                <div className="lg:max-w-[30rem]">
                  <Text id={chapter.id} {...content} />
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

interface ChapterProps {
  id: ChapterId;
  business: Business;
  identity: SiteIdentity;
  /** Other shops of the same trade in the city, with what was dealt to them */
  neighbours: { id: string; name: string; identity: SiteIdentity }[];
  promptLines: string[];
  sms: string;
  /** The line of the script that offers the mockup */
  proof: string;
  beat: Beat;
}

const title = "enseigne text-[clamp(1.9rem,3.6vw,3rem)]";
const lead = "mt-4 text-lg text-brume max-lg:text-base";

/** What each chapter says. The words are in the page whatever the screen and the motion setting. */
function Text({ id, business, identity, neighbours, proof, beat }: ChapterProps) {
  const sector = getSector(business.sector);
  const city = business.address.city;
  const stats = getZoneStats(business.cityId);
  const step = CHAPTERS.findIndex((chapter) => chapter.id === id);
  const number = step > 0 && <p className="cote mb-4 text-sm text-pave">0{step} sur 0{STORY.length}</p>;

  switch (id) {
    case "hero":
      return (
        <>
          <h1 className="enseigne text-[clamp(2.25rem,5.2vw,4.25rem)]">
            <span className="arrive block">Trouve les commerces sans site.</span> <span className="arrive block [animation-delay:140ms]">Arrive avec leur maquette.</span>
          </h1>
          <p className="arrive mt-5 max-w-[44ch] text-lg text-brume [animation-delay:280ms] max-lg:text-base">
            Pignon scanne ta ville, classe les commerces qui valent un appel, monte le site que tu vas leur montrer et t&apos;écrit le prompt pour le
            construire.
          </p>
          <div className="arrive mt-7 flex flex-wrap items-center gap-3 [animation-delay:400ms]">
            <LinkButton href="/inscription" size="xl" className="max-sm:px-4">
              Essayer gratuitement
            </LinkButton>
            <LinkButton href="/app" size="xl" variant="outline" className="bg-nuit-800 max-sm:px-4">
              Voir la démo
            </LinkButton>
          </div>
          <p className="arrive cote mt-8 text-ui text-brume [animation-delay:520ms] max-lg:hidden">
            <span className="text-lg font-medium text-lumiere-doux">{stats.opportunities}</span> commerces sans site digne de ce nom à {city},{" "}
            {formatEuro(stats.potentialRevenue)} de sites à vendre
            <span className="mt-1 block text-2xs text-pave">Données de démonstration. Fais défiler : la suite se passe sur la carte.</span>
          </p>
        </>
      );
    case "score":
      return (
        <>
          {number}
          <h2 className={title}>Chaque colonne est un commerce à appeler</h2>
          <p className={lead}>Plus elle est haute, plus l&apos;occasion est belle. La caméra vient d&apos;en choisir une&nbsp;: {business.name}.</p>
          <div className="mt-6 flex items-start gap-5 max-lg:hidden">
            <ScoreDial score={business.score} size="md" />
            <ul className="flex flex-col gap-2 text-sm">
              {business.reasons.slice(0, 3).map((reason) => (
                <li key={reason.id} className="flex gap-3">
                  <span className="cote w-8 shrink-0 font-medium text-lumiere-doux">+{reason.points}</span>
                  <span className="text-brume">{reason.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      );
    case "maquette":
      return (
        <>
          {number}
          <h2 className={title}>Sa maquette est déjà montée</h2>
          <p className={lead}>
            À son nom, avec ses horaires, ses prix et sa spécialité. Quatre directions artistiques, et dans chacune une identité qui n&apos;appartient
            qu&apos;à ce commerce.
          </p>
          <ol className="mt-6 flex flex-wrap gap-2">
            {TOUR.map((da, index) => (
              <li
                key={da}
                aria-current={beat.da === index ? "true" : undefined}
                className={cn("rounded-lg border px-3 py-1.5 text-sm transition-colors", beat.da === index ? "border-craie bg-nuit-800 font-medium" : "border-trait-fort text-pave")}
              >
                {DAS.find((item) => item.id === da)?.name}
              </li>
            ))}
          </ol>
        </>
      );
    case "prompt":
      return (
        <>
          {number}
          <h2 className={title}>Le prompt qui construit son site, et aucun autre</h2>
          <p className={lead}>
            Palette « {identity.palette.name.toLowerCase()} », {identity.fonts.display}, {identity.hero.label.toLowerCase()}&nbsp;: aucun autre{" "}
            {sector.label.toLowerCase()} de {city} ne reçoit la même combinaison.
          </p>
          <ul className="mt-5 flex flex-col gap-2 text-brume max-lg:hidden">
            <li>Cinq prompts à coller l&apos;un après l&apos;autre, ou un seul.</li>
            <li>Ses textes, ses prix, ses mots-clés locaux, ses données structurées.</li>
            <li>Pour Lovable, v0, Bolt, Claude Code, Cursor ou WordPress.</li>
          </ul>
          <div className="mt-6 border-t border-trait pt-4 max-lg:hidden">
            <p className="text-sm text-pave">Ses voisins du même métier, eux, reçoivent autre chose :</p>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm">
              {neighbours.map((neighbour) => (
                <li key={neighbour.id} className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex shrink-0 overflow-hidden rounded-md ring-1 ring-trait-fort">
                    {neighbour.identity.palette.colors.slice(0, 3).map((color) => (
                      <i key={color.role} className="size-5" style={{ background: color.hex }} />
                    ))}
                  </span>
                  <span className="min-w-0 truncate">
                    <span className="font-medium">{neighbour.name}</span>
                    <span className="text-brume">
                      {" "}
                      {neighbour.identity.palette.name.toLowerCase()}, {neighbour.identity.fonts.display}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      );
    case "appel":
      return (
        <>
          {number}
          <h2 className={title}>Tu appelles, le script sous les yeux</h2>
          <p className={lead}>Tu envoies la maquette par SMS pendant l&apos;appel. À la seconde où elle s&apos;ouvre, tu le sais.</p>
          <p className="voix mt-6 border-l-2 border-trait-fort pl-4 text-brume max-lg:hidden">« {proof} »</p>
        </>
      );
    default:
      return (
        <>
          {number}
          <h2 className={title}>Réservé : il disparaît pour les autres</h2>
          <p className={lead}>
            Pendant 30 jours, {business.name} est à toi. Les autres abonnés le voient verrouillé, sans nom ni téléphone&nbsp;: personne ne l&apos;appelle avant
            toi.
          </p>
          <div className="mt-7">
            <LinkButton href="/inscription" size="xl">
              Essayer gratuitement
            </LinkButton>
          </div>
        </>
      );
  }
}

/** The picture of a chapter when nothing moves. */
function Still({ id, business, identity, promptLines, sms }: ChapterProps) {
  if (id === "maquette") {
    return (
      <BrowserShot address={`${business.slug}.pignon.app`}>
        <Image src={SHOTS.atelier} alt={`Maquette du site de ${business.name}`} sizes="(min-width: 1024px) 50vw, 90vw" className="h-auto w-full" />
      </BrowserShot>
    );
  }
  if (id === "prompt") return <PromptCard identity={identity} lines={promptLines} />;
  if (id === "appel") {
    return (
      <div className="flex items-center gap-5">
        <p className="voix max-w-[32ch] rounded-2xl rounded-br-md bg-craie px-4 py-3 text-ui text-nuit-950">{sms}</p>
        <PhoneShot image={SHOTS.mobile} alt={`Maquette du site de ${business.name} sur un téléphone`} className="w-40 shrink-0" />
      </div>
    );
  }
  return <span aria-hidden="true" />;
}

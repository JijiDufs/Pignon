"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy } from "lucide-react";
import { PlanGate } from "@/components/pignon/plan-gate";
import { SitePlan } from "@/components/pignon/site-plan";
import { Segmented } from "@/components/pricing/segmented";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildPromptKit, getDa, getIdentity, getSector, SECTION_LABEL, SERVICES_TITLE, TOOLS, type SiteIdentity, type ToolId } from "@/lib/data";
import type { Business, DaId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Section } from "./section";

const TOOL_OPTIONS = (Object.keys(TOOLS) as ToolId[]).map((id) => ({ value: id, label: TOOLS[id].label }));

/**
 * The site to build for this business: the identity dealt to it alone, then the prompts that build it.
 * The identity follows the art direction shown in the mockup above, so what is sent is what gets built.
 */
export function SiteBrief({ business, da }: { business: Business; da: DaId }) {
  const [tool, setTool] = useState<ToolId>("generateur");
  // Prompts copied so far, per tool and art direction: the steps tick themselves as the subscriber goes.
  const [copied, setCopied] = useState<string[]>([]);
  const identity = getIdentity(business, da);
  const kit = buildPromptKit(business, da, tool);
  const sector = getSector(business.sector);
  const key = (id: string) => `${da}:${tool}:${id}`;

  const copy = async (id: string, text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied((list) => (list.includes(key(id)) ? list : [...list, key(id)]));
    toast.success(`${label} copié`, { description: `${business.name}, direction ${getDa(da).name}` });
  };

  return (
    <Section
      id="prompt"
      title="Le site à créer"
      lead={`Une identité composée pour ${business.name} et pour lui seul : aucun autre ${sector.label.toLowerCase()} de ${business.address.city} n'a la même. Les prompts la décrivent point par point.`}
    >
      <IdentityCard business={business} identity={identity} />

      <PlanGate feature="all-da-prompts" title="Les prompts prêts à coller" className="mt-6 rounded-xl">
        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm text-brume">Tu construis avec</p>
              <Segmented label="Outil de création" value={tool} onChange={setTool} options={TOOL_OPTIONS} />
            </div>
            <p className="text-ui text-pave">{TOOLS[tool].examples}</p>
          </div>

          <Tabs defaultValue="etapes" className="mt-6">
            <TabsList className="h-10 bg-nuit-700 p-1">
              <TabsTrigger value="etapes" className="px-3.5 data-active:bg-nuit-800">
                Pas à pas, {kit.steps.length} prompts
              </TabsTrigger>
              <TabsTrigger value="complet" className="px-3.5 data-active:bg-nuit-800">
                En un seul prompt
              </TabsTrigger>
            </TabsList>

            <TabsContent value="etapes" className="mt-4 text-base">
              <p className="mb-2 max-w-[62ch] text-sm text-brume">
                Colle-les l&apos;un après l&apos;autre dans la même conversation. Tu vérifies le résultat entre chaque : c&apos;est ce qui donne les
                meilleurs sites.
              </p>
              <Accordion className="border-t border-trait">
                {kit.steps.map((step, index) => {
                  const done = copied.includes(key(step.id));
                  return (
                    <AccordionItem key={step.id} value={step.id} className="border-trait">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={cn("cote grid size-7 shrink-0 place-items-center rounded-full text-ui", done ? "bg-craie text-nuit-950" : "bg-nuit-700 text-brume")}
                        >
                          {done ? <Check className="size-3.5" /> : index + 1}
                        </span>
                        {/* The kit's trigger sits in a heading that does not stretch by itself. */}
                        <div className="min-w-0 flex-1 [&>*]:w-full">
                          <AccordionTrigger className="py-3.5 hover:no-underline">
                            <span className="min-w-0">
                              <span className="block text-[0.9375rem] font-medium">
                                {step.title}
                                {done && <span className="sr-only"> (copié)</span>}
                              </span>
                              <span className="block text-ui font-normal text-brume">{step.goal}</span>
                            </span>
                          </AccordionTrigger>
                        </div>
                        <Button variant={done ? "ghost" : "outline"} size="sm" className={cn(!done && "bg-nuit-800")} onClick={() => copy(step.id, step.text, `Prompt ${index + 1}`)}>
                          <Copy aria-hidden="true" />
                          Copier
                        </Button>
                      </div>
                      <AccordionContent className="pb-4 pl-10">
                        <PromptText text={step.text} label={`Prompt ${index + 1} : ${step.title}`} />
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </TabsContent>

            <TabsContent value="complet" className="mt-4 text-base">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-[52ch] text-sm text-brume">Tout le brief d&apos;un coup, pour un premier jet rapide.</p>
                <Button variant="outline" className="bg-nuit-800" onClick={() => copy("complet", kit.complete, "Prompt complet")}>
                  <Copy aria-hidden="true" />
                  Copier le prompt
                </Button>
              </div>
              <PromptText text={kit.complete} label="Prompt complet" />
            </TabsContent>
          </Tabs>

          <div className="mt-8 border-t border-trait pt-5">
            <h3 className="titre text-base">Les photos à demander au commerçant</h3>
            <p className="mt-1 text-sm text-brume">Le site attend de vraies images, jamais des photos de banque. Cinq suffisent.</p>
            <ol className="mt-3 grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2">
              {kit.photos.map((photo, index) => (
                <li key={photo} className="flex gap-2.5">
                  <span className="cote text-pave">{index + 1}</span>
                  {photo}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </PlanGate>
    </Section>
  );
}

function PromptText({ text, label }: { text: string; label: string }) {
  return (
    <pre
      tabIndex={0}
      aria-label={label}
      className="scrollbar-fin max-h-80 overflow-y-auto rounded-xl bg-nuit-700 p-4 font-mono text-ui leading-relaxed whitespace-pre-wrap text-brume"
    >
      {text}
    </pre>
  );
}

/** The identity at a glance: the plan of the page drawn in its own colours, then what the site is made of. */
function IdentityCard({ business, identity }: { business: Business; identity: SiteIdentity }) {
  const traits = [
    { label: "Premier écran", value: identity.hero.label },
    { label: "Élément signature", value: identity.signature.label },
    { label: "Ton", value: identity.tone.label },
    { label: "Images", value: identity.photo.label },
    { label: "Mouvement", value: identity.motion.label },
  ];
  const sections = ["Premier écran", ...identity.order.map((id) => (id === "prestations" ? SERVICES_TITLE[business.sector] : SECTION_LABEL[id])), "Horaires et accès"];

  return (
    <div className="grid gap-6 rounded-2xl bg-nuit-800 p-5 shadow-flottant sm:grid-cols-[132px_minmax(0,1fr)] sm:p-6">
      <SitePlan identity={identity} />

      <div className="min-w-0">
        <p className="text-sm text-brume">Palette « {identity.palette.name} »</p>
        <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-3">
          {identity.palette.colors.map((color) => (
            <li key={color.role} className="flex items-center gap-2.5">
              <span aria-hidden="true" className="size-9 shrink-0 rounded-lg ring-1 ring-trait-fort ring-inset" style={{ background: color.hex }} />
              <span className="leading-tight">
                <span className="block text-sm font-medium">{color.name}</span>
                <span className="cote block text-2xs text-pave">{color.hex}</span>
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-5 grid gap-x-8 gap-y-3 border-t border-trait pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ui text-pave">Typographies</dt>
            <dd className="font-medium">
              {identity.fonts.display}
              {identity.fonts.text !== identity.fonts.display && <span className="font-normal text-brume"> et {identity.fonts.text}</span>}
            </dd>
          </div>
          {traits.map((trait) => (
            <div key={trait.label}>
              <dt className="text-ui text-pave">{trait.label}</dt>
              <dd className="font-medium">{trait.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 border-t border-trait pt-4 text-ui text-pave">
          Ordre de la page : <span className="text-brume">{sections.join(", ")}</span>
        </p>
      </div>
    </div>
  );
}

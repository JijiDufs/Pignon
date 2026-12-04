"use client";

import { Clock, PhoneCall } from "lucide-react";
import { LinkButton } from "@/components/pignon/link-button";
import { PlanGate } from "@/components/pignon/plan-gate";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Business, CallScript } from "@/lib/types";
import { Section } from "./section";

/** What to say on the phone: the best moment, the four steps, the objections. */
export function ScriptBlock({ business, script }: { business: Business; script: CallScript }) {
  return (
    <Section
      id="script"
      title="Le script d'appel"
      lead="Écrit avec les données de ce commerce. À dire avec tes mots : c'est une trame, pas une récitation."
      action={
        <LinkButton href={`/app/coach?commerce=${business.id}`}>
          <PhoneCall aria-hidden="true" />
          Passer en mode appel
        </LinkButton>
      }
    >
      <PlanGate feature="call-script" className="rounded-xl">
        <div>
          <p className="flex items-start gap-2.5 rounded-xl bg-nuit-800/70 p-3.5 text-sm">
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-lumiere" />
            <span>
              <strong className="font-semibold">{script.bestTime}.</strong> <span className="text-brume">{script.bestTimeWhy}</span>
            </span>
          </p>

          <ol className="mt-6 flex flex-col gap-7">
            {script.steps.map((step, index) => (
              <li key={step.id} className="grid gap-x-5 gap-y-2 sm:grid-cols-[7.5rem_1fr]">
                <div>
                  <p className="text-sm font-semibold">
                    <span className="chiffres mr-1.5 text-pave">{index + 1}.</span>
                    {step.title}
                  </p>
                  <p className="chiffres mt-0.5 text-2xs text-pave">environ {step.durationSec} s</p>
                </div>
                <div>
                  <p className="voix text-lg text-craie">« {step.line} »</p>
                  <p className="mt-2 text-ui text-brume">{step.tip}</p>
                </div>
              </li>
            ))}
          </ol>

          <h3 className="titre mt-9 text-base">S&apos;il répond</h3>
          <Accordion className="mt-2">
            {script.objections.map((objection) => (
              <AccordionItem key={objection.id} value={objection.id}>
                <AccordionTrigger className="text-[0.9375rem]">« {objection.objection} »</AccordionTrigger>
                <AccordionContent>
                  <p className="voix max-w-[62ch] text-base text-craie">« {objection.answer} »</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </PlanGate>
    </Section>
  );
}

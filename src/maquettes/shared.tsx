import {
  Brush,
  CakeSlice,
  ChefHat,
  Cog,
  Croissant,
  Droplets,
  Flower,
  Flower2,
  Gauge,
  Hand,
  Lightbulb,
  Plug,
  Scissors,
  ShowerHead,
  Sparkles,
  SprayCan,
  Sprout,
  UtensilsCrossed,
  Wheat,
  Wine,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Fragment } from "react";
import type { SiteIdentity } from "@/lib/data";
import type { SectorId } from "@/lib/types";

/** Three emblems per trade, used by every art direction where a real site would show photos. */
export const SECTOR_ART: Record<SectorId, [LucideIcon, LucideIcon, LucideIcon]> = {
  garage: [Wrench, Cog, Gauge],
  restaurant: [UtensilsCrossed, ChefHat, Wine],
  hairdresser: [Scissors, SprayCan, Brush],
  bakery: [Croissant, Wheat, CakeSlice],
  plumber: [ShowerHead, Wrench, Droplets],
  beauty: [Sparkles, Flower, Hand],
  florist: [Flower2, Sprout, Scissors],
  electrician: [Zap, Plug, Lightbulb],
};

export { PHOTO_CAPTION, SERVICES_TITLE } from "@/lib/data/reference";

export const SECTIONS = [
  { href: "#prestations", label: "Prestations" },
  { href: "#atouts", label: "Points forts" },
  { href: "#a-propos", label: "À propos" },
  { href: "#avis", label: "Avis" },
  { href: "#infos", label: "Horaires et accès" },
];

type SectionId = SiteIdentity["order"][number];

/** The anchors of the header, in the order this shop shows its sections. */
export function orderedSections(order: SectionId[]) {
  return [...order.flatMap((id) => SECTIONS.filter((section) => section.href === `#${id}`)), SECTIONS[SECTIONS.length - 1]];
}

/** The sections of a template, in the order dealt to this shop. A template may not have them all. */
export function Ordered({ order, blocks }: { order: SectionId[]; blocks: Partial<Record<SectionId, React.ReactNode>> }) {
  return order.map((id) => (blocks[id] ? <Fragment key={id}>{blocks[id]}</Fragment> : null));
}

/** "04 65 71 12 34" → "tel:+33465711234" */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:${digits.startsWith("0") ? `+33${digits.slice(1)}` : digits}`;
}

/** 4.7 → "4,7" */
export function note(rating: number): string {
  return rating.toFixed(1).replace(".", ",");
}

/** The contact form of every mockup: looks real, sends nothing, says so. */
export function DemoForm({ className, fieldClassName, buttonClassName }: { className?: string; fieldClassName?: string; buttonClassName?: string }) {
  return (
    <form className={className} aria-label="Formulaire de contact (démonstration)">
      <label style={{ display: "block" }}>
        <span>Votre nom</span>
        <input type="text" name="nom" autoComplete="off" className={fieldClassName} disabled />
      </label>
      <label style={{ display: "block" }}>
        <span>Votre téléphone</span>
        <input type="tel" name="telephone" autoComplete="off" className={fieldClassName} disabled />
      </label>
      <label style={{ display: "block" }}>
        <span>Votre message</span>
        <textarea name="message" rows={3} className={fieldClassName} disabled />
      </label>
      <button type="button" disabled className={buttonClassName}>
        Formulaire de démonstration
      </button>
    </form>
  );
}

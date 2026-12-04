import type { Business, DaId, SectorId } from "../types";
import { rankInTrade } from "./businesses";
import { hashText } from "./prng";
import { getSector } from "./reference";
import { frDecimal } from "./site";

/**
 * The identity of one website: what makes the site of this shop unlike the site of the shop next door.
 * Every axis is dealt from the rank of the business among those of its trade in its city, so two garages
 * of the same town never get the same palette, and rarely the same anything else.
 * The mockup templates and the prompts both read it: what the subscriber shows is what the prompt describes.
 */

export type PaletteRole = "fond" | "texte" | "accent" | "second";
export interface PaletteColor {
  role: PaletteRole;
  /** "Bleu de travail" */
  name: string;
  hex: string;
}

export interface SitePalette {
  /** "atelier:1:3", unique inside an art direction */
  id: string;
  /** "Bleu de travail et jaune chantier" */
  name: string;
  colors: PaletteColor[];
  /** CSS custom properties read by the template of this art direction */
  vars: Record<string, string>;
}

export interface FontPairing {
  /** Position in the list of the art direction: the template loads the fonts in the same order */
  index: number;
  display: string;
  text: string;
}

export type HeroLayout = "gauche" | "droite" | "empile";
export type SectionId = "prestations" | "atouts" | "a-propos" | "avis";
export type HeroLineKind = "metier" | "note" | "depuis" | "rue" | "gerant";

interface Trait {
  label: string;
  brief: string;
}

export interface SiteIdentity {
  da: DaId;
  /** 0-based position among the businesses of the same trade in the same city */
  rank: number;
  palette: SitePalette;
  fonts: FontPairing;
  hero: Trait & { layout: HeroLayout; line: string; lineKind: HeroLineKind };
  /** Order of the sections between the top of the page and the practical information */
  order: SectionId[];
  signature: Trait;
  tone: Trait;
  photo: Trait;
  motion: Trait;
}

// ---------------------------------------------------------------------------------------------------------------------
// Colour arithmetic (sRGB). The derived shades are computed here, not in CSS, so the tests can check their contrast.

function channels(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** `amount` of `b` mixed into `a`: mix("#000000", "#ffffff", 0.25) is a dark grey. */
export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [channels(a), channels(b)];
  const blended = x.map((channel, index) => Math.round(channel + (y[index] - channel) * amount));
  return `#${blended.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** WCAG contrast ratio between two colours. */
export function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = channels(hex).map((channel) => {
      const c = channel / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (light + 0.05) / (dark + 0.05);
}

// ---------------------------------------------------------------------------------------------------------------------
// Palettes: per art direction, three grounds and five accents. A business gets the pair (rank mod 3, rank mod 5),
// which is a different pair for each of the first fifteen businesses of a trade (no trade has more than fourteen).

interface Ground {
  name: string;
  /** Background, then text */
  fond: string;
  texte: string;
  /** A second shade of the ground: deeper on dark themes, lighter (paper) on light ones */
  appui: string;
}

interface Accent {
  name: string;
  accent: string;
  second: string;
  /** Neon only: the soft tint of secondary text */
  voile?: string;
  /** Trades this accent suits best: they get it first */
  pour: SectorId[];
}

const GROUNDS: Record<DaId, Ground[]> = {
  atelier: [
    { name: "Charbon", fond: "#1B1B1E", texte: "#E8E6E1", appui: "#121214" },
    { name: "Bleu de travail", fond: "#17202B", texte: "#E4E8EC", appui: "#0F161F" },
    { name: "Vert machine", fond: "#18221D", texte: "#E6E9E2", appui: "#101813" },
  ],
  maison: [
    { name: "Lin et sapin", fond: "#F3EEE3", texte: "#1F3B2D", appui: "#FBF8F1" },
    { name: "Craie et marine", fond: "#F1EEE8", texte: "#1D2B45", appui: "#FAF8F4" },
    { name: "Rosé et cacao", fond: "#F6ECE4", texte: "#3A261D", appui: "#FCF7F2" },
  ],
  clair: [
    { name: "Blanc et ardoise", fond: "#FFFFFF", texte: "#14213D", appui: "#FFFFFF" },
    { name: "Blanc et anthracite", fond: "#FFFFFF", texte: "#1F2933", appui: "#FFFFFF" },
    { name: "Blanc et sapin nuit", fond: "#FFFFFF", texte: "#12261F", appui: "#FFFFFF" },
  ],
  neon: [
    { name: "Minuit", fond: "#140F2D", texte: "#FFFFFF", appui: "#0D0920" },
    { name: "Nuit bleue", fond: "#0B1226", texte: "#FFFFFF", appui: "#070C1A" },
    { name: "Encre verte", fond: "#0B1A17", texte: "#FFFFFF", appui: "#06110F" },
  ],
};

const ACCENTS: Record<DaId, Accent[]> = {
  atelier: [
    { name: "orange signal", accent: "#FF5B1F", second: "#8C8A85", pour: ["garage", "plumber"] },
    { name: "jaune chantier", accent: "#FFC71F", second: "#8C8A85", pour: ["electrician", "garage"] },
    { name: "bleu soudure", accent: "#4DB5FF", second: "#8C8A85", pour: ["plumber", "electrician"] },
    { name: "rouge minium", accent: "#FF5340", second: "#8C8A85", pour: ["garage", "restaurant"] },
    { name: "vert atelier", accent: "#8FE36B", second: "#8C8A85", pour: ["florist", "bakery"] },
  ],
  maison: [
    { name: "griotte et beurre", accent: "#8E2F3A", second: "#F2C14E", pour: ["bakery", "restaurant"] },
    { name: "terracotta et pêche", accent: "#A3401F", second: "#F3B28E", pour: ["restaurant", "florist"] },
    { name: "canard et sauge", accent: "#1F5F6B", second: "#BCD6AE", pour: ["florist", "beauty", "plumber"] },
    { name: "prune et rose thé", accent: "#6E2F5B", second: "#F0B9C6", pour: ["beauty", "hairdresser", "florist"] },
    { name: "olive et paille", accent: "#55641F", second: "#EAD27A", pour: ["bakery", "garage", "electrician"] },
  ],
  clair: [
    { name: "lagon", accent: "#0B7A7C", second: "#EAF4F4", pour: ["plumber", "beauty"] },
    { name: "bleu roi", accent: "#1D4ED8", second: "#EAF0FD", pour: ["electrician", "garage", "plumber"] },
    { name: "vert prairie", accent: "#177A3E", second: "#E9F5EE", pour: ["florist", "bakery"] },
    { name: "brique", accent: "#B4441B", second: "#FAEEE9", pour: ["restaurant", "bakery", "garage"] },
    { name: "violet", accent: "#6D28D9", second: "#F1EBFC", pour: ["hairdresser", "beauty"] },
  ],
  neon: [
    { name: "rose néon et citron", accent: "#FF3EA5", second: "#E6FF4D", voile: "#B8A6FF", pour: ["hairdresser", "beauty"] },
    { name: "cyan et corail", accent: "#2EE6F0", second: "#FF8A66", voile: "#9FC2FF", pour: ["restaurant", "plumber", "garage"] },
    { name: "orange vif et menthe", accent: "#FF7A1A", second: "#7CF5C4", voile: "#F2C9A8", pour: ["restaurant", "garage", "bakery"] },
    { name: "vert acide et rose", accent: "#9DFF3B", second: "#FF7AC8", voile: "#B9E6C0", pour: ["florist", "electrician"] },
    { name: "violet et or", accent: "#B98AFF", second: "#FFD84D", voile: "#D6C2FF", pour: ["beauty", "hairdresser", "electrician"] },
  ],
};

const WHITE = "#FFFFFF";
const BLACK = "#000000";

function paletteVars(da: DaId, ground: Ground, accent: Accent): Record<string, string> {
  if (da === "atelier") {
    return {
      "--atl-charbon": ground.fond,
      "--atl-suie": ground.appui,
      "--atl-fonte": mix(ground.fond, WHITE, 0.1),
      "--atl-acier": ground.texte,
      "--atl-zinc": mix(ground.texte, ground.fond, 0.1),
      "--atl-papier": mix(ground.texte, WHITE, 0.6),
      "--atl-signal": accent.accent,
      "--atl-beton": mix(ground.texte, ground.fond, 0.42),
      "--atl-beton-clair": mix(ground.texte, ground.fond, 0.2),
      "--atl-beton-fonce": mix(ground.fond, ground.texte, 0.3),
    };
  }
  if (da === "maison") {
    return {
      "--m-fond": ground.fond,
      "--m-papier": ground.appui,
      "--m-encre": ground.texte,
      "--m-encre-doux": mix(ground.texte, ground.fond, 0.22),
      "--m-clair-doux": mix(ground.fond, ground.texte, 0.12),
      "--m-ardoise": mix(ground.texte, BLACK, 0.22),
      "--m-accent": accent.accent,
      "--m-accent-fonce": mix(accent.accent, BLACK, 0.18),
      "--m-accent2": accent.second,
    };
  }
  if (da === "clair") {
    return {
      "--c-encre": ground.texte,
      "--c-accent": accent.accent,
      "--c-accent-fonce": mix(accent.accent, BLACK, 0.12),
      "--c-teinte": accent.second,
    };
  }
  const voile = accent.voile ?? mix(accent.accent, WHITE, 0.6);
  return {
    "--n-fond": ground.fond,
    "--n-fond-fonce": ground.appui,
    "--n-neon": accent.accent,
    "--n-neon-clair": mix(accent.accent, WHITE, 0.25),
    "--n-ponct": accent.second,
    "--n-voile": voile,
    "--n-texte-doux": mix(voile, WHITE, 0.5),
  };
}

/** The accents of an art direction, those that suit the trade first. A stable order: it is a permutation. */
function accentsFor(da: DaId, sector: SectorId): { accent: Accent; index: number }[] {
  return ACCENTS[da]
    .map((accent, index) => ({ accent, index }))
    .sort((a, b) => Number(b.accent.pour.includes(sector)) - Number(a.accent.pour.includes(sector)));
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Every palette an art direction can deal, for the tests and the documentation. */
export function allPalettes(da: DaId): SitePalette[] {
  return GROUNDS[da].flatMap((ground, g) => ACCENTS[da].map((accent, a) => buildPalette(da, g, a)));
}

function buildPalette(da: DaId, g: number, a: number): SitePalette {
  const ground = GROUNDS[da][g];
  const accent = ACCENTS[da][a];
  return {
    id: `${da}:${g}:${a}`,
    name: `${ground.name}, ${accent.name}`,
    colors: [
      { role: "fond", name: capitalize(ground.name.split(" et ")[0]), hex: ground.fond },
      { role: "texte", name: da === "atelier" ? "Acier" : da === "neon" ? "Blanc" : capitalize(ground.name.split(" et ")[1] ?? "encre"), hex: ground.texte },
      { role: "accent", name: capitalize(accent.name.split(" et ")[0]), hex: accent.accent },
      { role: "second", name: capitalize(accent.name.split(" et ")[1] ?? (da === "clair" ? "teinte" : "béton")), hex: accent.second },
    ],
    vars: paletteVars(da, ground, accent),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Typography: three pairings per art direction. The templates load them in this order (see each `fonts.ts`).

export const FONT_PAIRINGS: Record<DaId, { display: string; text: string }[]> = {
  atelier: [
    { display: "Barlow Condensed", text: "Barlow" },
    { display: "Oswald", text: "Source Sans 3" },
    { display: "Saira Condensed", text: "Saira" },
  ],
  maison: [
    { display: "Fraunces", text: "Karla" },
    { display: "Playfair Display", text: "Lato" },
    { display: "Cormorant Garamond", text: "Mulish" },
  ],
  clair: [
    { display: "Figtree", text: "Figtree" },
    { display: "Plus Jakarta Sans", text: "Plus Jakarta Sans" },
    { display: "Manrope", text: "Manrope" },
  ],
  neon: [
    { display: "Unbounded", text: "Sora" },
    { display: "Syne", text: "Space Grotesk" },
    { display: "Bricolage Grotesque", text: "Inter" },
  ],
};

// ---------------------------------------------------------------------------------------------------------------------
// Layout

const HERO_VISUAL: Record<DaId, string> = {
  atelier: "un panneau perforé d'atelier où sera accrochée la photo du commerce",
  maison: "une vitrine en arche qui attend la photo du commerçant",
  clair: "la fiche pratique : téléphone, adresse et horaires du jour",
  neon: "l'enseigne lumineuse du commerce, tube néon autour de son emblème",
};

const HERO_LAYOUTS: Record<HeroLayout, { label: string; brief: (visual: string) => string }> = {
  gauche: {
    label: "Accroche à gauche, visuel à droite",
    brief: (visual) => `Le titre et les deux boutons occupent la moitié gauche du premier écran. À droite : ${visual}.`,
  },
  droite: {
    label: "Visuel à gauche, accroche à droite",
    brief: (visual) => `Le premier écran s'ouvre à gauche sur ${visual}. Le titre et les deux boutons sont à droite, alignés à gauche.`,
  },
  empile: {
    label: "Accroche pleine largeur, visuel dessous",
    brief: (visual) => `Le titre, centré, prend toute la largeur du premier écran, les deux boutons dessous. Vient ensuite, en bandeau : ${visual}.`,
  },
};

/** Orders in which the list of services and the reviews are never neighbours: both are light, wide bands. */
const ORDERS: SectionId[][] = [
  ["prestations", "atouts", "a-propos", "avis"],
  ["prestations", "a-propos", "atouts", "avis"],
  ["avis", "atouts", "prestations", "a-propos"],
  ["atouts", "prestations", "a-propos", "avis"],
  ["prestations", "atouts", "avis", "a-propos"],
  ["a-propos", "prestations", "atouts", "avis"],
];

export const SECTION_LABEL: Record<SectionId, string> = {
  prestations: "Prestations et tarifs",
  atouts: "Points forts",
  "a-propos": "À propos",
  avis: "Avis clients",
};

// ---------------------------------------------------------------------------------------------------------------------
// Character

const TONES: Record<DaId, Trait[]> = {
  atelier: [
    { label: "Franc et direct", brief: "Phrases courtes, verbes d'action, aucun superlatif. On parle comme au comptoir : un prix, un délai, une parole tenue." },
    { label: "Technique et pédagogue", brief: "On explique ce qu'on fait et pourquoi, avec les mots justes du métier, sans jargon inutile." },
    { label: "Fier du travail bien fait", brief: "Un ton posé, qui montre le geste et l'outil. Le « nous » de l'équipe, jamais le « je » du vendeur." },
  ],
  maison: [
    { label: "Chaleureux, de quartier", brief: "On tutoie presque : des phrases rondes, des prénoms, le rythme d'une conversation à la porte de la boutique." },
    { label: "Gourmand et sensible", brief: "Des mots qui font sentir les matières et les saisons. Une phrase d'image, puis une information utile." },
    { label: "Sobre et soigné", brief: "Peu de mots, bien choisis. Le vouvoiement, la courtoisie d'une maison qui a du métier." },
  ],
  clair: [
    { label: "Précis et rassurant", brief: "Chaque phrase répond à une question du client : combien, quand, comment. Aucune promesse vague." },
    { label: "Simple et accueillant", brief: "Des phrases de tous les jours, à la deuxième personne. On guide le visiteur vers l'appel sans le presser." },
    { label: "Professionnel et net", brief: "Des faits, des chiffres, des engagements écrits. Le ton d'un devis bien fait." },
  ],
  neon: [
    { label: "Affirmé et joueur", brief: "Des accroches courtes, un peu de malice, des jeux sur le nom ou le métier. Jamais d'ironie sur le client." },
    { label: "Nocturne et complice", brief: "On parle à des habitués : tutoiement possible, références au quartier, rythme vif." },
    { label: "Direct et stylé", brief: "Des phrases en trois ou quatre mots, des verbes à l'impératif, puis une ligne d'explication claire." },
  ],
};

const PHOTOS: Trait[] = [
  { label: "Documentaire, lumière naturelle", brief: "Des photos prises sur place, sans mise en scène : les mains au travail, les outils, la devanture. Lumière du jour, cadrages serrés." },
  { label: "Portraits et visages", brief: "Le gérant et son équipe regardent l'objectif, dans leur décor. Une grande photo de portrait vaut mieux que dix images de banque." },
  { label: "Détails et matières", brief: "Gros plans sur les textures et les objets du métier, fond net, une seule couleur dominante par image." },
  { label: "Noir et blanc, une touche de couleur", brief: "Photos en noir et blanc contrasté, la couleur d'accent posée en aplat derrière ou en bandeau dessus." },
  { label: "Sans photo, typographie d'abord", brief: "Aucune image au lancement : de grands titres, des pictogrammes au trait, des aplats. Les photos viendront remplir des cadres prévus." },
];

const MOTIONS: Trait[] = [
  { label: "Presque immobile", brief: "Aucune animation à l'arrivée. Seuls les boutons et les liens réagissent au survol et au toucher." },
  { label: "Apparitions douces", brief: "Chaque section monte de quelques pixels en apparaissant, une seule fois, en moins de 400 ms." },
  { label: "Un seul effet signature", brief: "Une animation, pas plus : les chiffres clés comptent jusqu'à leur valeur quand ils entrent à l'écran." },
  { label: "Vivant au défilement", brief: "Le visuel du premier écran se déplace plus lentement que le texte au défilement, et un bandeau de prestations défile en continu." },
];

function streetName(business: Business): string {
  return business.address.street.replace(/^\d+\s+/, "");
}

/** The line set above the headline, and the fact of the shop the whole site leans on. */
function signatureOf(business: Business, rank: number): { line: string; lineKind: HeroLineKind; signature: Trait } {
  const sector = getSector(business.sector);
  const year = business.registeredAt.slice(0, 4);
  const city = business.address.city;
  const options: { lineKind: HeroLineKind; line: string; signature: Trait }[] = [
    {
      lineKind: "metier",
      line: `${sector.label} à ${city}`,
      signature: {
        label: "Le nom en enseigne",
        brief: `Le nom « ${business.name} » est traité comme une enseigne peinte : très grand dans le pied de page, repris en filigrane derrière une section.`,
      },
    },
    {
      lineKind: "rue",
      line: `${business.address.street}, ${city}`,
      signature: {
        label: "L'adresse en plaque de rue",
        brief: `L'adresse « ${streetName(business)} » revient comme un motif : une plaque de rue dessinée en CSS dans le premier écran et près du plan d'accès.`,
      },
    },
    {
      lineKind: "gerant",
      line: `Chez ${business.owner.firstName}, ${sector.label.toLowerCase()} à ${city}`,
      signature: {
        label: "Le prénom du gérant",
        brief: `Le site parle au nom de ${business.owner.firstName} : son prénom signe l'accroche et la section « À propos », comme une signature manuscrite.`,
      },
    },
  ];
  if (business.reviewCount >= 40 && business.rating >= 4.2) {
    options.push({
      lineKind: "note",
      line: `${frDecimal(business.rating)} sur 5, d'après ${business.reviewCount} avis`,
      signature: {
        label: "La note en très grand",
        brief: `La note de ${frDecimal(business.rating)} sur 5 est le héros visuel du site : un chiffre géant dès le premier écran, repris en tête de la section des avis.`,
      },
    });
  }
  if (Number(year) <= 2016) {
    options.push({
      lineKind: "depuis",
      line: `Depuis ${year} à ${city}`,
      signature: {
        label: "L'année d'ouverture",
        brief: `« Depuis ${year} » est le fil rouge : l'année en chiffres géants, en tampon ou en médaillon, dans le premier écran et dans « À propos ».`,
      },
    });
  }
  // The most telling facts (rating, age) are at the end of the list: walk it from the end.
  return options[options.length - 1 - (rank % options.length)];
}

// ---------------------------------------------------------------------------------------------------------------------

export function getIdentity(business: Business, da: DaId): SiteIdentity {
  const rank = rankInTrade(business);
  // A different starting point per city, so the third garage of Lille is not the third garage of Lyon.
  const shift = hashText(`${business.cityId}:${business.sector}`) % 15;
  const turn = rank + shift;

  const grounds = GROUNDS[da];
  const accents = accentsFor(da, business.sector);
  const palette = buildPalette(da, turn % grounds.length, accents[turn % accents.length].index);

  const pairings = FONT_PAIRINGS[da];
  // Shifted every three businesses, so a ground is not always married to the same fonts and the same layout.
  const fontIndex = (turn + Math.floor(turn / 3)) % pairings.length;
  const layouts: HeroLayout[] = ["gauche", "empile", "droite"];
  const layout = layouts[(turn * 2 + Math.floor(turn / 3)) % layouts.length];
  const { line, lineKind, signature } = signatureOf(business, rank);

  return {
    da,
    rank,
    palette,
    fonts: { index: fontIndex, ...pairings[fontIndex] },
    hero: { layout, label: HERO_LAYOUTS[layout].label, brief: HERO_LAYOUTS[layout].brief(HERO_VISUAL[da]), line, lineKind },
    order: ORDERS[(turn * 5 + 1) % ORDERS.length],
    signature,
    tone: TONES[da][(turn + 2) % TONES[da].length],
    photo: PHOTOS[(turn * 3) % PHOTOS.length],
    motion: MOTIONS[(turn * 3 + 1) % MOTIONS.length],
  };
}

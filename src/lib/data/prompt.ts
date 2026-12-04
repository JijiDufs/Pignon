import type { Business, DaId, SectorId } from "../types";
import { getMaquetteContent } from "./content";
import { getIdentity, SECTION_LABEL, type SectionId, type SiteIdentity } from "./identity";
import { getDa, getSector, PHOTO_CAPTION, SERVICES_TITLE, SITE_STATUS } from "./reference";
import { frDecimal } from "./site";

/**
 * The prompts that build the website of one business. Same skeleton for every shop, different in everything
 * that shows: the identity (palette, fonts, layout, signature), the words, the prices, the local keywords.
 */

export type ToolId = "generateur" | "code" | "wordpress";

export const TOOLS: Record<ToolId, { label: string; examples: string; stack: string }> = {
  generateur: {
    label: "Générateur de site",
    examples: "Lovable, v0, Bolt",
    stack:
      "Génère un site d'une seule page en React et Tailwind CSS. Regroupe tous les textes, les horaires et les prix dans un seul objet en tête de fichier, pour qu'on puisse les modifier sans toucher à la mise en page.",
  },
  code: {
    label: "Assistant de code",
    examples: "Claude Code, Cursor",
    stack:
      "Crée un projet Next.js (App Router) avec Tailwind CSS. Un composant par section dans `components/`, tout le contenu dans `content.ts`, les polices chargées avec `next/font`. La page est entièrement rendue côté serveur.",
  },
  wordpress: {
    label: "WordPress",
    examples: "Elementor, Bricks, Gutenberg",
    stack:
      "Je construis sur WordPress avec un constructeur de pages. Ne produis pas de code d'application : décris chaque section bloc par bloc (colonnes, marges, tailles, couleurs), puis donne le CSS additionnel à coller dans le thème.",
  },
};

export interface PromptStep {
  id: "socle" | "identite" | "textes" | "seo" | "finitions";
  title: string;
  /** What the site looks like once this prompt has run */
  goal: string;
  text: string;
}

export interface PromptKit {
  /** Everything in one prompt */
  complete: string;
  /** The same brief cut into prompts to paste one after the other */
  steps: PromptStep[];
  /** Photos to ask the shop owner for: no stock image, no invented picture */
  photos: string[];
  seo: LocalSeo;
}

export interface LocalSeo {
  title: string;
  description: string;
  keywords: string[];
  /** schema.org type of the business */
  schemaType: string;
  jsonLd: string;
}

/** How each art direction uses its colours and its type. No colour is named: the palette of the shop says which. */
const RULES: Record<DaId, { spirit: string; layout: string; display: string }> = {
  atelier: {
    spirit: "Un site qui parle comme on parle au comptoir : franchement. Des titres d'enseigne, de grands chiffres, la rigueur d'un atelier bien rangé.",
    layout:
      "Grands chiffres pour les prix, filets épais, hachures de chantier en séparateurs. L'accent est réservé aux boutons, aux prix et aux chiffres clés.",
    display: "condensée, très grasse, en capitales, interlignage serré",
  },
  maison: {
    spirit: "Chaleureux et soigné, comme une devanture repeinte chaque printemps. On sent le métier avant d'avoir lu une ligne.",
    layout:
      "Compositions centrées façon carte ou ardoise, petits ornements dessinés entre les sections, prix alignés par des points de conduite. La seconde couleur vient en touches : soulignements, médaillons.",
    display: "sérif généreuse, en bas de casse, l'italique pour les titres de section",
  },
  clair: {
    spirit: "Net et rassurant : beaucoup d'air, une grille stricte, et l'information utile là où on la cherche.",
    layout:
      "Grille stricte, beaucoup de blanc, blocs d'information très lisibles (téléphone, horaires, tarifs) dès le premier écran. L'accent sert aux actions, sa teinte pâle aux fonds de section.",
    display: "sans sérif grasse, interlettrage légèrement serré",
  },
  neon: {
    spirit: "Du caractère, pour une adresse qu'on reconnaît de loin et qui l'assume.",
    layout:
      "Titres très larges et massifs, un bandeau de prestations qui défile, contrastes francs sur fond sombre. L'accent pour les titres et les boutons, la seconde couleur en ponctuation.",
    display: "très large, extra-grasse, en capitales",
  },
};

const QUERY: Record<SectorId, string> = {
  garage: "garage",
  restaurant: "restaurant",
  hairdresser: "coiffeur",
  bakery: "boulangerie",
  plumber: "plombier",
  beauty: "institut de beauté",
  florist: "fleuriste",
  electrician: "électricien",
};

const SCHEMA_TYPE: Record<SectorId, string> = {
  garage: "AutoRepair",
  restaurant: "Restaurant",
  hairdresser: "HairSalon",
  bakery: "Bakery",
  plumber: "Plumber",
  beauty: "BeautySalon",
  florist: "Florist",
  electrician: "Electrician",
};

const PHOTOS: Record<SectorId, string[]> = {
  garage: ["La devanture, de face, en plein jour", "Le pont élévateur avec une voiture dessus", "Les mains du mécanicien sur un moteur", "L'équipe devant l'atelier", "Le comptoir d'accueil"],
  restaurant: ["La salle dressée, avant le service", "Le plat signature, vu de dessus", "La cuisine en plein coup de feu", "L'équipe en tablier", "La devanture le soir, lumières allumées"],
  hairdresser: ["Le salon vu depuis l'entrée", "Une coupe en cours, de dos", "Les mains et les ciseaux, en gros plan", "L'équipe devant le miroir", "Trois réalisations, avec l'accord des clients"],
  bakery: ["La vitrine le matin", "Le pétrin ou le four en action", "Les mains dans la farine", "Les pains alignés sur la grille", "L'équipe derrière le comptoir"],
  plumber: ["Le véhicule d'intervention", "Une salle de bain terminée", "Les mains au travail sous un évier", "Un chantier avant, puis après", "Le portrait de l'artisan"],
  beauty: ["La cabine de soin, lumière douce", "Les produits utilisés, en gros plan", "Les mains pendant un soin", "L'accueil et la vitrine", "Le portrait de l'équipe"],
  florist: ["La boutique vue de la rue", "Le bouquet du jour, sur fond neutre", "Les mains qui composent", "L'étal de saison", "Le portrait devant les fleurs"],
  electrician: ["Le véhicule d'intervention", "Un tableau électrique refait à neuf", "Les mains sur un câblage", "Un chantier avant, puis après", "Le portrait de l'artisan"],
};

const DAYS: Record<string, string> = {
  Lundi: "Monday",
  Mardi: "Tuesday",
  Mercredi: "Wednesday",
  Jeudi: "Thursday",
  Vendredi: "Friday",
  Samedi: "Saturday",
  Dimanche: "Sunday",
};

/** "8 h – 12 h, 14 h – 18 h 30" for a set of days → schema.org opening hours. Closed days give nothing. */
export function openingHours(days: string[], hours: string): { "@type": string; dayOfWeek: string[]; opens: string; closes: string }[] {
  const pad = (hour: string, minutes?: string) => `${hour.padStart(2, "0")}:${minutes ?? "00"}`;
  return [...hours.matchAll(/(\d{1,2}) h(?: (\d{2}))? – (\d{1,2}) h(?: (\d{2}))?/g)].map((match) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: days.map((day) => DAYS[day] ?? day),
    opens: pad(match[1], match[2]),
    closes: pad(match[3], match[4]),
  }));
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[,;:.]$/, "")}…`;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function localSeo(business: Business): LocalSeo {
  const content = getMaquetteContent(business);
  const { city, postalCode, street } = business.address;
  const query = QUERY[business.sector];
  const lead = content.specialty ? capitalize(content.specialty.keyword) : content.sectorLabel;
  const names = content.services.slice(0, 3).map((service) => service.name.toLowerCase());

  return {
    title: clip(`${business.name} | ${lead} à ${city}`, 60),
    description:
      [3, 2, 1, 0]
        .map(
          (count) =>
            `${content.sectorLabel} à ${city}, ${street}. ${count > 0 ? `${capitalize(names.slice(0, count).join(", "))}. ` : ""}${frDecimal(business.rating)} sur 5 d'après ${business.reviewCount} avis. Tél. ${business.phone}.`,
        )
        .find((text) => text.length <= 155) ?? `${content.sectorLabel} à ${city}. Tél. ${business.phone}.`,
    keywords: [
      `${query} ${city}`,
      ...(content.specialty ? [`${content.specialty.keyword} ${city}`] : []),
      `${query} ${postalCode}`,
      ...names.slice(0, 2).map((name) => `${name} ${city}`),
      business.name,
    ],
    schemaType: SCHEMA_TYPE[business.sector],
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": SCHEMA_TYPE[business.sector],
        name: business.name,
        telephone: business.phone,
        address: { "@type": "PostalAddress", streetAddress: street, postalCode, addressLocality: city, addressCountry: "FR" },
        openingHoursSpecification: [...new Set(business.hours.map((day) => day.hours))].flatMap((hours) =>
          openingHours(
            business.hours.filter((day) => day.hours === hours).map((day) => day.day),
            hours,
          ),
        ),
        url: "À COMPLÉTER : l'adresse du site",
        image: "À COMPLÉTER : la photo de la devanture",
      },
      null,
      2,
    ),
  };
}

const list = (lines: string[]) => lines.map((line) => `- ${line}`).join("\n");

function sectionBrief(id: SectionId, business: Business, identity: SiteIdentity, count: number): string {
  switch (id) {
    case "prestations":
      return `${SERVICES_TITLE[business.sector]} : les ${count} prestations, chacune avec son prix.`;
    case "atouts":
      return "Points forts : trois engagements, courts, côte à côte.";
    case "a-propos":
      return `À propos : l'histoire du commerce en deux paragraphes${identity.hero.lineKind === "depuis" ? ", avec l'année d'ouverture en très grand" : ""}.`;
    default:
      return "Avis : la note moyenne en grand, puis trois emplacements pour de vrais avis.";
  }
}

export function buildPromptKit(business: Business, daId: DaId, tool: ToolId = "generateur"): PromptKit {
  const da = getDa(daId);
  const sector = getSector(business.sector);
  const content = getMaquetteContent(business);
  const identity = getIdentity(business, daId);
  const seo = localSeo(business);
  const { city } = business.address;
  const trade = sector.label.toLowerCase();
  const year = business.registeredAt.slice(0, 4);
  const color = (role: string) => identity.palette.colors.find((item) => item.role === role);
  const swatch = (role: string) => `${color(role)?.name} ${color(role)?.hex}`;

  const rivals = business.competitors.map((rival) => `${rival.name} (à ${rival.distanceM} m, ${rival.hasSite ? "a un site" : "sans site"})`);
  const withSite = business.competitors.filter((rival) => rival.hasSite).length;
  const total = business.competitors.length;
  const rivalry =
    withSite === 0
      ? "Aucun de ses voisins n'a de site : celui-ci doit devenir la réponse évidente du quartier."
      : withSite === total
        ? "Ses voisins ont tous un site : celui-ci doit être plus clair et plus rapide que les leurs."
        : `${["Un", "Deux", "Trois"][withSite - 1] ?? withSite} de ses voisins ${withSite > 1 ? "ont" : "a"} déjà un site : celui-ci doit être plus clair et plus rapide que ${withSite > 1 ? "les leurs" : "le sien"}.`;

  const structure = [
    "En-tête fixe : le nom du commerce, les ancres vers les sections, un bouton d'appel.",
    `Premier écran, disposition « ${identity.hero.label.toLowerCase()} ». Au-dessus du titre, une ligne : « ${identity.hero.line} ».`,
    ...identity.order.map((id) => sectionBrief(id, business, identity, content.services.length)),
    "Infos pratiques : les horaires en tableau, l'adresse, le plan d'accès, un formulaire court (nom, téléphone, message).",
    "Pied de page : nom, adresse, téléphone, lien vers les mentions légales.",
  ];

  const facts = `## Le commerce
${list([
  `Nom : ${business.name}`,
  `Métier : ${sector.label} à ${city}${content.specialty ? `. Spécialité à mettre en avant : ${content.specialty.label}` : ""}`,
  `Adresse : ${content.address}`,
  `Téléphone : ${business.phone}`,
  `Horaires : ${business.hours.map((day) => `${day.day} ${day.hours.toLowerCase()}`).join(" ; ")}`,
  `Gérant : ${business.owner.firstName} ${business.owner.lastName}. Équipe : ${business.staff.toLowerCase()}`,
  `Ouvert depuis ${year}`,
  `Réputation : ${business.reviewCount} avis clients, ${frDecimal(business.rating)} sur 5`,
  `Sa présence en ligne aujourd'hui : ${SITE_STATUS[business.site.status].description}`,
])}

## À qui parle ce site
Un habitant de ${city} cherche « ${QUERY[business.sector]} ${city} » sur son téléphone. En dix secondes, il doit trouver le numéro, les horaires et une raison de choisir ${business.name}.
Autour de lui : ${rivals.join(", ")}. ${rivalry}
Action principale : « ${content.cta.primary} ». Action secondaire : appeler.`;

  const plan = `## La structure, dans cet ordre
${structure.map((line, index) => `${index + 1}. ${line}`).join("\n")}`;

  const style = `## Direction artistique : ${da.name}
${RULES[daId].spirit}

## Couleurs : palette « ${identity.palette.name} »
${list([
  `Fond : ${swatch("fond")}`,
  `Texte : ${swatch("texte")}`,
  `Accent (boutons, liens, prix) : ${swatch("accent")}`,
  `Seconde couleur : ${swatch("second")}`,
])}
${RULES[daId].layout}
N'ajoute aucune autre couleur. Vérifie le contraste du texte posé sur l'accent.

## Typographies (Google Fonts)
${list([
  `Titres : ${identity.fonts.display}, ${RULES[daId].display}`,
  identity.fonts.text === identity.fonts.display ? "Texte : la même famille, en graisse normale" : `Texte : ${identity.fonts.text}`,
])}
Aucune autre police.

## Premier écran : ${identity.hero.label.toLowerCase()}
${identity.hero.brief}

## Élément signature : ${identity.signature.label.toLowerCase()}
${identity.signature.brief}

## Images : ${identity.photo.label.toLowerCase()}
${identity.photo.brief}
En attendant les vraies photos, laisse des cadres aux bonnes proportions, légendés « ${PHOTO_CAPTION[business.sector]} ». Aucune photo de banque d'images, aucune image générée.

## Mouvement : ${identity.motion.label.toLowerCase()}
${identity.motion.brief} Respecte la préférence « mouvement réduit » du visiteur.

## À éviter
${list([
  "Trois cartes identiques alignées, une icône au-dessus de chacune.",
  "Les dégradés violets, les ombres floues partout, les émojis.",
  `Tout ce qui ferait ressembler ce site à celui d'un autre ${trade} : pas de gabarit générique.`,
])}`;

  const texts = `## Le ton : ${identity.tone.label.toLowerCase()}
${identity.tone.brief}

## Premier écran
${list([
  `Ligne au-dessus du titre : « ${identity.hero.line} »`,
  `Titre (le seul H1 de la page) : « ${content.tagline} »`,
  `Introduction : « ${content.intro} »`,
  `Bouton principal : « ${content.cta.primary} ». Bouton secondaire : « ${content.cta.secondary} »`,
])}

## ${SERVICES_TITLE[business.sector]}
${list(content.services.map((service) => `${service.name} : ${service.description}${service.price ? ` (${service.price})` : ""}`))}

## Points forts
${list(content.strengths.map((strength) => `${strength.title} : ${strength.text}`))}

## À propos : « ${content.about.title} »
${content.about.paragraphs.join("\n")}

## Avis
Affiche « ${frDecimal(business.rating)} sur 5, d'après ${business.reviewCount} avis clients ». Prévois trois emplacements marqués « Avis à venir » : les vrais seront ajoutés avec l'accord du commerçant. N'en invente aucun.`;

  const local = `## Référencement local
${list([
  `Balise title : « ${seo.title} »`,
  `Meta description : « ${seo.description} »`,
  `Un seul H1, celui du premier écran. Les H2 reprennent les titres de section : ${identity.order.map((id) => (id === "prestations" ? SERVICES_TITLE[business.sector] : SECTION_LABEL[id])).join(", ")}, Horaires et accès.`,
  `Mots-clés à placer naturellement dans les titres et les premiers paragraphes : ${seo.keywords.join(", ")}.`,
  `Nom, adresse et téléphone en texte, jamais en image, identiques partout : ${business.name}, ${content.address}, ${business.phone}.`,
  "Le numéro est cliquable (tel:), et un lien « Itinéraire » ouvre la carte.",
  `Chaque image a un texte alternatif qui dit ce qu'on voit, avec « ${QUERY[business.sector]} » et « ${city} » quand c'est naturel.`,
  "Open Graph : titre, description et image de partage.",
  "Rapide : polices en font-display swap, images en WebP aux bonnes dimensions, aucun script tiers.",
])}

Données structurées à placer dans la page (n'y ajoute pas de balisage d'avis : Google l'ignore quand un commerce se note lui-même) :
\`\`\`json
${seo.jsonLd}
\`\`\``;

  const finish = `## Finitions
${list([
  "Mobile d'abord : à 375 px de large, rien ne déborde, et le bouton d'appel reste sous le pouce dans une barre fixe en bas de l'écran.",
  "Accessibilité : contrastes AA, navigation complète au clavier, focus visible, libellés reliés aux champs du formulaire.",
  "Formulaire : nom, téléphone, message. Messages d'erreur clairs, en français. L'envoi part vers une adresse e-mail à renseigner.",
  `Mentions légales et politique de confidentialité : éditeur ${business.name}, ${content.address}. SIRET et hébergeur à compléter. Aucun cookie de suivi, donc aucun bandeau.`,
  "Favicon : l'initiale du commerce, dans la couleur d'accent.",
  "Relis tout : aucune faute, aucun texte de remplissage, aucune promesse que le commerçant n'a pas faite.",
])}
Termine par la liste de ce que le commerçant doit encore fournir : photos, vrais avis, numéro de SIRET.`;

  const role = `Tu es designer et développeur web senior. Tu crées le site vitrine de ${business.name}, ${trade} à ${city}.`;
  const unique = `Ce brief a été composé pour ce commerce et pour lui seul. Respecte-le à la lettre, sans le ramener à un modèle habituel.`;

  const steps: PromptStep[] = [
    {
      id: "socle",
      title: "Le socle",
      goal: "La page existe, avec ses sections dans le bon ordre et des textes provisoires.",
      text: `${role} Nous avançons en cinq étapes : celle-ci pose la structure, les suivantes apportent l'identité visuelle, les textes, le référencement et les finitions. N'anticipe pas sur la suite.

${TOOLS[tool].stack}

${facts}

${plan}

Pour cette étape, pose chaque section avec un texte provisoire d'une ligne et une mise en page simple, pensée d'abord pour un écran de téléphone. Pas encore de couleur ni de police particulière.`,
    },
    {
      id: "identite",
      title: "L'identité visuelle",
      goal: "Le site a ses couleurs, ses polices, son premier écran et son élément signature.",
      text: `Applique maintenant l'identité visuelle du site de ${business.name}. ${unique}

${style}`,
    },
    {
      id: "textes",
      title: "Les textes",
      goal: "Tous les textes provisoires sont remplacés par les vrais, prix compris.",
      text: `Remplace les textes provisoires par ceux-ci. Reprends-les tels quels, sans les rallonger ni les reformuler.

${texts}`,
    },
    {
      id: "seo",
      title: "Le référencement local",
      goal: `Le site est prêt à ressortir sur « ${QUERY[business.sector]} ${city} ».`,
      text: `Prépare le site de ${business.name} pour être trouvé à ${city}.

${local}`,
    },
    {
      id: "finitions",
      title: "Les finitions",
      goal: "Le site est utilisable au pouce, accessible, et dit ce qu'il reste à fournir.",
      text: `Dernière passe avant la mise en ligne du site de ${business.name}.

${finish}`,
    },
  ];

  return {
    complete: `# Site vitrine de ${business.name}

${role} ${unique}

${TOOLS[tool].stack}

${facts}

${plan}

${style}

${texts}

${local}

${finish}`,
    steps,
    photos: PHOTOS[business.sector],
    seo,
  };
}

/** The one-prompt version, for a generator. Kept for the places that only need a text. */
export function buildPrompt(business: Business, daId: DaId): string {
  return buildPromptKit(business, daId).complete;
}

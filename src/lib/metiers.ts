import { typo } from "./format";
import type { SectorId } from "./types";

/**
 * The guides of the public site: how to sell a website to one trade.
 * Only what cannot be derived lives here (the angle, the arguments, what the site must show).
 * Prices, call times, scripts, prompts and identities come from `@/lib/data`, so a guide never contradicts the application.
 * No statistic is quoted: nothing here would need a source.
 */
export interface Metier {
  sector: SectorId;
  /** URL segment: /metiers/garage */
  slug: string;
  /** With its preposition, after "vendre un site web": "à un garage auto" */
  a: string;
  /** The angle of the pitch, in two sentences */
  lead: string;
  /** Three reasons this trade needs a website, in the words its owner would accept */
  why: { title: string; text: string }[];
  /** What the site has to show, most important first */
  must: string[];
}

const GUIDES: Metier[] = [
  {
    sector: "garage",
    slug: "garage",
    a: "à un garage auto",
    lead: "Un garagiste ne veut pas un site, il veut des voitures à réparer. Parle-lui de devis, de carrosserie et de rendez-vous, jamais de design.",
    why: [
      {
        title: "La panne se cherche sur un téléphone",
        text: "Quand une voiture ne démarre plus, son propriétaire tape « garage » et le nom de sa ville, puis appelle le premier qui affiche un numéro et des horaires. Sans site, le garage dépend d'une fiche d'annuaire qu'il ne maîtrise pas.",
      },
      {
        title: "Les travaux rentables ne se devinent pas",
        text: "Carrosserie, climatisation, pré-contrôle technique : le client ignore souvent que le garage les fait. Une ligne par prestation, avec un prix de départ, fait entrer autre chose que des vidanges.",
      },
      {
        title: "La confiance se gagne avant l'appel",
        text: "Le devis respecté, le véhicule de prêt, la pièce usée qu'on montre au client : ce qui rassure tient en trois lignes sur la page d'accueil.",
      },
    ],
    must: [
      "Le téléphone et les horaires, visibles sans faire défiler",
      "Les prestations, chacune avec un prix de départ",
      "La demande de devis ou de rendez-vous en ligne",
      "Les marques et les types de véhicules pris en charge",
    ],
  },
  {
    sector: "restaurant",
    slug: "restaurant",
    a: "à un restaurant",
    lead: "Un restaurateur a déjà un compte Instagram et une fiche d'avis. Ce qui lui manque, c'est un endroit à lui, où l'on trouve la carte du jour et où l'on réserve sans passer par une plateforme.",
    why: [
      {
        title: "On choisit sa table en lisant la carte",
        text: "Avant de réserver, on veut voir les plats et les prix. Une carte en photo floue sur un réseau social, ou un PDF vieux de deux saisons, envoie le client chez le voisin.",
      },
      {
        title: "Les plateformes prennent leur part",
        text: "Une réservation qui passe par un intermédiaire coûte une commission ou un abonnement. Un bouton de réservation sur son propre site ramène ces clients en direct.",
      },
      {
        title: "Les soirs creux se remplissent en ligne",
        text: "Menu du midi, privatisation, repas de groupe : ce sont des recherches précises. Une page qui y répond travaille les jours où la salle est vide.",
      },
    ],
    must: [
      "La carte à jour, lisible sur un téléphone, avec les prix",
      "La réservation en un geste : un bouton, ou le numéro cliquable",
      "Les horaires de service et les jours de fermeture",
      "Des photos de la salle et des plats, prises sur place",
    ],
  },
  {
    sector: "hairdresser",
    slug: "coiffeur",
    a: "à un salon de coiffure",
    lead: "Un salon vit de ses habitués, et c'est son piège : le jour où deux fauteuils se libèrent, personne de nouveau ne sait qu'il existe. Le site sert à ça.",
    why: [
      {
        title: "Le rendez-vous se prend le soir",
        text: "On pense à sa coupe une fois le salon fermé. Avec la réservation en ligne, le rendez-vous se prend à 22 heures ; sans elle, il se prend ailleurs.",
      },
      {
        title: "Les tarifs évitent les appels inutiles",
        text: "Une grille claire, de la coupe à la couleur, répond à la première question de tout nouveau client et laisse le téléphone à ceux qui réservent.",
      },
      {
        title: "Le travail se montre",
        text: "Un balayage réussi convainc mieux qu'un slogan. Quelques photos des réalisations du salon donnent envie de pousser la porte.",
      },
    ],
    must: [
      "La prise de rendez-vous en ligne",
      "La grille des tarifs, de la coupe à la couleur",
      "Des photos des réalisations du salon",
      "L'adresse, les horaires et les jours d'ouverture",
    ],
  },
  {
    sector: "bakery",
    slug: "boulangerie",
    a: "à une boulangerie",
    lead: "Personne n'achète sa baguette en ligne. Mais on y cherche qui est ouvert le dimanche, qui fait les gâteaux d'anniversaire et qui livre les plateaux du lundi matin.",
    why: [
      {
        title: "Ouvert ou fermé : la première question",
        text: "Jours de fermeture, horaires du dimanche, congés d'été : c'est ce que l'on cherche d'abord sur une boulangerie, et ce que les annuaires affichent le plus mal.",
      },
      {
        title: "La commande rapporte plus que le comptoir",
        text: "Pièces montées, gâteaux d'anniversaire, plateaux pour les entreprises : ces ventes se décident à l'avance, devant un écran. Encore faut-il que la boulangerie montre qu'elle les fait.",
      },
      {
        title: "Le fait maison se raconte",
        text: "Farine locale, levain, cuisson sur place : ce qui distingue l'artisan du point chaud voisin ne se voit pas depuis le trottoir.",
      },
    ],
    must: [
      "Les horaires, les jours de fermeture et les congés",
      "Les spécialités et les produits du moment",
      "La commande de gâteaux et de plateaux, avec les délais",
      "Ce qui est fait maison, dit simplement",
    ],
  },
  {
    sector: "plumber",
    slug: "plombier",
    a: "à un plombier",
    lead: "Un plombier n'a pas de vitrine : son site est sa seule devanture. C'est le métier où l'absence de site coûte le plus cher, et où l'argument se comprend en dix secondes.",
    why: [
      {
        title: "L'urgence appelle le premier trouvé",
        text: "Avec une fuite sous l'évier, personne ne compare trois devis. On appelle le premier numéro qui s'affiche, à condition qu'il soit cliquable et que la zone d'intervention soit écrite.",
      },
      {
        title: "Le dépannage paie moins que le chantier",
        text: "Salle de bain, chauffe-eau, chaudière : ces chantiers se cherchent tranquillement, avec des photos et des exemples. Un site qui les montre fait monter le panier moyen.",
      },
      {
        title: "Rassurer avant d'ouvrir sa porte",
        text: "Faire entrer un inconnu chez soi demande de la confiance. Un nom, un visage, une assurance décennale et des avis suffisent souvent à décrocher l'appel.",
      },
    ],
    must: [
      "Le numéro cliquable en haut de chaque page",
      "Les communes où il intervient",
      "Les prestations : dépannage, salle de bain, chauffage",
      "Des photos de chantiers terminés, et les garanties",
    ],
  },
  {
    sector: "beauty",
    slug: "institut-de-beaute",
    a: "à un institut de beauté",
    lead: "Un institut vend du temps pour soi, et ses clients réservent comme ils achètent : sur leur téléphone, entre deux choses. Sans site, il laisse ce réflexe aux plateformes.",
    why: [
      {
        title: "La carte des soins fait la vente",
        text: "Durée, prix, déroulé : on réserve le soin que l'on comprend. Une carte claire vend aussi les forfaits et les cures, que personne ne demande au téléphone.",
      },
      {
        title: "Un créneau vide ne se rattrape pas",
        text: "Une heure non réservée est perdue. La réservation en ligne remplit les matins et les débuts de semaine, sans appel à passer entre deux soins.",
      },
      {
        title: "Les cartes cadeaux se vendent en ligne",
        text: "Avant les fêtes, la carte cadeau est un achat de dernière minute. L'institut qui la propose sur son site la vend ; les autres la laissent aux grandes enseignes.",
      },
    ],
    must: [
      "La carte des soins, avec les durées et les prix",
      "La réservation en ligne",
      "Les cartes cadeaux et les forfaits",
      "Des photos du lieu et des cabines",
    ],
  },
  {
    sector: "florist",
    slug: "fleuriste",
    a: "à un fleuriste",
    lead: "Un fleuriste vend de l'émotion à des gens pressés. Celui qui commande un bouquet pour le lendemain ne passe pas devant la boutique : il cherche, et tombe sur un réseau de livraison.",
    why: [
      {
        title: "Les grandes dates se jouent en ligne",
        text: "Fête des mères, Saint-Valentin, Toussaint : les commandes partent là où l'on commande en deux minutes. Sans site, l'artisan compose pour un réseau qui prend sa commission.",
      },
      {
        title: "Mariages et deuils demandent de voir",
        text: "Pour un mariage ou des obsèques, on choisit sur photos, à tête reposée. Une page par occasion, avec des réalisations, amène les commandes qui comptent.",
      },
      {
        title: "L'abonnement fidélise",
        text: "Le bouquet de la semaine pour un commerce, un cabinet ou un particulier : une offre simple à présenter en ligne, et un revenu régulier.",
      },
    ],
    must: [
      "Les bouquets et compositions du moment, avec les prix",
      "La commande et la livraison : zones, délais, horaires",
      "Une page mariage et une page deuil, avec des photos",
      "L'abonnement de fleurs, s'il en propose un",
    ],
  },
  {
    sector: "electrician",
    slug: "electricien",
    a: "à un électricien",
    lead: "Un électricien travaille chez les autres : personne ne passe devant son atelier. Son site est le seul endroit où l'on vérifie qu'il existe, qu'il est qualifié et qu'il se déplace jusqu'ici.",
    why: [
      {
        title: "La panne n'attend pas",
        text: "Plus de courant, un tableau qui saute : on appelle le premier professionnel qui affiche un numéro et sa zone d'intervention. Il faut être celui-là.",
      },
      {
        title: "Les beaux chantiers se préparent",
        text: "Mise aux normes, rénovation complète, borne de recharge : des projets que l'on mûrit en lisant et en comparant. Un site qui explique et qui montre décroche le devis.",
      },
      {
        title: "Les qualifications rassurent",
        text: "Assurance décennale, labels, garanties : pour toucher à une installation électrique, le client veut des preuves. Elles doivent se lire d'un coup d'œil.",
      },
    ],
    must: [
      "Le numéro cliquable et la zone d'intervention",
      "Les prestations : dépannage, mise aux normes, rénovation, borne de recharge",
      "Les qualifications et les assurances",
      "Des photos de chantiers et un formulaire de devis",
    ],
  },
];

export const METIERS: Metier[] = GUIDES.map((guide) => ({
  ...guide,
  lead: typo(guide.lead),
  why: guide.why.map((reason) => ({ title: typo(reason.title), text: typo(reason.text) })),
  must: guide.must.map(typo),
}));

export function getMetier(slug: string): Metier | undefined {
  return METIERS.find((metier) => metier.slug === slug);
}

export function metierPath(metier: Metier): string {
  return `/metiers/${metier.slug}`;
}

import { getSector } from "./data";
import { METIERS, metierPath } from "./metiers";

/** The public pages search engines may index, in the order of their importance. One list for the sitemap and the footer. */
export const PUBLIC_PAGES: { path: string; label: string; priority: number }[] = [
  { path: "/", label: "Accueil", priority: 1 },
  { path: "/tarifs", label: "Tarifs", priority: 0.8 },
  { path: "/metiers", label: "Métiers", priority: 0.7 },
  ...METIERS.map((metier) => ({ path: metierPath(metier), label: getSector(metier.sector).label, priority: 0.6 })),
];

import { Barlow, Barlow_Condensed, Oswald, Saira, Saira_Condensed, Source_Sans_3 } from "next/font/google";

// Three pairings, in the order of FONT_PAIRINGS.atelier (src/lib/data/identity.ts). They all set the same
// variables, so the template does not know which pairing a shop was dealt. next/font wants every option
// written out as a literal: no shared object.
const barlowCondensed = Barlow_Condensed({ weight: ["600", "700", "800"], subsets: ["latin"], display: "swap", preload: false, variable: "--font-atl-display" });
const barlow = Barlow({ weight: ["400", "500", "600"], subsets: ["latin"], display: "swap", preload: false, variable: "--font-atl-text" });
const oswald = Oswald({ weight: ["600", "700"], subsets: ["latin"], display: "swap", preload: false, variable: "--font-atl-display" });
const sourceSans = Source_Sans_3({ weight: ["400", "500", "600"], subsets: ["latin"], display: "swap", preload: false, variable: "--font-atl-text" });
const sairaCondensed = Saira_Condensed({ weight: ["600", "700", "800"], subsets: ["latin"], display: "swap", preload: false, variable: "--font-atl-display" });
const saira = Saira({ weight: ["400", "500", "600"], subsets: ["latin"], display: "swap", preload: false, variable: "--font-atl-text" });

export const ATELIER_FONTS = [
  { display: barlowCondensed, text: barlow },
  { display: oswald, text: sourceSans },
  { display: sairaCondensed, text: saira },
];

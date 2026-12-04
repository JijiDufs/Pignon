import { Cormorant_Garamond, Fraunces, Karla, Lato, Mulish, Playfair_Display } from "next/font/google";

// Three pairings, in the order of FONT_PAIRINGS.maison (src/lib/data/identity.ts). They all set the same
// variables, so the template does not know which pairing a shop was dealt. next/font wants every option
// written out as a literal: no shared object.
// Fraunces: SOFT rounds the serifs and WONK brings the leaning italics, for the hand-painted sign feel.
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz", "SOFT", "WONK"], display: "swap", preload: false, variable: "--font-m-display" });
const karla = Karla({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false, variable: "--font-m-text" });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false, variable: "--font-m-display" });
const lato = Lato({ weight: ["400", "700"], subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false, variable: "--font-m-text" });
const cormorant = Cormorant_Garamond({ weight: ["500", "600", "700"], subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false, variable: "--font-m-display" });
const mulish = Mulish({ subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false, variable: "--font-m-text" });

export const MAISON_FONTS = [
  { display: fraunces, text: karla },
  { display: playfair, text: lato },
  { display: cormorant, text: mulish },
];

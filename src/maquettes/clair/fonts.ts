import { Figtree, Manrope, Plus_Jakarta_Sans } from "next/font/google";

// Three pairings, in the order of FONT_PAIRINGS.clair (src/lib/data/identity.ts). They all set the same
// variables, so the template does not know which pairing a shop was dealt. next/font wants every option
// written out as a literal: no shared object.
const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-c" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-c" });
const manrope = Manrope({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-c" });

export const CLAIR_FONTS = [figtree, jakarta, manrope];

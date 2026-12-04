import { Bricolage_Grotesque, Inter, Sora, Space_Grotesk, Syne, Unbounded } from "next/font/google";

// Three pairings, in the order of FONT_PAIRINGS.neon (src/lib/data/identity.ts). They all set the same
// variables, so the template does not know which pairing a shop was dealt. next/font wants every option
// written out as a literal: no shared object.
const unbounded = Unbounded({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-n-display" });
const sora = Sora({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-n-text" });
const syne = Syne({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-n-display" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-n-text" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-n-display" });
const inter = Inter({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-n-text" });

export const NEON_FONTS = [
  { display: unbounded, text: sora },
  { display: syne, text: spaceGrotesk },
  { display: bricolage, text: inter },
];

#!/usr/bin/env node
/**
 * Re-takes the pictures of the mockups shown by the film of the landing page (src/components/landing/film/shots).
 * Run it with the dev server up, whenever the templates or the featured shop change:
 *
 *   node scripts/film-shots.mjs
 */
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../src/components/landing/film/shots");
// The shop the film follows: getVedette() in src/components/landing/vedette.ts (a test keeps the two in step).
const slug = "carrosserie-girard-lille";

const shots = [
  ...["atelier", "maison", "clair", "neon"].map((da) => ({ file: da, da, size: ["--w", "1280", "--h", "2400"] })),
  { file: "mobile", da: "atelier", size: ["--w", "390", "--h", "1600"] },
];

for (const { file, da, size } of shots) {
  execFileSync("node", [resolve(here, "snap.mjs"), `/m/${slug}?da=${da}&embed=1`, ...size, "--wait", "2500", "--out", resolve(out, `${file}.png`)], { stdio: "inherit" });
}

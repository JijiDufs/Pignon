import { describe, expect, test } from "vitest";
import type { DaId } from "../types";
import { scalePrice } from "./content";
import { allPalettes, contrast, getIdentity } from "./identity";
import { buildPromptKit, CITIES, DAS, getBusinesses, getMaquetteContent, SECTORS } from "./index";
import { openingHours } from "./prompt";

const DA_IDS = DAS.map((da) => da.id);

/** Every group of businesses that share a trade and a city: the neighbours that must not look alike. */
const groups = CITIES.flatMap((city) => SECTORS.map((sector) => getBusinesses(city.id).filter((business) => business.sector === sector.id)));

describe("no two shops of a trade in a city get the same site", () => {
  test("a palette is never dealt twice", () => {
    for (const group of groups) {
      for (const da of DA_IDS) {
        const palettes = group.map((business) => getIdentity(business, da).palette.id);
        expect(new Set(palettes).size).toBe(group.length);
      }
    }
  });

  test("a headline is never written twice", () => {
    for (const group of groups) {
      const headlines = group.map((business) => getMaquetteContent(business).tagline);
      expect(new Set(headlines).size).toBe(group.length);
    }
  });

  test("the other axes really vary inside a group", () => {
    const garages = groups[0];
    const identities = garages.map((business) => getIdentity(business, "atelier"));
    for (const pick of [
      (identity: (typeof identities)[number]) => identity.fonts.display,
      (identity: (typeof identities)[number]) => identity.hero.layout,
      (identity: (typeof identities)[number]) => identity.order.join(),
      (identity: (typeof identities)[number]) => identity.hero.lineKind,
      (identity: (typeof identities)[number]) => identity.tone.label,
    ]) {
      expect(new Set(identities.map(pick)).size).toBeGreaterThanOrEqual(3);
    }
  });

  test("two neighbours get prompts that share little more than their skeleton", () => {
    const [first, second] = groups[0];
    const lines = (text: string) => new Set(text.split("\n").filter((line) => line.trim().length > 30));
    const a = lines(buildPromptKit(first, "atelier").complete);
    const b = lines(buildPromptKit(second, "atelier").complete);
    const shared = [...a].filter((line) => b.has(line)).length;
    expect(shared / a.size).toBeLessThan(0.5);
  });
});

describe("every palette stays readable", () => {
  const CHECKS: Record<DaId, [text: string, background: string, minimum: number][]> = {
    atelier: [
      ["--atl-acier", "--atl-charbon", 7],
      ["--atl-charbon", "--atl-acier", 7],
      ["--atl-charbon", "--atl-signal", 4.5],
      ["--atl-signal", "--atl-suie", 4.5],
      ["--atl-beton-clair", "--atl-charbon", 4.5],
      ["--atl-beton", "--atl-charbon", 4.5],
      ["--atl-beton-fonce", "--atl-acier", 4.5],
    ],
    maison: [
      ["--m-encre", "--m-fond", 7],
      ["--m-encre-doux", "--m-fond", 4.5],
      ["--m-papier", "--m-accent", 4.5],
      ["--m-accent", "--m-fond", 4.5],
      ["--m-accent2", "--m-encre", 4.5],
      ["--m-encre", "--m-accent2", 4.5],
      ["--m-clair-doux", "--m-encre", 4.5],
      ["--m-fond", "--m-ardoise", 7],
    ],
    clair: [
      ["#FFFFFF", "--c-accent", 4.5],
      ["--c-accent", "#FFFFFF", 4.5],
      ["--c-accent-fonce", "--c-teinte", 4.5],
      ["--c-encre", "#FFFFFF", 7],
      ["--c-encre", "--c-teinte", 7],
    ],
    neon: [
      ["--n-fond", "--n-neon", 4.5],
      ["--n-neon", "--n-fond", 4.5],
      ["--n-fond", "--n-ponct", 4.5],
      ["--n-ponct", "--n-fond", 4.5],
      ["--n-voile", "--n-fond", 4.5],
      ["--n-texte-doux", "--n-fond", 7],
      ["--n-neon", "--n-fond-fonce", 4.5],
    ],
  };

  for (const da of DA_IDS) {
    test(da, () => {
      for (const palette of allPalettes(da)) {
        for (const [text, background, minimum] of CHECKS[da]) {
          const value = (token: string) => (token.startsWith("#") ? token : palette.vars[token]);
          const ratio = contrast(value(text), value(background));
          expect(ratio, `${palette.name} : ${text} sur ${background}`).toBeGreaterThanOrEqual(minimum);
        }
      }
    });
  }
});

test("prices keep their shape when a shop has its own", () => {
  expect(scalePrice("à partir de 79 €", 1.1)).toBe("à partir de 87 €");
  expect(scalePrice("baguette tradition 1,30 €", 1.05)).toBe("baguette tradition 1,40 €");
  expect(scalePrice("à partir de 1 190 €", 1.05)).toBe("à partir de 1 250 €");
  expect(scalePrice("plats de 15 à 24 €", 0.9)).toBe("plats de 14 à 22 €");
  expect(scalePrice("sur devis", 1.15)).toBe("sur devis");
});

test("opening hours become schema.org ranges, closed days disappear", () => {
  expect(openingHours(["Lundi", "Mardi"], "8 h – 12 h, 14 h – 18 h 30")).toEqual([
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday"], opens: "08:00", closes: "12:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday"], opens: "14:00", closes: "18:30" },
  ]);
  expect(openingHours(["Dimanche"], "Fermé")).toEqual([]);
});

test("the meta description of a shop never ends in the middle of a sentence", () => {
  for (const group of groups.slice(0, 16)) {
    for (const business of group) {
      const { description, title } = buildPromptKit(business, business.recommendedDas[0]).seo;
      expect(description.length).toBeLessThanOrEqual(155);
      expect(description.endsWith(".")).toBe(true);
      expect(title.length).toBeLessThanOrEqual(60);
    }
  }
});

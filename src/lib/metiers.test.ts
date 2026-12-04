import { expect, test } from "vitest";
import { getVedette } from "@/components/landing/vedette";
import { getBusinesses, getIdentity, SECTORS } from "./data";
import { typo } from "./format";
import { METIERS } from "./metiers";

test("every trade has one guide, at an address that needs no encoding", () => {
  expect(METIERS.map((metier) => metier.sector).sort()).toEqual(SECTORS.map((sector) => sector.id).sort());
  expect(new Set(METIERS.map((metier) => metier.slug)).size).toBe(METIERS.length);
  for (const metier of METIERS) {
    expect(metier.slug).toMatch(/^[a-z-]+$/);
    expect(metier.why).toHaveLength(3);
  }
});

test("the three shops a guide shows never share a palette", () => {
  for (const metier of METIERS) {
    const example = getVedette(metier.sector);
    expect(example.sector).toBe(metier.sector);
    const trio = [example, ...getBusinesses("lille").filter((item) => item.sector === metier.sector && item.id !== example.id)].slice(0, 3);
    expect(trio).toHaveLength(3);
    expect(new Set(trio.map((shop) => getIdentity(shop, example.recommendedDas[0]).palette.id)).size).toBe(3);
  }
});

test("the film still follows the shop its pictures were taken from", () => {
  // The pictures in src/components/landing/film/shots are captures of this shop: re-run scripts/film-shots.mjs if it changes.
  expect(getVedette().slug).toBe("carrosserie-girard-lille");
});

test("French punctuation keeps its space on the same line", () => {
  expect(typo("Prix : 12 € ? Oui ! « Bien »")).toBe("Prix\u00a0: 12 €\u00a0? Oui\u00a0! «\u00a0Bien\u00a0»");
});

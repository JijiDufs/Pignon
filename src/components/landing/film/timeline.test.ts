import { expect, test } from "vitest";
import { cameraAt, CHAPTERS, END, hold, timeAt } from "./timeline";

const city = { lng: 3, lat: 50 };
const shop = { lng: 3.04, lat: 50.02 };

test("the camera starts over the city, dives on the shop, and pulls back with the shop still in frame", () => {
  expect(cameraAt(0, city, shop)).toMatchObject({ lng: 3, lat: 50, zoom: 13.3 });
  const dive = cameraAt(2.2, city, shop);
  expect(dive.lng).toBeCloseTo(shop.lng);
  expect(dive.zoom).toBeCloseTo(16.6);
  const end = cameraAt(END, city, shop);
  expect(end.zoom).toBeLessThan(14);
  expect(end.lng).toBeGreaterThan(3.02);
  // Out of range times are clamped, never extrapolated.
  expect(cameraAt(99, city, shop)).toEqual(cameraAt(END, city, shop));
  expect(cameraAt(-1, city, shop)).toEqual(cameraAt(0, city, shop));
});

test("the camera never jumps and its orbit never turns back", () => {
  let previous = cameraAt(0, city, shop);
  for (let t = 0.01; t <= END; t += 0.01) {
    const view = cameraAt(t, city, shop);
    expect(view.bearing).toBeGreaterThanOrEqual(previous.bearing - 1e-9);
    expect(Math.abs(view.zoom - previous.zoom)).toBeLessThan(0.08);
    previous = view;
  }
});

test("scroll positions map to chapter time", () => {
  const heights = CHAPTERS.map((chapter) => chapter.vh * 10);
  const tops = heights.map((_, index) => heights.slice(0, index).reduce((sum, height) => sum + height, 0));
  expect(timeAt(0, tops, heights)).toBe(0);
  expect(timeAt(tops[2], tops, heights)).toBe(2);
  expect(timeAt(tops[2] + heights[2] / 2, tops, heights)).toBe(2.5);
  expect(timeAt(1e9, tops, heights)).toBe(END);
  expect(hold(0)).toBe(0);
});

/**
 * The film of the landing page: one continuous shot over the 3D city, driven by the scroll.
 * Time is counted in chapters: 2.5 is halfway through the third chapter. Everything on the stage
 * (camera, devices, labels) is keyed on that time, so the text and the picture cannot drift apart.
 */

export const CHAPTERS = [
  { id: "hero", label: "La ville", vh: 100 },
  { id: "score", label: "Le score", vh: 140 },
  { id: "maquette", label: "La maquette", vh: 230 },
  { id: "prompt", label: "Le prompt", vh: 150 },
  { id: "appel", label: "L'appel", vh: 150 },
  { id: "reserve", label: "La réservation", vh: 140 },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];

/** Share of a chapter during which its text stays pinned: the rest is the text scrolling away. */
export function hold(index: number): number {
  const { vh } = CHAPTERS[index];
  return (vh - 100) / vh;
}

/** The last instant of the film: the stage lets go when the last text has had its time. */
export const END = CHAPTERS.length - 1 + hold(CHAPTERS.length - 1);

export interface View {
  lng: number;
  lat: number;
  zoom: number;
  pitch: number;
  bearing: number;
}

interface Key extends Omit<View, "lng" | "lat"> {
  at: number;
  /** 0: over the city centre. 1: over the business the film follows. */
  toward: number;
}

// One slow orbit from the first frame to the last: the bearing only ever grows.
const KEYS: Key[] = [
  { at: 0, toward: 0, zoom: 13.3, pitch: 58, bearing: -22 },
  { at: 1, toward: 1, zoom: 15.0, pitch: 62, bearing: 0 },
  { at: 1 + hold(1), toward: 1, zoom: 15.3, pitch: 63, bearing: 8 },
  { at: 2, toward: 1, zoom: 16.6, pitch: 66, bearing: 38 },
  { at: 2 + hold(2), toward: 1, zoom: 16.6, pitch: 66, bearing: 54 },
  { at: 3, toward: 1, zoom: 16.2, pitch: 64, bearing: 64 },
  { at: 3 + hold(3), toward: 1, zoom: 16.2, pitch: 64, bearing: 70 },
  { at: 4, toward: 1, zoom: 15.6, pitch: 62, bearing: 84 },
  { at: 4 + hold(4), toward: 1, zoom: 15.6, pitch: 62, bearing: 90 },
  // The pull back stops short of the centre: the reserved shop stays in the picture, on a phone too.
  { at: 5, toward: 0.85, zoom: 14.2, pitch: 58, bearing: 112 },
  { at: END, toward: 0.8, zoom: 13.8, pitch: 55, bearing: 120 },
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the camera stands at a given time of the film. */
export function cameraAt(time: number, city: { lng: number; lat: number }, target: { lng: number; lat: number }): View {
  const t = Math.min(END, Math.max(0, time));
  const next = Math.max(
    1,
    KEYS.findIndex((key) => key.at >= t),
  );
  const [from, to] = [KEYS[next - 1], KEYS[next]];
  const k = smooth(to.at === from.at ? 1 : (t - from.at) / (to.at - from.at));
  const toward = lerp(from.toward, to.toward, k);
  return {
    lng: lerp(city.lng, target.lng, toward),
    lat: lerp(city.lat, target.lat, toward),
    zoom: lerp(from.zoom, to.zoom, k),
    pitch: lerp(from.pitch, to.pitch, k),
    bearing: lerp(from.bearing, to.bearing, k),
  };
}

/** Time of the film for a scroll position, from the measured top and height of every chapter. */
export function timeAt(anchor: number, tops: number[], heights: number[]): number {
  let index = 0;
  for (let i = 0; i < tops.length; i++) if (tops[i] <= anchor) index = i;
  const local = heights[index] > 0 ? (anchor - tops[index]) / heights[index] : 0;
  return Math.min(END, Math.max(0, index + Math.min(1, Math.max(0, local))));
}

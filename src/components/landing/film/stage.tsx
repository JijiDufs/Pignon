"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { animate, motion, useTransform, type MotionValue } from "motion/react";
import { Lock } from "lucide-react";
import { HEAT_HEX } from "@/components/pignon/heat";
import { MapBeacons, type Beacon } from "@/components/pignon/map-layers";
import { MapMarker, PignonMap, useMap } from "@/components/pignon/pignon-map";
import { DAS, getOpportunities, type SiteIdentity } from "@/lib/data";
import type { Business, City } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BrowserShot, PhoneShot, PromptCard } from "./props";
import atelier from "./shots/atelier.png";
import clair from "./shots/clair.png";
import maison from "./shots/maison.png";
import mobile from "./shots/mobile.png";
import neon from "./shots/neon.png";
import { cameraAt, hold } from "./timeline";
import { useStill, useWide } from "./use-film-time";

export const SHOTS = { atelier, maison, clair, neon, mobile };
/** The art directions in the order the device shows them: the recommended one first, and last again. */
export const TOUR = ["atelier", "maison", "clair", "neon"] as const;

/** What the scroll has reached, for everything that switches rather than slides. */
export interface Beat {
  chapter: number;
  /** Index in TOUR of the mockup on screen */
  da: number;
  /** The camera has found the shop: its column is picked out */
  found: boolean;
  /** The shop is reserved: the other columns go grey */
  reserved: boolean;
}

/** Moments of the mockup chapter at which the device changes art direction, and the one where it comes back. */
const TOUR_AT = [2 + hold(2) * 0.26, 2 + hold(2) * 0.5, 2 + hold(2) * 0.74];
const TOUR_END = 2 + hold(2) * 0.96;

export function beatAt(time: number): Beat {
  const da = time >= TOUR_END ? 0 : TOUR_AT.filter((at) => time >= at).length;
  return { chapter: Math.min(5, Math.floor(time)), da, found: time >= 0.55, reserved: time >= 4.9 };
}

interface StageProps {
  time: MotionValue<number>;
  beat: Beat;
  city: City;
  business: Business;
  identity: SiteIdentity;
  promptLines: string[];
  sms: string;
}

const GREY = "#c9ccd1";
/** The accent of the interface, as plain hex for the map canvas. */
const MINE = "#d9391a";

/** Everything pinned behind the text: the city, then the objects that come forward over it. */
export function Stage({ time, beat, city, business, identity, promptLines, sms }: StageProps) {
  const reduced = useStill();
  const wide = useWide();
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(0);
  // The pictures of the mockups are heavy and hidden at first: they are fetched once the film has started.
  const [started, setStarted] = useState(false);
  if (!started && beat.chapter >= 1) setStarted(true);

  const opportunities = useMemo(() => [...getOpportunities(city.id)].sort((a, b) => a.distanceKm - b.distanceKm), [city.id]);
  const beacons = useMemo<Beacon[]>(
    () =>
      opportunities.map((item) => ({
        id: item.id,
        lng: item.coords.lng,
        lat: item.coords.lat,
        score: item.score,
        // Once the shop is reserved it is the one colour left on the map: nobody else can call it.
        color: beat.reserved ? (item.id === business.id ? MINE : GREY) : HEAT_HEX[item.heat],
      })),
    [opportunities, beat.reserved, business.id],
  );

  // The columns rise once, like a wave from the centre, when the map is ready.
  useEffect(() => {
    if (reduced || !ready) return;
    const controls = animate(0, opportunities.length, { duration: 2.6, ease: "easeOut", onUpdate: (value) => setShown(Math.round(value)) });
    return () => controls.stop();
  }, [opportunities.length, reduced, ready]);

  const veil = useTransform(time, [1.5, 2, 4.4, 4.9], [0, 1, 1, 0]);
  // The name of the shop steps aside while an object stands in front of it.
  const label = useTransform(time, [0.5, 0.8, 1.5, 1.85, 4.55, 4.9], [0, 1, 1, 0, 0, 1]);

  // The browser: rises from the shop, shows four art directions, steps aside for the prompt.
  const tourEnd = 2 + hold(2);
  // On a wide screen it stays behind the prompt, then leaves upwards; on a narrow one there is no room for both.
  const deviceOpacity = useTransform(time, wide ? [1.5, 1.9, 3.42, 3.7] : [1.5, 1.9, tourEnd, 2.95], [0, 1, 1, 0]);
  const deviceY = useTransform(time, [1.45, 2, 3.42, 3.75], ["55%", "0%", "0%", "-16%"]);
  const deviceX = useTransform(time, [tourEnd, 3], ["0%", wide ? "-16%" : "-34%"]);
  const deviceScale = useTransform(time, [1.45, 2, tourEnd, 3], [0.72, 1, 1, 0.82]);
  const deviceRotateX = useTransform(time, [1.45, 2], [42, 6]);
  const deviceRotateY = useTransform(time, [2, tourEnd, 3], [-12, -8, 15]);
  const pageY = useTransform(time, [2, tourEnd], ["0%", "-52%"]);
  const tour = [
    useTransform(time, [TOUR_AT[0] - 0.02, TOUR_AT[0] + 0.02, TOUR_END - 0.02, TOUR_END + 0.02], [0, 1, 1, 0]),
    useTransform(time, [TOUR_AT[1] - 0.02, TOUR_AT[1] + 0.02, TOUR_END - 0.02, TOUR_END + 0.02], [0, 1, 1, 0]),
    useTransform(time, [TOUR_AT[2] - 0.02, TOUR_AT[2] + 0.02, TOUR_END - 0.02, TOUR_END + 0.02], [0, 1, 1, 0]),
  ];

  // The prompt: slides in from the right, its lines appear from top to bottom.
  const promptOpacity = useTransform(time, [2.62, 2.95, 3.5, 3.8], [0, 1, 1, 0]);
  const promptX = useTransform(time, [2.6, 3], ["40%", "0%"]);
  const promptY = useTransform(time, [3.45, 3.8], ["0%", "-40%"]);
  const promptClip = useTransform(time, [2.9, 3 + hold(3)], [62, 0]);
  const promptMask = useTransform(promptClip, (value) => `inset(0 0 ${value}% 0 round 16px)`);

  // The phone: the text message, then the notice that the shop owner is looking.
  const phoneOpacity = useTransform(time, [3.55, 3.9, 4.45, 4.8], [0, 1, 1, 0]);
  const phoneY = useTransform(time, [3.5, 4, 4.45, 4.85], ["60%", "0%", "0%", "60%"]);
  const phoneRotate = useTransform(time, [3.5, 4], [10, -4]);
  const smsOpacity = useTransform(time, [3.92, 4.02], [0, 1]);
  const smsY = useTransform(time, [3.92, 4.02], [14, 0]);
  const noticeOpacity = useTransform(time, [4.1, 4.17], [0, 1]);
  const noticeScale = useTransform(time, [4.1, 4.17], [0.92, 1]);

  return (
    <div className="relative size-full overflow-hidden bg-nuit-700 [container-type:size]">
      <div className={cn("absolute inset-0 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
        <PignonMap center={city} zoom={13.3} pitch={58} bearing={-22} interactive={false} label={`Carte en relief de ${city.name}`} onReady={() => setReady(true)}>
          <Driver time={time} city={city} business={business} />
          <MapBeacons beacons={reduced ? beacons : beacons.slice(0, shown)} selectedId={beat.found && !beat.reserved ? business.id : null} animate={!reduced} />
          <MapMarker lng={business.coords.lng} lat={business.coords.lat} anchor="top" zIndex={5}>
            <motion.span style={{ opacity: label }} className="mt-2 flex items-center gap-1.5 rounded-md bg-craie px-2 py-1 text-ui font-medium whitespace-nowrap text-nuit-950 shadow-flottant">
              {beat.reserved && <Lock aria-hidden="true" className="size-3" />}
              {beat.reserved ? "Réservé pour toi, 30 jours" : `${business.name}, ${business.score} sur 100`}
            </motion.span>
          </MapMarker>
        </PignonMap>
      </div>

      {/* The calm side: on a wide screen the text sits on the left, the scene shows through on the right. */}
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-nuit-900 from-16% via-nuit-900/80 via-34% to-transparent to-56% max-lg:hidden" />
      {/* Depth of field: the city goes soft, but stays there, when an object comes forward. */}
      <motion.div aria-hidden="true" style={{ opacity: veil }} className="absolute inset-0 bg-nuit-900/40 lg:left-[36%] lg:bg-linear-to-r lg:from-transparent lg:to-nuit-900/30 lg:to-30% lg:backdrop-blur-[2px]" />

      {/* The right edge is left to the chapter rail. */}
      <div aria-hidden="true" className="scene-3d pointer-events-none absolute inset-y-0 right-0 w-full lg:right-12 lg:w-[58%]">
        <motion.div
          style={{ opacity: deviceOpacity, x: deviceX, y: deviceY, scale: deviceScale, rotateX: deviceRotateX, rotateY: deviceRotateY }}
          className="absolute top-1/2 left-1/2 w-[min(88%,700px,118cqh)] -translate-1/2"
        >
          <BrowserShot address={`${business.slug}.pignon.app`}>
            {started &&
              TOUR.map((da, index) => (
                <motion.div key={da} style={{ opacity: index === 0 ? 1 : tour[index - 1], y: pageY }} className="absolute inset-x-0 top-0">
                  <Image src={SHOTS[da]} alt="" sizes="(min-width: 1024px) 50vw, 90vw" className="h-auto w-full" />
                </motion.div>
              ))}
          </BrowserShot>
          <p className="cote mt-3 text-center text-2xs text-brume">
            Direction artistique {DAS.find((da) => da.id === TOUR[beat.da])?.name}, {beat.da + 1} sur {TOUR.length}
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: promptOpacity, x: promptX, y: promptY, clipPath: promptMask }}
          className="absolute top-1/2 w-[min(88%,440px)] -translate-y-1/2 max-lg:left-1/2 max-lg:-translate-x-1/2 lg:right-[3%]"
        >
          <PromptCard identity={identity} lines={promptLines} />
        </motion.div>

        <motion.div style={{ opacity: phoneOpacity, y: phoneY }} className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-4 sm:gap-5">
          <div className="flex w-[min(47vw,270px)] flex-col gap-3 max-sm:text-2xs">
            <motion.p style={{ opacity: smsOpacity, y: smsY }} className="voix rounded-2xl rounded-br-md bg-craie px-4 py-3 text-ui text-nuit-950 shadow-flottant max-sm:px-3 max-sm:py-2.5 max-sm:text-2xs">
              {sms}
            </motion.p>
            <motion.p style={{ opacity: noticeOpacity, scale: noticeScale }} className="origin-top-right rounded-xl bg-nuit-800 p-3.5 shadow-halo max-sm:p-2.5">
              <span className="flex items-center gap-2 text-ui font-medium text-craie max-sm:text-2xs">
                <span className="size-2 shrink-0 rounded-full bg-lumiere" />
                {business.name} regarde sa maquette
              </span>
              <span className="mt-0.5 block pl-4 text-ui text-brume max-sm:text-2xs">À l&apos;instant. C&apos;est le moment de rappeler.</span>
            </motion.p>
          </div>
          {/* Sized on the height of the stage, so the phone is never cut on a short screen. */}
          <motion.div style={{ rotate: phoneRotate }} className="w-[min(41cqh,210px)] shrink-0">
            {started && <PhoneShot image={SHOTS.mobile} alt="" />}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

/** Moves the camera to where the film is. One jump per frame: the smoothing is done on the time itself. */
function Driver({ time, city, business }: { time: MotionValue<number>; city: City; business: Business }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const apply = (value: number) => {
      const view = cameraAt(value, city, business.coords);
      const width = map.getContainer().clientWidth;
      // On a wide screen the text takes the left of the stage: the subject is kept in the free part.
      const padding = { top: 0, bottom: 0, right: 0, left: width >= 1024 ? width * 0.4 : 0 };
      map.jumpTo({ center: [view.lng, view.lat], zoom: view.zoom, pitch: view.pitch, bearing: view.bearing, padding });
    };
    apply(time.get());
    return time.on("change", apply);
  }, [map, time, city, business.coords]);

  return null;
}

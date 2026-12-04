"use client";

import { useCallback, useEffect, useSyncExternalStore, type RefObject } from "react";
import { useMotionValue, useScroll, useSpring, type MotionValue } from "motion/react";
import { timeAt } from "./timeline";

/** Height of the sticky site header: chapters pin right under it. */
const HEADER = 64;
/** From this width the text sits beside the stage; under it, below the stage. */
const WIDE = "(min-width: 1024px)";
const STILL = "(prefers-reduced-motion: reduce)";

/** A media query as state. The server's answer is also the one used while hydrating, so the two always match. */
function useMedia(query: string, onServer: boolean): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => onServer,
  );
}

/** Whether the text sits beside the stage. */
export function useWide(): boolean {
  return useMedia(WIDE, true);
}

/** Whether the visitor asked for less motion: the film is then laid out as still pictures. */
export function useStill(): boolean {
  return useMedia(STILL, false);
}

/**
 * The time of the film, read from the scroll position and smoothed so a mouse wheel does not jerk the camera.
 * Chapters are the elements marked `data-chapitre` inside the track; on a narrow screen their text pins
 * under the stage (`data-scene`), so the reading line moves down by its height.
 */
export function useFilmTime(track: RefObject<HTMLElement | null>): MotionValue<number> {
  const { scrollY } = useScroll();
  const raw = useMotionValue(0);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let tops: number[] = [];
    let heights: number[] = [];
    let line = HEADER;

    const measure = () => {
      const chapters = [...element.querySelectorAll<HTMLElement>("[data-chapitre]")];
      tops = chapters.map((chapter) => chapter.getBoundingClientRect().top + window.scrollY);
      heights = chapters.map((chapter) => chapter.offsetHeight);
      const wide = window.matchMedia(WIDE).matches;
      line = HEADER + (wide ? 0 : (element.querySelector<HTMLElement>("[data-scene]")?.offsetHeight ?? 0));
      raw.set(timeAt(window.scrollY + line, tops, heights));
    };

    measure();
    const stop = scrollY.on("change", (y) => raw.set(timeAt(y + line, tops, heights)));
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      stop();
      observer.disconnect();
    };
  }, [track, scrollY, raw]);

  return useSpring(raw, { stiffness: 120, damping: 28, mass: 0.4 });
}

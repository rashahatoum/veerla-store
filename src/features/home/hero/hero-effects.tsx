"use client";
// Client island of the hero (besides the replay button):
// 1. marks the logo intro as played after client-side navigations to home
//    (hard loads are handled by the inline intro script);
// 2. "light on satin": a soft highlight over the fabric that follows the mouse
//    (CSS variables only, one rAF per frame; off for touch and reduced motion).

import { useEffect, useRef } from "react";
import { INTRO_DURATION_MS, INTRO_STORAGE_KEY } from "./intro";

export function HeroEffects() {
  const lightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let introTimer: number | undefined;
    try {
      if (!sessionStorage.getItem(INTRO_STORAGE_KEY)) {
        sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        introTimer = window.setTimeout(() => {
          document.documentElement.setAttribute("data-intro", "seen");
        }, INTRO_DURATION_MS);
      }
    } catch {
      // Storage unavailable: the intro may replay, which is harmless.
    }
    return () => window.clearTimeout(introTimer);
  }, []);

  useEffect(() => {
    const light = lightRef.current;
    const stage = light?.parentElement;
    if (!light || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        light.style.setProperty("--lx", `${x}%`);
        light.style.setProperty("--ly", `${y}%`);
      });
    };
    stage.addEventListener("pointermove", onMove);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={lightRef} aria-hidden="true" className="satin-light absolute inset-0 -z-10" />;
}

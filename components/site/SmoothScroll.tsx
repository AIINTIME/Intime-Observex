"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Inertial scrolling: wheel input is eased, so the page glides and settles instead of stepping.
 * Native scrolling stays underneath (scroll position, keyboard, anchors and scroll events all still work).
 * Skipped for visitors who prefer reduced motion. Renders nothing.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);
  return null;
}

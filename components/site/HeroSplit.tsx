"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { EyePupil3D } from "@/components/site/EyePupil3D";

/** Natural size of /bg.png and /bg1.png (both are the same size). */
const IMG_W = 1655;
const IMG_H = 950;

/** Slant of the dividing line: how far, as a fraction of the box height, the top and bottom ends sit either side of the centre. */
const SLANT = 0.16;
/** How quickly the line eases toward the cursor, per second. Low = slow. */
const EASE = 2.2;

/** Before the cursor moves (and until scripts run), a mostly straight line down the middle. */
const START_LEFT = "polygon(0 0, calc(50% + 8%) 0, calc(50% - 8%) 100%, 0 100%)";
const START_RIGHT = "polygon(calc(50% + 8%) 0, 100% 0, 100% 100%, calc(50% - 8%) 100%)";

/**
 * Two pictures share one box and are cut by a slanted line. bg.png shows on the left of the line and bg1.png on the right.
 * The line follows the cursor's horizontal position, eased so it glides: move left to reveal more of bg1.png,
 * move right to reveal more of bg.png. The 3D pupil sits on bg.png and is cut by the same line. Decorative only.
 */
export function HeroSplit() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 1;
    let h = 1;
    let imgLeft = 0;
    let imgWidth = 1;
    let slant = 0;
    let target = 0.5; // 0 = left edge of the screen, 1 = right edge
    let current = 0.5;
    let raf = 0;
    let last = performance.now();
    let disposed = false;

    const apply = () => {
      // Map the cursor across the picture, with room for the slant, so both ends fully reveal one picture.
      const x = imgLeft - slant + current * (imgWidth + slant * 2);
      const left = `polygon(0 0, ${x + slant}px 0, ${x - slant}px 100%, 0 100%)`;
      const right = `polygon(${x + slant}px 0, 100% 0, 100% 100%, ${x - slant}px 100%)`;
      box.style.setProperty("--clip-left", left);
      box.style.setProperty("--clip-right", right);
    };

    const layout = () => {
      const rect = box.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const scale = Math.min(w / IMG_W, h / IMG_H); // object-contain
      imgWidth = IMG_W * scale;
      imgLeft = (w - imgWidth) / 2;
      slant = h * SLANT;
      apply();
    };

    const frame = (now: number) => {
      raf = 0;
      if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      current += (target - current) * (1 - Math.exp(-EASE * dt));
      apply();
      if (Math.abs(target - current) > 0.0005) raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      target = Math.min(1, Math.max(0, event.clientX / Math.max(1, window.innerWidth)));
      if (reduceMotion) {
        current = target;
        apply();
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    layout();
    window.addEventListener("pointermove", onMove, { passive: true });
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(box);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      className="absolute inset-x-0 top-8 bottom-8 sm:top-12 sm:bottom-12"
      style={{ "--clip-left": START_LEFT, "--clip-right": START_RIGHT } as React.CSSProperties}
    >
      <Image
        src="/bg.png"
        alt=""
        fill
        priority
        unoptimized
        className="object-contain [clip-path:var(--clip-left)]"
        aria-hidden="true"
      />
      <Image
        src="/bg1.png"
        alt=""
        fill
        priority
        unoptimized
        className="object-contain [clip-path:var(--clip-right)]"
        aria-hidden="true"
      />
      <EyePupil3D />
    </div>
  );
}

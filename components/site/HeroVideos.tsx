"use client";

import { useEffect, useRef } from "react";

const VIDEOS = ["/1v.mp4", "/2v.mp4", "/3v.mp4", "/4v.mp4", "/5v.mp4", "/6v.mp4"];

/** The hero text waits for the videos, but never longer than this if one is slow or fails. */
const READY_TIMEOUT_MS = 6000;
/** Enough of a video is buffered to start playing. */
const HAVE_FUTURE_DATA = 3;

/**
 * Six equal tiles that fill the hero edge to edge with no gaps: 2 columns x 3 rows on narrow screens,
 * 3 columns x 2 rows from `md` up. Every video is cropped (object-cover) to its tile, and each tile has a dark overlay.
 * Once every video can play, the parent hero section gets `data-ready`, which releases the text animations.
 * Decorative only. Playback is paused for visitors who prefer reduced motion.
 */
export function HeroVideos() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const hero = grid.parentElement;
    const videos = Array.from(grid.querySelectorAll("video"));

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      hero?.setAttribute("data-ready", "");
    };
    const check = () => {
      if (videos.every((video) => video.readyState >= HAVE_FUTURE_DATA)) release();
    };

    for (const video of videos) {
      video.addEventListener("canplay", check);
      video.addEventListener("error", check);
    }
    check();
    const timer = window.setTimeout(release, READY_TIMEOUT_MS);

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      for (const video of videos) {
        if (query.matches) video.pause();
        else void video.play().catch(() => {});
      }
    };
    sync();
    query.addEventListener("change", sync);

    return () => {
      window.clearTimeout(timer);
      query.removeEventListener("change", sync);
      for (const video of videos) {
        video.removeEventListener("canplay", check);
        video.removeEventListener("error", check);
      }
    };
  }, []);

  return (
    <div ref={gridRef} aria-hidden="true" className="absolute inset-0 grid grid-cols-2 grid-rows-3 bg-black md:grid-cols-3 md:grid-rows-2">
      {VIDEOS.map((src) => (
        <div key={src} className="relative min-h-0 min-w-0 overflow-hidden">
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={src}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            tabIndex={-1}
          />
          <div className="absolute inset-0 bg-black/55" />
        </div>
      ))}
    </div>
  );
}

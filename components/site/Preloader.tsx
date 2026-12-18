"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { content } from "@/lib/content";

/** Shortest time the preloader stays up (measured from navigation start), so the animation can finish. */
const MIN_MS = 1800;
/** Reduced-motion visitors get a near-instant hand-off. */
const MIN_MS_REDUCED = 250;
/** Never hold the page longer than this, even if `load` is slow (big videos). */
const MAX_MS = 5000;
/** Length of the exit animation (keep in sync with `preloader-exit` in globals.css). */
const EXIT_MS = 800;

/** Releases the hero text reveal. The hero section listens for `data-ready` on itself; <html> carries it too so later visits skip the intro. */
function markReady() {
  document.documentElement.dataset.ready = "1";
  document.getElementById("top")?.setAttribute("data-ready", "");
}

/**
 * Full-screen intro: the logo scans in, a progress line fills, then the curtain lifts to reveal the hero.
 * It is in the server HTML, so it covers the page from the first paint. Once it starts to leave it marks
 * the page ready, which releases the hero text reveal (see Hero.tsx and `.hero-reveal-mask` in globals.css).
 * Only plays once per page load: client-side navigations back to the home page skip it.
 */
export function Preloader() {
  const [phase, setPhase] = useState<"show" | "exit" | "gone">("show");
  const rootRef = useRef<HTMLDivElement>(null);

  // Already played earlier in this session of the page: drop it before the browser paints.
  useLayoutEffect(() => {
    if (document.documentElement.dataset.ready) {
      markReady(); // the hero is a fresh element on a client-side return to the home page
      // Hide directly (not via state) so it is gone before the first paint.
      if (rootRef.current) rootRef.current.hidden = true;
    }
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.ready) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const min = reduce ? MIN_MS_REDUCED : MIN_MS;
    let leave: number | undefined;
    let gone: number | undefined;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      window.removeEventListener("load", onLoad);
      window.clearTimeout(failsafe);
      // performance.now() counts from navigation start, so a slow load already used up the minimum.
      leave = window.setTimeout(() => {
        markReady();
        setPhase("exit");
        gone = window.setTimeout(() => setPhase("gone"), reduce ? 0 : EXIT_MS);
      }, Math.max(0, min - performance.now()));
    };
    const onLoad = () => finish();
    const failsafe = window.setTimeout(finish, Math.max(0, MAX_MS - performance.now()));

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(failsafe);
      window.clearTimeout(leave);
      window.clearTimeout(gone);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <>
      <div
        ref={rootRef}
        className="preloader"
        data-exit={phase === "exit" ? "" : undefined}
        role="status"
        aria-label={`Loading ${content.brand.wordmark.primary} ${content.brand.wordmark.secondary}`}
        aria-hidden={phase === "exit" ? true : undefined}
      >
        <div className="preloader-stage">
          <div className="preloader-logo">
            {/* Solid black logo background: "screen" blending drops it so only the lettering and mark show. */}
            <Image src="/logo.jpeg" alt="" width={468} height={144} priority unoptimized className="h-auto w-full mix-blend-screen" />
            <span className="preloader-scan" aria-hidden="true" />
          </div>
          <div className="preloader-track" aria-hidden="true">
            <span className="preloader-fill" />
          </div>
        </div>
      </div>
      {/* Without scripts nothing would ever release the overlay or the hero text, so neutralise both. */}
      <noscript>
        <style>{`.preloader{display:none!important}.hero-reveal-mask{animation-play-state:running!important}`}</style>
      </noscript>
    </>
  );
}

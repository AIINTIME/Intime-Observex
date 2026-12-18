import { Orbitron } from "next/font/google";
import Image from "next/image";
import { AuthNav } from "@/components/auth/AuthNav";
import { HeroVideos } from "@/components/site/HeroVideos";
import { content } from "@/lib/content";

const orbitron = Orbitron({ subsets: ["latin"], weight: ["500", "900"], display: "swap" });

/**
 * Outline of the corner shape as a clip-path: a hyperbola, h(u) = 1/(u+A), where u is the distance from the right edge.
 * It is tallest at the right edge and thins out toward the left, so the top edge curves inward (concave), toward the corner.
 */
const CORNER_CLIP = (() => {
  const A = 0.14;
  const at = (u: number) => (1 / (u + A) - 1 / (1 + A)) / (1 / A - 1 / (1 + A));
  const points = Array.from({ length: 41 }, (_, i) => {
    const u = 1 - i / 40; // left edge (u = 1) to right edge (u = 0)
    return `${(i / 40) * 100}% ${(100 - at(u) * 100).toFixed(2)}%`;
  });
  return `polygon(${points.join(", ")}, 100% 100%, 0% 100%)`;
})();

/** Tailwind position classes, written out in full so they are generated. The top-left one is the bottom-right shape rotated 180 degrees. */
const CORNERS = ["right-0 bottom-0", "top-0 left-0 rotate-180"];

export function Hero() {
  const { hero } = content;
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="group/hero relative h-svh min-h-[420px] w-full overflow-hidden bg-black"
    >
      <h1 id="hero-heading" className="sr-only">
        {hero.headline}
      </h1>
      <HeroVideos />
      <a
        href="#top"
        aria-label={`${content.brand.wordmark.primary} ${content.brand.heroLabel}, back to top`}
        className="absolute top-5 left-5 z-10 inline-flex items-center gap-2 rounded mix-blend-screen sm:top-6 sm:left-8"
      >
        {/* The logo has a solid black background: "screen" blending drops it so only the lettering and mark show. */}
        <Image src="/logo.jpeg" alt="" width={468} height={144} priority unoptimized className="h-11 w-auto sm:h-14" />
      </a>
      <AuthNav />
      {/* Deep-blue hyperbolic segments in two opposite corners (bottom-right, and the same shape turned 180 degrees in the top-left). Both fade in slowly once the videos are ready. */}
      {CORNERS.map((position) => (
        <div
          key={position}
          aria-hidden="true"
          style={{ clipPath: CORNER_CLIP }}
          className={`animate-hero-corner pointer-events-none absolute ${position} z-[5] h-[min(36svh,320px)] w-[min(60vw,780px)] [animation-play-state:paused] bg-gradient-to-tl from-[#0a3d91] via-[#072a66] to-[#04163a] group-data-[ready]/hero:[animation-play-state:running] motion-reduce:animate-none`}
        />
      ))}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div className={`${orbitron.className} relative -skew-x-12 text-[min(90px,15vw)] sm:text-[min(144px,16vw)] lg:text-[min(192px,14vw)]`}>
          <p aria-hidden="true" className="hero-vision-outline hero-reveal-mask animate-hero-reveal [animation-play-state:paused] group-data-[ready]/hero:[animation-play-state:running] text-center leading-none font-black tracking-[0.02em] uppercase">
            {content.brand.heroLabel}
          </p>
          {/* Absolutely placed so VISION itself stays exactly centred. */}
          <p className="hero-reveal-mask animate-hero-reveal-late [animation-play-state:paused] group-data-[ready]/hero:[animation-play-state:running] absolute top-full right-0 mt-[-0.2em] [font-size:max(0.12em,11px)] font-medium tracking-[0.1em] whitespace-nowrap text-white [text-shadow:0_4px_14px_rgba(0,0,0,0.7)]">
            {content.hero.tagline}
          </p>
        </div>
      </div>
    </section>
  );
}

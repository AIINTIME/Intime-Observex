import { CtaSection } from "@/components/site/CtaSection";
import { FaqSection } from "@/components/site/FaqSection";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Preloader } from "@/components/site/Preloader";
import { ModulesIntro } from "@/components/site/ModulesIntro";
import { JsonLd } from "@/components/site/JsonLd";
import { SecureIntro } from "@/components/site/SecureIntro";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { VisionIntro } from "@/components/site/VisionIntro";
import { content } from "@/lib/content";

export default function HomePage() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        {content.a11y.skipToContent}
      </a>
      <main id="main">
        <ModulesIntro>
          <Hero />
        </ModulesIntro>
        <SecureIntro />
        <VisionIntro />
        <CtaSection />
        <FaqSection />
      </main>
      <Footer />
      <JsonLd />
    </>
  );
}

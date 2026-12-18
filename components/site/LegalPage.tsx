import Link from "next/link";
import { Footer } from "@/components/site/Footer";
import { Copy } from "@/components/ui/Copy";
import { content } from "@/lib/content";

type Props = {
  title: string;
  intro: string;
  sections: readonly { heading: string; body: string }[];
};

export function LegalPage({ title, intro, sections }: Props) {
  return (
    <>
      <main id="main" className="container-page max-w-3xl py-16">
        <p className="text-sm font-semibold text-muted">
          <Copy>{content.legal.todo}</Copy>
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy">{title}</h1>
        <p className="mt-4 text-lg text-muted">{intro}</p>
        {sections.map((section) => (
          <section key={section.heading} className="mt-8">
            <h2 className="text-xl font-bold text-navy">{section.heading}</h2>
            <p className="mt-2 text-muted">{section.body}</p>
          </section>
        ))}
        <p className="mt-10">
          <Link href="/" className="font-semibold text-navy underline underline-offset-4">
            {content.legal.backToHome}
          </Link>
        </p>
      </main>
      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { content } from "@/lib/content";

const { terms } = content.legal;

export const metadata: Metadata = {
  title: `${terms.title} | Intime Observex`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <LegalPage {...terms} />;
}

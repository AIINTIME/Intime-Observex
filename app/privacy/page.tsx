import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { content } from "@/lib/content";

const { privacy } = content.legal;

export const metadata: Metadata = {
  title: `${privacy.title} | Intime Observex`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <LegalPage {...privacy} />;
}

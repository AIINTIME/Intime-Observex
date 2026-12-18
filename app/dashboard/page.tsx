import type { Metadata } from "next";
import { DashboardApp } from "@/components/dashboard/DashboardApp";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Site Operations Dashboard | Vision AI",
  description: "Real-time AI vision insights, events and site status.",
  robots: { index: false, follow: false },
};

/** Rendered per request, never cached: the session is checked against the database every time. */
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  return <DashboardApp user={{ name: user.name, email: user.email }} guard />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardApp } from "@/components/dashboard/DashboardApp";

export const metadata: Metadata = { title: "Dashboard sample", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Sample-data preview with no sign in. Available in development, and in production only while DASHBOARD_PREVIEW=1, which the end-to-end tests set. It is a 404 otherwise. */
export default function DashboardSamplePage() {
  if (process.env.NODE_ENV === "production" && process.env.DASHBOARD_PREVIEW !== "1") notFound();
  return <DashboardApp user={{ name: "Sample User", email: "sample@example.com" }} />;
}

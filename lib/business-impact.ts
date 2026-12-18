/**
 * Copy for the "Client Business Impact with AI Vision" panel that follows the "How businesses transformed with vision" heading.
 * It follows the approved mockup word for word. Kept apart from lib/content.ts like lib/security-promise.ts: the figures are the
 * mockup's illustrative results, not measured data, so check them before they are shown to customers.
 */

export type ImpactIcon = "efficiency" | "quality" | "downtime" | "cost" | "resolution";

export const businessImpact = {
  title: "Client Business Impact with AI Vision",
  subtitle: "Real, measurable improvements in operational efficiency, quality and business performance after adopting Vision.",
  before: {
    title: "Before Adopting Vision",
    items: [
      "Manual monitoring and higher errors",
      "Slower issue detection and response",
      "Inconsistent quality and compliance",
      "Higher operational costs",
      "Limited real-time visibility",
    ],
  },
  after: {
    title: "After Adopting Vision",
    items: [
      "Real-time, AI-powered monitoring",
      "Instant detection and automated alerts",
      "Higher quality and compliance accuracy",
      "Lower operating and maintenance costs",
      "Complete, real-time operational visibility",
    ],
  },
  results: {
    title: "Business Improvement (Results)",
    rows: [
      { icon: "efficiency", title: "Operational Efficiency", body: "Faster, smarter operations", dir: "up", value: "32%" },
      { icon: "quality", title: "Quality Compliance", body: "Fewer defects, higher consistency", dir: "up", value: "48%" },
      { icon: "downtime", title: "Downtime", body: "Reduced unplanned stoppages", dir: "down", value: "62%" },
      { icon: "cost", title: "Operating Cost", body: "Lower monitoring and rework cost", dir: "down", value: "28%" },
      { icon: "resolution", title: "Issue Resolution Time", body: "From hours to minutes", dir: "down", value: "76%" },
    ],
  },
  outcome: {
    title: "Business\nOutcome",
    items: [
      "Higher productivity and asset utilization",
      "Improved quality and regulatory compliance",
      "Lower cost with higher operational reliability",
    ],
  },
} as const satisfies {
  title: string;
  subtitle: string;
  before: { title: string; items: readonly string[] };
  after: { title: string; items: readonly string[] };
  results: {
    title: string;
    rows: readonly { icon: ImpactIcon; title: string; body: string; dir: "up" | "down"; value: string }[];
  };
  outcome: { title: string; items: readonly string[] };
};

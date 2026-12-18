/**
 * Copy for the "Bring AI Vision to Your Operations" call to action that follows the Client Business Impact panel.
 * It follows the approved mockup word for word. Both buttons lead to the discovery form.
 */
export const ctaSection = {
  id: "get-started",
  eyebrow: { accent: "AI", rest: "VISION SOLUTIONS" },
  title: { before: "Bring", accent: "AI Vision", after: "to", second: "Your Operations" },
  lead: ["Turn real-world visuals into actionable intelligence \u2014", "improve quality, safety, efficiency and business performance."],
  features: [
    { icon: "rocket", lines: ["Quick", "Deployment"] },
    { icon: "layers", lines: ["Scalable", "& Flexible"] },
    { icon: "bars", lines: ["Measurable", "Business Impact"] },
  ],
  primary: { label: "Book a Demo", href: "#footer" },
  secondary: { label: "Talk to an Expert", href: "#footer" },
  /** The picture already carries these labels (monitoring card and four tiles), so they are read out here for screen readers. */
  artDescription:
    "An AI Vision camera watching a bottling line. A live monitoring card shows 98.2 percent normal and 1.8 percent anomaly, and one flagged bottle is marked. Tiles read Safety, Quality, Efficiency and Performance.",
} as const;

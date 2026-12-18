/**
 * Copy for the site footer. It follows the approved mockup word for word. The destinations are placeholders: only the FAQs link
 * points at a section that exists, the rest use "#" until those pages are built.
 */
export const footerSection = {
  id: "footer",
  brand: { primary: "Vision", accent: "AI" },
  tagline: ["AI Vision solutions for safer, smarter", "and more efficient operations", "across industries."],
  badges: [
    { icon: "shield", label: "Secure" },
    { icon: "bolt", label: "Scalable" },
    { icon: "layers", label: "Reliable" },
  ],
  columns: [
    {
      title: "Solutions",
      links: [
        { label: "Pothole & Fault Detection", href: "#" },
        { label: "Airport Lounge Detection", href: "#" },
        { label: "Football Ground Analytics", href: "#" },
        { label: "Industrial Monitoring", href: "#" },
        { label: "Custom Use Cases", href: "#" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Case Studies", href: "#" },
        { label: "Product Brochure", href: "#" },
        { label: "Blogs & Insights", href: "#" },
        { label: "Documentation", href: "#" },
        { label: "FAQs", href: "#faq" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "#" },
        { label: "Careers", href: "#" },
        { label: "Partners", href: "#" },
        { label: "Media", href: "#" },
        { label: "Contact Us", href: "#footer" },
      ],
    },
  ],
  subscribe: {
    title: "Stay Updated",
    body: ["Get the latest updates on AI Vision,", "new features and industry insights."],
    placeholder: "Enter your email address",
    button: "Subscribe",
    invalid: "Enter a valid email address.",
    /** Nothing receives the address yet, so the form says so instead of pretending it was saved. */
    notLive: "Sign-up is not live yet.",
  },
} as const;

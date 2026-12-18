/**
 * All page copy lives here. Edit text in this file only.
 * Labels: "[TO CONFIRM]" marks unconfirmed facts. "Roadmap" marks items that are not available.
 */

export const TO_CONFIRM = "[TO CONFIRM]";
export const CONSENT_TEXT_VERSION = "v1-draft";

export type NavItem = { label: string; href: string };
export type Badge = "Roadmap" | "Planned";

export const content = {
  brand: {
    wordmark: { primary: "INTIME", secondary: "Observex" },
    heroLabel: "Vision",
    company: "INTIME IT Services",
    positioning: "INTIME is a strategic technology and AI partner.",
  },

  meta: {
    title: "Intime Observex | Video stream analysis with human review",
    description:
      "Edge boxes detect events near your cameras. Events are logged with evidence. Your reviewers confirm them before anyone acts. Pilot programme [TO CONFIRM].",
    ogTitle: "Intime Observex",
    ogTagline: "Know what happens on your site. Confirm it before you act.",
    organizationDescription:
      "INTIME IT Services is a strategic technology and AI partner.",
  },

  a11y: {
    skipToContent: "Skip to content",
    footerNav: "Footer",
  },


  /** Heading that rises over the white screen as you scroll past the hero. One entry per line. */
  modulesIntro: {
    lines: ["Our", "Offerings"],
    /**
     * The full-screen module views that follow the heading, one after another as you keep scrolling.
     * Body text breaks where the design breaks it: one newline per line. A newline in a title is a line break.
     */
    screens: {
      farming: {
        video: "/1v.mp4",
        videoLabel: "Green crop rows swaying in a field.",
        title: "Vision In Farming",
        description:
          "Leverage Artificial Intelligence to enable smarter, more productive and sustainable farming with real-time insights and automation.",
        features: [
          { icon: "sprout", title: "Crop Monitoring", body: "Detect plant health,\ndiseases & stress early" },
          { icon: "yield", title: "Yield Prediction", body: "Forecast output with\nAI models & weather data" },
          { icon: "water", title: "Resource Optimization", body: "Smart use of water,\nfertilizer & energy" },
          { icon: "tractor", title: "Farm Automation", body: "Drones, sensors &\nAI-driven decisions" },
        ],
      },
      construction: {
        video: "/2v.mp4",
        videoLabel: "An excavator working on a construction site, seen from above.",
        title: "Vision In\nConstruction",
        description: "Real-time, AI-powered site monitoring for safety, compliance, progress tracking, and risk prevention.",
        features: [
          { icon: "hardhat", title: "Safety & Compliance", body: "Detect PPE, unsafe behavior\n& compliance violations" },
          { icon: "progress", title: "Progress Monitoring", body: "Track construction stages\n& project completion" },
          { icon: "alert", title: "Risk & Incident Alerts", body: "Real-time detection of\nhazards and anomalies" },
          { icon: "cctv", title: "Site Surveillance", body: "24×7 AI video analytics\nwith intelligent insights" },
        ],
      },
      inventory: {
        video: "/3v.mp4",
        videoLabel: "A worker walking past warehouse racking.",
        title: "Vision In\nInventory",
        description:
          "Real-time, AI-driven monitoring of warehouse loading operations for higher efficiency, safety, and throughput.",
        features: [
          { icon: "package", title: "Loading Activity\nDetection", body: "Automatically identifies\nand tracks loading operations" },
          { icon: "truck", title: "Dock Utilization", body: "Monitors dock usage,\nqueue and turnaround time" },
          { icon: "shield", title: "Safety & Compliance", body: "Detects PPE, unsafe behavior\nand operational risks" },
          { icon: "insights", title: "Operational Insights", body: "Real-time metrics, alerts\nand productivity analytics" },
        ],
      },
      food: {
        video: "/4v.mp4",
        videoLabel: "Fruit rolling along a sorting conveyor in a food processing line.",
        title: "Vision In\nFood Processing",
        description:
          "Real-time computer vision for quality control, safety,\ncompliance, and higher efficiency in food processing.",
        features: [
          { icon: "inspect", title: "Quality Inspection", body: "Detects defects, contamination\nand quality deviations" },
          { icon: "shield", title: "Food Safety &\nCompliance", body: "Ensures hygiene, SOP and\nregulatory adherence" },
          { icon: "conveyor", title: "Process Monitoring", body: "Tracks product flow, count,\nsize and grading in real time" },
          { icon: "insights", title: "Yield & Efficiency", body: "Reduces waste, improves\nconsistency and throughput" },
        ],
      },
      road: {
        video: "/5v.mp4",
        videoLabel: "People walking through a busy public concourse.",
        title: "Vision In\nCrowd Management",
        description:
          "Real-time computer vision to detect potholes, cracks and\nroad surface faults for safer, smoother and smarter mobility.",
        features: [
          { icon: "pothole", title: "Pothole Detection", body: "Automatically identifies\nand locates potholes" },
          { icon: "crack", title: "Surface Fault Analysis", body: "Detects cracks, rutting\nand surface deterioration" },
          { icon: "geo", title: "Geo-Tagged Reporting", body: "Marks faults with exact\nlocation, size and severity" },
          { icon: "insights", title: "Road Health Insights", body: "Prioritizes repairs and\ntracks network conditions\nover time" },
        ],
      },
    },
  },

  hero: {
    eyebrow: `Pilot programme ${TO_CONFIRM}`,
    tagline: "Your Intelligent Eyes",
    headline: "Know what happens on your site. Confirm it before you act.",
    subhead:
      "Edge boxes near your cameras detect events and log them with keyframes and clips. Your reviewers confirm each event before anyone acts.",
    primaryCta: "Book a discovery call",
    secondaryCta: "See how it works",
    status: "Intime Observex is not yet live.",
  },

  mock: {
    label: "Illustrative",
    ariaLabel: "Illustrative dashboard mock. It shows no real data.",
    sidebar: ["Dashboard", "Review Queue", "Alerts", "Timeline"],
    eventsTitle: "Events to review",
    states: ["Pending", "Confirmed", "Rejected"],
    timelineTitle: "Timeline",
    cameraLabel: "Camera",
  },

  outcomes: {
    heading: "What you get",
    items: [
      {
        title: "Fewer blind spots",
        body: "Cameras are watched all the time. Your team looks only where it matters.",
      },
      {
        title: "Faster review",
        body: "Each event arrives with its keyframes and clip. No searching through footage.",
      },
      {
        title: "Evidence you can trust",
        body: "Every summary and report links back to a logged event.",
      },
    ],
  },

  how: {
    id: "how-it-works",
    heading: "How it works",
    lead: "This is the design of the system. It is not yet live.",
    steps: [
      {
        title: "Detect",
        body: "Cameras feed an edge box near the site. It runs OpenCV and ONNX models and flags events.",
      },
      {
        title: "Log",
        body: "Each event is stored with keyframes and clips as evidence.",
      },
      {
        title: "Confirm",
        body: "Your reviewers confirm or reject each event. Action follows only after confirmation.",
      },
      {
        title: "Report",
        body: "Summaries and reports link back to event IDs. An LLM writes them from logged events only.",
      },
    ],
  },

  useCases: {
    id: "use-cases",
    heading: "Use cases",
    lead: "Three areas. Each starts with the events your reviewers care about.",
    items: [
      {
        title: "Construction site monitoring",
        summary: "Safety and progress across the site.",
        points: [
          { label: "PPE and work at height" },
          { label: "Exclusion zones" },
          { label: "Scaffolding" },
          { label: "Excavation" },
          { label: "Fire" },
          { label: "Vehicle conflict" },
          { label: "Access control" },
          { label: "Progress and housekeeping" },
        ],
      },
      {
        title: "Inventory loading and unloading",
        summary: "Counting and segregation at the dock and the yard.",
        points: [
          { label: "Counting and segregation by item type" },
          { label: "Direction of movement" },
          { label: "Reconciliation with gate pass and ERP" },
          { label: "Damage" },
          { label: "Forklift safety" },
          { label: "Plate reading" },
        ],
      },
      {
        title: "Agriculture and agrivoltaics",
        summary: "Field and solar plot evidence for India and Bangladesh.",
        points: [
          { label: "Crop defects" },
          { label: "Pests" },
          { label: "Weeds" },
          { label: "Growth" },
          { label: "Irrigation faults" },
          { label: "Shade zone yield evidence" },
          { label: "Soiling" },
          { label: "Thermal hotspots", badge: "Roadmap" as Badge },
          { label: "Biosensor fusion", badge: "Roadmap" as Badge },
        ],
      },
    ],
    note: `A counting pilot is the suggested first step ${TO_CONFIRM}.`,
  },

  platform: {
    id: "platform",
    heading: "Platform",
    lead: "Eighteen pages. Each one does a single job.",
    items: [
      { title: "Dashboard", body: "Site status, open reviews and recent events in one view." },
      {
        title: "Platform AI",
        body: "Describes logged events in plain language. It never counts and never decides.",
        emphasis: true,
      },
      { title: "Live Wall", body: "Watch selected cameras together on one screen." },
      { title: "Feeds", body: "Browse events by site, camera and type." },
      { title: "Channels", body: "Choose where each type of event is sent." },
      { title: "Cameras", body: "Register cameras and see their status." },
      { title: "Camera Controller", body: "Set zones, lines and detection options per camera." },
      { title: "Review Queue", body: "Confirm or reject each event with its evidence." },
      { title: "Alerts", body: "Notify the right people about confirmed events." },
      { title: "Timeline and Playback", body: "Replay the clips and keyframes around any event." },
      { title: "Safety and PPE", body: "Review helmet, vest and work at height events." },
      { title: "Dock Activity", body: "Follow loading and unloading by item and direction." },
      { title: "Plot Map and Crop Health", body: "See crop and plot evidence on a map." },
      { title: "AI Summaries", body: "Plain-language summaries written from logged events only." },
      { title: "Analytics and Reports", body: "Reports that link back to event IDs." },
      { title: "Sites and Map", body: "Manage sites and see them on a map." },
      { title: "Edge Devices", body: "Check each edge box and its model versions." },
      { title: "Cases and Tasks", body: "Turn confirmed events into cases and assign tasks." },
    ],
  },

  /** Pinned scroll section after the modules: the heading rises letter by letter and lifts away, then the promise arrives (copy: lib/security-promise.ts). */
  secureIntro: {
    lines: ["How", "Secure", "We Are"],
  },

  /** Pinned scroll section after the security panel: it fades in over that panel (which stays pinned), then the heading rises letter by letter. */
  visionIntro: {
    lines: ["How", "Businesses", "Transformed", "With Vision"],
  },

  trust: {
    id: "trust",
    heading: "Trust and governance",
    lead: "People stay in control. Data stays close to the site.",
    items: [
      {
        title: "Human in the loop",
        body: "Events are candidates. Your reviewers confirm or reject them before any action.",
      },
      {
        title: "Edge first",
        body: "By default, events and selected keyframes go to the cloud. Raw video does not.",
      },
      {
        title: "Tenant isolation",
        body: "The design keeps each customer's data apart from every other customer's.",
      },
      {
        title: "Privacy by design",
        body: `Disclosure, consent where required, redaction, retention and audit. Planned around the DPDP Act for India. Bangladesh and UAE ${TO_CONFIRM}.`,
      },
      {
        title: "Audit trail",
        body: "Reviews, changes and exports are logged with who and when.",
      },
      {
        title: "Swappable models",
        body: "Detection models can be replaced without changing the rest of the platform.",
      },
    ],
    note: "This page claims no certification or approval.",
  },

  related: {
    heading: "Related INTIME offerings",
    lead: `INTIME is a strategic technology and AI partner. Integration with Observex is ${TO_CONFIRM} for each offering below.`,
    items: [
      {
        title: "SAP Automation Hub",
        body: "ERP and SAP reconciliation.",
        badge: "Planned" as Badge,
      },
      {
        title: "Hi and Hello",
        body: "Voice briefings.",
        badge: "Roadmap" as Badge,
      },
      {
        title: "BossAI and ExecuCore",
        body: "Executive view.",
        badge: "Roadmap" as Badge,
      },
      {
        title: "INTIME Resolve",
        body: "Support tickets.",
        badge: "Planned" as Badge,
      },
      {
        title: "Forward Deployment Engineering",
        body: "Site rollout.",
        badge: "Planned" as Badge,
      },
    ],
  },

  rollout: {
    id: "rollout",
    heading: "Rollout",
    lead: `Four phases. Timelines are agreed after discovery. The pilot programme is ${TO_CONFIRM}.`,
    phases: [
      { title: "Discovery", body: "Agree the sites, the cameras and the events that matter." },
      {
        title: "Pilot and core",
        body: "Run the core events on a few cameras. Measure against ground truth from your site.",
      },
      { title: "Extension", body: "Add sites, cameras and event types." },
      { title: "Advanced", body: "Add further capabilities once they are confirmed." },
    ],
  },

  faq: {
    id: "faq",
    heading: "Questions",
    items: [
      {
        q: "How accurate is it?",
        a: "Accuracy is set only after a pilot on your site, measured against ground truth. We state no figures before then.",
      },
      {
        q: "Does the LLM count?",
        a: "No. Counts come from detection at the edge. The LLM writes summaries from logged events only.",
      },
      {
        q: "Does raw video leave the site?",
        a: "Not by default. Events and selected keyframes go to the cloud.",
      },
      {
        q: "Who confirms events?",
        a: "Your reviewers. Nothing triggers action until a person confirms.",
      },
      {
        q: "Where is data stored, and for how long?",
        a: `Data residency and retention are ${TO_CONFIRM}. We will agree both with you.`,
      },
      {
        q: "Which cameras work?",
        a: `Supported cameras are ${TO_CONFIRM}. Share your camera models on the discovery call.`,
      },
      {
        q: "Which languages are supported?",
        a: `Languages are ${TO_CONFIRM}.`,
      },
    ],
  },

  form: {
    id: "discovery-call",
    heading: "Book a discovery call",
    lead: "Tell us about your site. We use your work email to reply.",
    submit: "Book a discovery call",
    submitting: "Sending",
    required: "Required",
    optional: "Optional",
    fields: {
      name: "Name",
      email: "Work email",
      company: "Company",
      role: "Role",
      country: "Country",
      useCases: "Use cases of interest",
      siteType: "Site type",
      cameraRange: "Approximate camera count",
      message: "Message",
      consent: "Consent",
    },
    placeholders: { select: "Select" },
    options: {
      country: ["India", "Bangladesh", "UAE", "Other"],
      useCases: [
        "Construction site monitoring",
        "Inventory loading and unloading",
        "Agriculture and agrivoltaics",
      ],
      siteType: [
        "Construction site",
        "Warehouse or yard",
        "Plant or factory",
        "Farm",
        "Solar plant",
        "Agrivoltaic site",
        "Other",
      ],
      cameraRange: ["1 to 4", "5 to 16", "17 to 64", "65 or more", "Not sure yet"],
    },
    consent: {
      before: "I agree that INTIME IT Services may use these details to contact me about Intime Observex. I have read the ",
      linkText: "privacy notice",
      after: ".",
    },
    errors: {
      name: "Enter your name.",
      email: "Enter a valid work email.",
      company: "Enter your company.",
      role: "Enter your role.",
      country: "Select a country.",
      useCases: "Select at least one use case.",
      siteType: "Select a site type.",
      cameraRange: "Select a camera count.",
      message: "Keep the message under 1000 characters.",
      consent: "Consent is needed to send the form.",
    },
    success: {
      title: "Request received",
      body: "Thank you. Quote this reference when we write to you.",
      referenceLabel: "Reference ID",
    },
    failure: {
      title: "The request did not send",
      body: "Nothing was lost on this page. Check your connection and try again.",
      retry: "Try again",
    },
    rateLimited: "Too many requests from this network. Try again later.",
  },

  footer: {
    company: "INTIME IT Services",
    offices: { label: "Offices", items: ["Kolkata (HQ)", "Dhaka", "Dubai"] },
    contact: { label: "Contact", email: `contact@intime.example ${TO_CONFIRM}` },
    links: [
      { label: "Privacy notice", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ] satisfies NavItem[],
    rights: "All rights reserved.",
  },

  legal: {
    backToHome: "Back to home",
    todo: "[TO CONFIRM by legal]",
    privacy: {
      title: "Privacy notice",
      intro: "This is a placeholder. Legal review is pending.",
      sections: [
        {
          heading: "What the discovery call form collects",
          body: "Name, work email, company, role, country, use cases, site type, camera count, an optional message, and the time you gave consent. We also keep a salted hash of your network address for abuse control. We do not keep the address itself.",
        },
        {
          heading: "Why we collect it",
          body: "To contact you about Intime Observex.",
        },
        {
          heading: "Retention, rights and contact",
          body: "Retention period, your rights and the contact for requests are pending.",
        },
      ],
    },
    terms: {
      title: "Terms",
      intro: "This is a placeholder. Legal review is pending.",
      sections: [
        {
          heading: "Use of this site",
          body: "Terms of use are pending.",
        },
        {
          heading: "Product status",
          body: "Intime Observex is not yet live. Nothing on this page is an offer.",
        },
      ],
    },
  },

  notFound: {
    title: "Page not found",
    body: "The page you asked for does not exist.",
    link: "Back to home",
  },
} as const;

export type Content = typeof content;

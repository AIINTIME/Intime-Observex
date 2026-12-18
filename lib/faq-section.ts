/**
 * Copy for the "Frequently Asked Questions" section that follows the "Bring AI Vision to Your Operations" call to action.
 * The mockup shows the wording of the heading, the help card and the first answer; the other six answers are written here from
 * what the rest of the page already says (edge first, human review, pilot before accuracy figures, security promise), and
 * make no promise the page does not already make. Each answer fits three lines on the wide layout, so the list never grows
 * past the screen when one is opened. Check them before they are shown to customers.
 */
export const faqSection = {
  id: "faq",
  pill: "FAQ",
  title: "Frequently Asked Questions",
  subtitle: "Find answers to common questions about our AI Vision solution.",
  items: [
    {
      q: "What is AI Vision and how does it work?",
      a: "AI Vision uses computer vision and machine learning to analyze live or recorded video, detect relevant events (like people, objects, or anomalies) and turn them into real-time insights and actions for your business operations.",
    },
    {
      q: "What business problems can it solve?",
      a: "It helps with safety and PPE monitoring on construction sites, counting and segregation at loading docks, and crop and solar plot evidence in agriculture. Every event arrives with its keyframes and clip, so review is faster and reports link back to evidence.",
    },
    {
      q: "How is the solution deployed?",
      a: "Cameras feed an edge box near your site, which runs the detection models and logs each event with keyframes and clips. By default only events and selected keyframes go to the cloud, not raw video. Rollout starts with discovery and a pilot on a few cameras.",
    },
    {
      q: "Can it work with my existing cameras and infrastructure?",
      a: "It is designed to work from your existing camera feeds through an edge box on site. Supported camera models are still to be confirmed, so share your camera models on the discovery call and we will confirm what fits your setup.",
    },
    {
      q: "How secure is the platform and my data?",
      a: "Data is encrypted in transit and at rest, access is role based with SSO and MFA, and reviews, changes and exports are logged with who and when. Raw video stays on site by default, and each customer's data is kept apart from every other customer's.",
    },
    {
      q: "Is it scalable across multiple locations?",
      a: "Yes. The platform is organised around sites, cameras and edge devices, so you can start with a few cameras and then add sites, cameras and event types. Timelines for each step are agreed with you after discovery.",
    },
    {
      q: "How long does it take to see results?",
      a: "Timelines are agreed after discovery. A pilot runs the core events on a few of your cameras and measures them against ground truth from your site, so you see results on your own footage before you scale. We state no accuracy figures before that pilot.",
    },
  ],
  help: {
    title: "Still have questions?",
    body: "Our team is here to help you with product, deployment and business use cases.",
    primary: { label: "Talk to an Expert", href: "#footer" },
    secondary: { label: "Book a Demo", href: "#footer" },
  },
} as const;

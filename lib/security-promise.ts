/**
 * Copy for the "Our Security & Protocols Promise" panel that follows the "How secure we are" heading.
 * Kept apart from lib/content.ts on purpose: it follows the approved mockup word for word, including the
 * em dash and the ISO 27001 / SOC 2 wording that the copy rules in tests/unit/content.test.ts forbid for `content`.
 * "\n" marks the line break used on wide screens; narrow screens let the text wrap instead.
 */

export type PromiseIcon =
  | "lock"
  | "shield"
  | "privacy"
  | "database"
  | "protocols"
  | "monitor"
  | "clipboard"
  | "ai"
  | "layers"
  | "refresh"
  | "audit"
  | "cloud";

/** The longer text shown in the pop-up when a card is clicked: how it works, then what it protects for the user. */
export type PromiseDetail = { summary: string; protects: readonly string[] };
export type PromiseCard = { icon: PromiseIcon; title: string; body: string; detail: PromiseDetail };
export type PromiseBarItem = { icon: PromiseIcon; label: string };

export const securityPromise = {
  title: "Our Security & Protocols Promise",
  subtitle: "Enterprise-grade security, robust protocols and responsible AI — built to keep your data, operations and trust safe.",
  /** Cards arrive row by row: left, then right. */
  left: [
    {
      icon: "lock", title: "Data Security", body: "End-to-end encryption for data\nin transit and at rest (AES-256, TLS 1.3)",
      detail: {
        summary: "Your data is encrypted while it travels between your cameras, devices and our platform (TLS 1.3), and again while it is stored (AES-256). Only systems holding the right keys can read it, so anything intercepted on the way or taken from a disk is unreadable.",
        protects: ["Video streams and recorded footage","Detections, reports and review notes","Account details and sign-in credentials","Data moving between your sites and the cloud"],
      },
    },
    {
      icon: "shield", title: "Access Control", body: "Role-based access (RBAC),\nleast privilege and SSO/MFA",
      detail: {
        summary: "Every person gets only the access their job needs. Roles decide what each user can see or change, and sign-in is protected with single sign-on and multi-factor authentication, so a stolen password alone is not enough.",
        protects: ["Live camera views and recordings","Review queues and alert settings","Admin and billing controls","Exports and shared reports"],
      },
    },
    {
      icon: "privacy", title: "Privacy by Design", body: "Data minimization, consent, and\nregulatory compliance (DPDP Act, GDPR-ready)",
      detail: {
        summary: "We collect and keep only what the analysis needs, ask for consent where it applies, and build towards the DPDP Act and GDPR. Personal data is minimized, held for a limited time and used only for the stated purpose.",
        protects: ["Personal information of your team and visitors","People who appear in video footage","Consent records and retention choices","Your requests to access or delete data"],
      },
    },
    {
      icon: "database", title: "Data Protection & Backup", body: "Encrypted backups, immutable logs\nand defined data retention policies",
      detail: {
        summary: "Backups are encrypted, logs cannot be changed after they are written (immutable), and retention policies decide how long each kind of data is kept and when it is removed.",
        protects: ["Recorded footage and analysis results","Configuration and review history","Audit trails of who did what","Your ability to recover after a failure or a mistake"],
      },
    },
  ],
  right: [
    {
      icon: "protocols", title: "Secure Protocols", body: "HTTPS, OAuth 2.0 / OIDC, API security\n(rate limiting, key management, audit)",
      detail: {
        summary: "Connections use HTTPS, sign-in uses OAuth 2.0 / OIDC, and APIs are guarded by rate limiting, managed keys and audit logging, so only trusted apps and people can talk to the platform.",
        protects: ["API keys and access tokens","Integrations with your other systems","Sessions of signed-in users","Endpoints against abuse and overload"],
      },
    },
    {
      icon: "monitor", title: "Continuous Monitoring", body: "24×7 threat detection, anomaly alerts\nand incident response",
      detail: {
        summary: "Systems are watched around the clock for threats and unusual behavior. Anomaly alerts raise the alarm early, and an incident response process contains and resolves problems.",
        protects: ["Accounts from suspicious sign-ins","Data from unusual access or bulk downloads","Availability of the service you rely on","Your time: issues are handled before they reach you"],
      },
    },
    {
      icon: "clipboard", title: "Compliance & Standards", body: "Aligned with ISO 27001, SOC 2, and\nindustry best practices",
      detail: {
        summary: "Our controls are aligned with ISO 27001, SOC 2 and industry best practices, so security is measured against recognized frameworks instead of being left to chance.",
        protects: ["Customer data across its whole life cycle","Operational and security records","The commitments you rely on in contracts","Records that support your own audits"],
      },
    },
    {
      icon: "ai", title: "Responsible AI Use", body: "No unauthorized data training, bias checks,\ntransparency and explainability",
      detail: {
        summary: "Your data is not used to train AI models without permission. Models are checked for bias, results come with explanations, and people review detections where it matters.",
        protects: ["Your footage and results from unauthorized model training","Decisions affected by unfair or biased detections","Your understanding of why an alert was raised","Human oversight of what the AI flags"],
      },
    },
  ],
  bar: [
    { icon: "lock", label: "Encrypted\nCommunication" },
    { icon: "layers", label: "Zero-Trust\nArchitecture" },
    { icon: "refresh", label: "Regular\nSecurity Updates" },
    { icon: "shield", label: "Vulnerability\nAssessment & Patching" },
    { icon: "audit", label: "Audit Logs\n& Traceability" },
    { icon: "cloud", label: "Disaster Recovery\n& Business Continuity" },
  ],
} as const satisfies {
  title: string;
  subtitle: string;
  left: readonly PromiseCard[];
  right: readonly PromiseCard[];
  bar: readonly PromiseBarItem[];
};

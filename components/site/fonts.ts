import { Orbitron } from "next/font/google";

/** Heading face for every header (h1-h6). Variable font, so all weights work. Everything else is Inter (see app/layout.tsx). */
export const orbitronHeading = Orbitron({ subsets: ["latin"], display: "swap", variable: "--font-orbitron" });

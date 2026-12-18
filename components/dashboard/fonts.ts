import { Playfair_Display } from "next/font/google";

/** Used only for the dashboard page title. Everything else on the page is Inter (see app/layout.tsx). */
export const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", variable: "--font-playfair", weight: ["700", "800"] });

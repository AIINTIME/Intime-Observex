import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { orbitronHeading } from "@/components/site/fonts";
import { content } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: content.meta.title,
  description: content.meta.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Intime Observex",
    title: content.meta.title,
    description: content.meta.description,
    url: "/",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: content.meta.title, description: content.meta.description },
};

export const viewport: Viewport = { themeColor: "#0b2756", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${orbitronHeading.variable}`}>
      <body>{children}</body>
    </html>
  );
}

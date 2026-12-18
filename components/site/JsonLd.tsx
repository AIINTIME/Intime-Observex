import { content } from "@/lib/content";
import { siteUrl } from "@/lib/site";

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: content.brand.company,
  url: siteUrl,
  description: content.meta.organizationDescription,
  location: [
    { "@type": "Place", name: "Kolkata (HQ)", address: { "@type": "PostalAddress", addressLocality: "Kolkata", addressCountry: "IN" } },
    { "@type": "Place", name: "Dhaka", address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" } },
    { "@type": "Place", name: "Dubai", address: { "@type": "PostalAddress", addressLocality: "Dubai", addressCountry: "AE" } },
  ],
};

export function JsonLd() {
  // "<" is escaped so the JSON can never close the script tag.
  const json = JSON.stringify(organization).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

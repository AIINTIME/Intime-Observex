import { Copy } from "@/components/ui/Copy";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function Faq() {
  const { faq } = content;
  return (
    <section id={faq.id} aria-labelledby="faq-heading" className="section">
      <div className="container-page">
        <SectionHeading id="faq-heading" title={faq.heading} />
        <dl className="mt-10 divide-y divide-line border-y border-line">
          {faq.items.map((item) => (
            <div key={item.q} className="grid gap-2 py-6 md:grid-cols-[1fr_1.6fr] md:gap-10">
              <dt className="text-lg font-bold text-navy">{item.q}</dt>
              <dd className="text-muted">
                <Copy>{item.a}</Copy>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

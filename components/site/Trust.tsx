import { Copy } from "@/components/ui/Copy";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function Trust() {
  const { trust } = content;
  return (
    <section id={trust.id} aria-labelledby="trust-heading" className="section surface-dark bg-navy text-white">
      <div className="container-page">
        <SectionHeading id="trust-heading" title={trust.heading} lead={trust.lead} dark />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trust.items.map((item) => (
            <li key={item.title} className="rounded-xl border border-white/25 bg-white/5 p-6">
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-white/90">
                <Copy>{item.body}</Copy>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-white/90">{trust.note}</p>
      </div>
    </section>
  );
}

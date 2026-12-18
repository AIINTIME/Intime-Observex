import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function Related() {
  const { related } = content;
  return (
    <section aria-labelledby="related-heading" className="section">
      <div className="container-page">
        <SectionHeading id="related-heading" title={related.heading} lead={related.lead} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.items.map((item) => (
            <li key={item.title} className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-white p-5">
              <div>
                <h3 className="text-lg font-bold text-navy">{item.title}</h3>
                <p className="mt-1.5 text-muted">{item.body}</p>
              </div>
              <div>
                <Badge>{item.badge}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

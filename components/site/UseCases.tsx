import { Badge } from "@/components/ui/Badge";
import { Copy } from "@/components/ui/Copy";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function UseCases() {
  const { useCases } = content;
  return (
    <section id={useCases.id} aria-labelledby="use-cases-heading" className="section bg-mist">
      <div className="container-page">
        <SectionHeading id="use-cases-heading" title={useCases.heading} lead={useCases.lead} />
        <div className="mt-12 space-y-6">
          {useCases.items.map((item) => (
            <article key={item.title} className="grid gap-6 rounded-2xl border border-line bg-white p-6 sm:p-8 lg:grid-cols-[1fr_1.6fr]">
              <div>
                <h3 className="text-2xl font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-muted">{item.summary}</p>
              </div>
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {item.points.map((point) => (
                  <li key={point.label} className="flex items-start gap-3 text-ink">
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-cyan" aria-hidden="true" />
                    <span className="flex flex-wrap items-center gap-2">
                      {point.label}
                      {"badge" in point ? <Badge>{point.badge}</Badge> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="mt-8 border-l-4 border-cyan pl-4 text-lg font-medium text-navy">
          <Copy>{useCases.note}</Copy>
        </p>
      </div>
    </section>
  );
}

import { DiscoveryForm } from "@/components/form/DiscoveryForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function DiscoverySection() {
  const { form } = content;
  return (
    <section id={form.id} aria-labelledby="discovery-heading" className="section bg-mist [content-visibility:visible]">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionHeading id="discovery-heading" title={form.heading} lead={form.lead} />
          <p className="mt-6 text-muted">{content.hero.status}</p>
        </div>
        <DiscoveryForm />
      </div>
    </section>
  );
}

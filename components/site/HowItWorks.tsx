import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function HowItWorks() {
  const { how } = content;
  return (
    <section id={how.id} aria-labelledby="how-heading" className="section">
      <div className="container-page">
        <SectionHeading id="how-heading" title={how.heading} lead={how.lead} />
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {how.steps.map((step, index) => (
            <li key={step.title} className="relative rounded-xl border border-line bg-white p-6">
              <span className="grid size-10 place-items-center rounded-full bg-navy text-lg font-bold text-white" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="mt-4 text-xl font-bold text-navy">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-2 text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

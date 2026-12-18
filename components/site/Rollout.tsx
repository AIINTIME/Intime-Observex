import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function Rollout() {
  const { rollout } = content;
  return (
    <section id={rollout.id} aria-labelledby="rollout-heading" className="section bg-mist">
      <div className="container-page">
        <SectionHeading id="rollout-heading" title={rollout.heading} lead={rollout.lead} />
        <ol className="mt-12 grid gap-6 md:grid-cols-4">
          {rollout.phases.map((phase, index) => (
            <li key={phase.title} className="border-t-4 border-navy bg-white p-5">
              <p className="text-sm font-semibold text-muted">
                <span className="sr-only">Phase </span>
                {index + 1}
              </p>
              <h3 className="mt-1 text-xl font-bold text-navy">{phase.title}</h3>
              <p className="mt-2 text-muted">{phase.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

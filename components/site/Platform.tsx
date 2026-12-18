import { SectionHeading } from "@/components/ui/SectionHeading";
import { content } from "@/lib/content";

export function Platform() {
  const { platform } = content;
  return (
    <section id={platform.id} aria-labelledby="platform-heading" className="section">
      <div className="container-page">
        <SectionHeading id="platform-heading" title={platform.heading} lead={platform.lead} />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {platform.items.map((item) => (
            <li
              key={item.title}
              className={`rounded-xl border p-5 ${"emphasis" in item ? "border-navy bg-mist" : "border-line bg-white"}`}
            >
              <h3 className="text-lg font-bold text-navy">{item.title}</h3>
              <p className="mt-1.5 text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { content } from "@/lib/content";

export function Outcomes() {
  const { outcomes } = content;
  return (
    <section aria-labelledby="outcomes-heading" className="surface-dark bg-navy text-white">
      <div className="container-page py-12 sm:py-14">
        <h2 id="outcomes-heading" className="sr-only">
          {outcomes.heading}
        </h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {outcomes.items.map((item) => (
            <li key={item.title} className="border-t-4 border-cyan pt-4">
              <h3 className="text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-white/90">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { content } from "@/lib/content";

export function Wordmark({ dark = false }: { dark?: boolean }) {
  const { primary, secondary } = content.brand.wordmark;
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="11" stroke="#25aae2" strokeWidth="3" />
        <circle cx="14" cy="14" r="4.5" fill={dark ? "#ffffff" : "#0b2756"} />
      </svg>
      <span className={`text-xl tracking-tight ${dark ? "text-white" : "text-navy"}`}>
        <span className="font-extrabold">{primary}</span> <span className="font-medium">{secondary}</span>
      </span>
    </span>
  );
}

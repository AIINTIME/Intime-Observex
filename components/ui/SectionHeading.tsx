import type { ReactNode } from "react";
import { Copy } from "@/components/ui/Copy";

type Props = { id: string; title: string; lead?: string; children?: ReactNode; dark?: boolean };

export function SectionHeading({ id, title, lead, dark = false }: Props) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className={`text-3xl font-bold tracking-tight sm:text-4xl ${dark ? "text-white" : "text-navy"}`}>
        {title}
      </h2>
      <span className="mt-4 block h-1 w-12 rounded-full bg-cyan" aria-hidden="true" />
      {lead ? (
        <p className={`mt-5 text-lg ${dark ? "text-white/90" : "text-muted"}`}>
          <Copy>{lead}</Copy>
        </p>
      ) : null}
    </div>
  );
}

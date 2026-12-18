import type { ReactNode } from "react";

const variants = {
  primary: "bg-navy text-white hover:bg-navy-soft border-navy",
  secondary: "bg-white text-navy hover:bg-mist border-navy",
  onDark: "bg-cyan text-navy hover:bg-white border-cyan",
  onGlass: "bg-white text-black hover:bg-white/80 border-white",
} as const;

type Props = { href: string; variant?: keyof typeof variants; className?: string; children: ReactNode; onClick?: () => void };

export function ButtonLink({ href, variant = "primary", className = "", children, onClick }: Props) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg border-2 px-5 py-2.5 text-base font-semibold transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </a>
  );
}

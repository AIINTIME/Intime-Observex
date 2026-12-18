import type { ReactNode } from "react";

/** A run of text, optionally wrapped in a styled span, or a line break (the class lets CSS hide it on narrow screens). */
export type TypedPart = { text: string; className?: string } | { br: true; className?: string };

/**
 * Text that CtaMotion types out. Every character is its own hidden span (.cta-ch) that the script switches on one by one;
 * words are kept whole so lines wrap exactly as they do untyped. The typed copy is hidden from assistive technology and the
 * plain text is given to it instead, so it reads normally at once. `cps` is characters per second.
 */
export function Typed({ parts, cps }: { parts: readonly TypedPart[]; cps: number }) {
  const plain = parts.map((part) => ("br" in part ? " " : part.text)).join("").replace(/\s+/g, " ").trim();
  return (
    <>
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true" className="cta-typed" data-cps={cps}>
        {parts.map((part, i): ReactNode => {
          if ("br" in part) return <br key={i} className={part.className} />;
          const tokens = part.text.split(/( )/).filter((token) => token !== "");
          const inner = tokens.map((token, j) =>
            token === " " ? (
              " "
            ) : (
              <span key={j} className="cta-w">
                {Array.from(token).map((char, k) => (
                  <span key={k} className="cta-ch">
                    {char}
                  </span>
                ))}
              </span>
            ),
          );
          return part.className ? (
            <span key={i} className={part.className}>
              {inner}
            </span>
          ) : (
            <span key={i}>{inner}</span>
          );
        })}
      </span>
    </>
  );
}

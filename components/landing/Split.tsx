import type { ReactNode } from "react";

/** A piece of a split headline: plain text, or text with its own className (e.g. italic emphasis). */
export type Part = string | { text: string; className?: string };

/**
 * Splits text into masked words for a staggered rise-in. Each word gets --i for the CSS delay.
 * The full sentence is exposed once to assistive tech via aria-label on the parent.
 */
export function Split({ parts, start = 0 }: { parts: Part[]; start?: number }) {
  let i = start;
  const out: ReactNode[] = [];
  parts.forEach((part, pi) => {
    const p = typeof part === "string" ? { text: part } : part;
    p.text
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word, wi) => {
        const idx = i++;
        out.push(
          <span key={`${pi}-${wi}`}>
            <span className="w" style={{ "--i": idx } as React.CSSProperties}>
              <span className={p.className}>{word}</span>
            </span>{" "}
          </span>,
        );
      });
  });
  return <>{out}</>;
}

export function plain(parts: Part[]) {
  return parts.map((p) => (typeof p === "string" ? p : p.text)).join(" ");
}

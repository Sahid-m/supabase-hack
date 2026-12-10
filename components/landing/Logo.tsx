import Link from "next/link";

/** Wordmark: a tiny 2.5D isometric office tile topped with a satirical CEO crown. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`logo ${className}`} aria-label="Live like a CEO home">
      <svg viewBox="0 0 26 26" className="h-[23px] w-auto shrink-0" aria-hidden>
        {/* 2.5D isometric tile */}
        <path
          d="M13 12.2 23 17.2 13 22.2 3 17.2Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M3 17.2v3.2L13 25l10-4.6v-3.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Tiny CEO crown perched above */}
        <path
          d="M6.5 11.4 5.2 4.6 9.8 7.8 13 3.2 16.2 7.8 20.8 4.6 19.5 11.4Z"
          fill="var(--color-chilli)"
        />
      </svg>
      <span>Live like a CEO</span>
    </Link>
  );
}

"use client";

import { useEffect } from "react";

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Lightweight zero-dependency motion engine for the landing page:
 * - Native smooth anchor navigation with sticky header offset.
 * - [data-reveal]: sets data-in when the element enters the viewport; CSS drives the transition.
 * - [data-progress="pin" | "through"]: writes a 0..1 scroll progress to the element as --p.
 *   "pin" = progress across a tall section whose child is sticky; "through" = enter bottom -> leave top.
 * - [data-steps="n"] on a progress element: sets data-step (0..n-1) and fires a "stepchange" event.
 * - <html> gets --hero (0..1 over the first viewport) and data-scrolled for the floating header pill.
 */
export function MotionRoot() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js", "motion-ready");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Smooth in-page anchor jumps offset for the fixed header.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      e.preventDefault();
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 76);
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    };
    document.addEventListener("click", onClick);

    // Viewport reveals.
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            (en.target as HTMLElement).dataset.in = "";
            io.unobserve(en.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    // Scroll-linked progress via requestAnimationFrame.
    const tracked = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    let lastY = -1;
    let lastH = -1;
    let raf = 0;

    const update = () => {
      const vh = window.innerHeight || 1;
      const y = window.scrollY;
      if (y === lastY && vh === lastH) return;
      lastY = y;
      lastH = vh;

      root.style.setProperty("--hero", clamp(y / vh).toFixed(4));
      if (y > 24) root.dataset.scrolled = "";
      else delete root.dataset.scrolled;

      for (const el of tracked) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const p =
          el.dataset.progress === "pin"
            ? clamp(-r.top / Math.max(1, r.height - vh))
            : clamp((vh - r.top) / Math.max(1, r.height + vh));
        el.style.setProperty("--p", p.toFixed(4));

        const n = Number(el.dataset.steps);
        if (n > 0) {
          const step = String(Math.min(n - 1, Math.floor(p * n)));
          if (el.dataset.step !== step) {
            el.dataset.step = step;
            el.dispatchEvent(new CustomEvent("stepchange", { detail: Number(step) }));
          }
        }
      }
    };

    const loop = () => {
      update();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onResize = () => {
      lastH = -1;
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onClick);
      io.disconnect();
      root.classList.remove("motion-ready");
      root.style.removeProperty("--hero");
      delete root.dataset.scrolled;
    };
  }, []);

  return null;
}

"use client";

import styles from "./ScrollScenes.module.css";
import { useRef } from "react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { gsap, useGSAP } from "@/lib/gsap";

export function Awards() {
  const { t, locale } = useLocale();
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-award-card]"));
      cards.forEach((card, index) => {
        const next = cards[index + 1];
        if (!next) return;
        gsap.to(card, { scale: 0.92, rotation: index % 2 ? 2 : -2, transformOrigin: "50% 0%", ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top 20%", scrub: 0.6 } });
      });
      gsap.fromTo("[data-award-progress]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true } });
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [locale], revertOnUpdate: true });

  return (
    <section ref={root} id="awards" aria-labelledby="awards-heading" className="relative border-t border-hairline bg-volt px-6 py-20 text-ink sm:px-10 lg:py-32">
      <div className="mx-auto grid max-w-[1600px] gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <div className={`${styles.anchor} self-start`}>
          <p className="font-mono text-xs uppercase tracking-widest">04 / {t.awards.label}</p>
          <h2 id="awards-heading" className="mt-8 text-[clamp(2.7rem,4.4vw,5.2rem)] font-semibold uppercase leading-[0.9] tracking-tight break-words">{t.awards.wallTitle}</h2>
          <p className="mt-8 max-w-xs text-sm leading-relaxed text-ink/80">{t.awards.wallIntro}</p>
          <div aria-hidden="true" className="mt-10 flex items-baseline gap-3"><span className="text-8xl font-semibold tracking-tighter">{String(t.awards.items.length).padStart(2, "0")}</span><span className="font-mono text-xs">/ 2025</span></div>
          <div aria-hidden="true" className="mt-6 h-px bg-ink/20"><span data-award-progress className="block h-full origin-left bg-ink" /></div>
        </div>
        <ol className="relative flex flex-col gap-6 lg:gap-16">
          {t.awards.items.map((award, i) => (
            <li key={award.title} data-award-card className={`${styles.card} relative flex min-h-[360px] flex-col justify-between border border-ink/20 bg-volt p-6 sm:min-h-[440px] sm:p-10`} style={{ zIndex: i + 1 }}>
              <div className="flex items-start justify-between gap-6"><span aria-hidden="true" className="text-[clamp(4rem,9vw,9rem)] font-semibold leading-none tracking-tighter text-ink/15">{String(i + 1).padStart(2, "0")}</span><span className="pt-2 font-mono text-xs">{award.year}</span></div>
              <div className="py-8"><h3 className="max-w-xl text-[clamp(1.6rem,3vw,3.3rem)] font-semibold uppercase leading-[1.05] tracking-tight">{award.title}</h3></div>
              <div className="flex flex-wrap items-end justify-between gap-5 border-t border-ink/20 pt-5"><p className="max-w-sm font-mono text-[10px] uppercase leading-relaxed tracking-widest text-ink/80">{award.issuer}</p>{!award.href.includes("example.com") && <a href={award.href} target="_blank" rel="noopener noreferrer" className="border-b border-ink text-xs">{t.awards.credential} ↗</a>}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

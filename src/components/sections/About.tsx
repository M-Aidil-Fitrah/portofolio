"use client";

import styles from "./ScrollScenes.module.css";
import Image from "next/image";
import { useRef } from "react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { usePreview } from "@/components/providers/PreviewProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { gsap, useGSAP } from "@/lib/gsap";

export function About() {
  const { t, locale } = useLocale();
  const { openPreview } = usePreview();
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)", () => {
      const chapters = el.querySelectorAll<HTMLElement>("[data-about-chapter]");
      gsap.to("[data-about-portrait]", { scale: 1.06, yPercent: -2, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 } });
      gsap.fromTo("[data-about-progress]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true } });
      chapters.forEach(chapter => {
        gsap.fromTo(chapter, { opacity: 0.25, y: 60 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: chapter, start: "top 90%", end: "top 35%", scrub: 0.5 } });
        gsap.to(chapter, { opacity: 0.2, y: -35, ease: "none", scrollTrigger: { trigger: chapter, start: "bottom 40%", end: "bottom top", scrub: 0.5 } });
      });
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [locale], revertOnUpdate: true });

  const cv = `/assets/cv/CV Aidil (${locale === "id" ? "Indonesia" : "Inggris"}).pdf`;
  return (
    <section ref={root} id="about" aria-labelledby="about-heading" className="hero-follow-section relative z-40 border-t border-hairline bg-ink px-6 pb-20 sm:px-10">
      <div aria-hidden="true" className="h-[32svh] sm:h-[38svh] lg:h-[42svh]" />
      <div className="mx-auto max-w-[1600px]">
        <SectionHeading index="01" label={t.about.label} meta={t.hero.location} />
        <div className={`${styles.story} mt-12 grid gap-12`}>
          <div className={`${styles.anchor} self-start`}>
            <div className={styles.portraitFrame}>
              <Image
                data-about-portrait
                src="/assets/orang/FotoUSKcrop.webp"
                alt={t.hero.fullName}
                width={4097}
                height={6144}
                sizes="(max-width: 1024px) 145vw, 70vw"
                className={styles.portraitImage}
              />
              <div className="absolute inset-x-5 top-5 flex justify-between gap-4 font-mono text-[10px] uppercase tracking-widest text-ink">
                <span>{t.hero.wordmark}</span><span>{t.about.meta}</span>
              </div>
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-muted">{t.hero.fullName} — {t.hero.location}</p>
            <div className="mt-6 flex items-center justify-between gap-4">
              <span className="text-sm text-muted">{t.hero.eyebrow}</span>
              <button type="button" onClick={() => openPreview({ src: cv, type: "pdf", alt: t.about.cvLabel, caption: t.about.cvLabel, downloadHref: cv })} className="border-b border-volt pb-1 font-mono text-xs uppercase tracking-widest text-volt">{t.about.cvLabel} ↗</button>
            </div>
          </div>
          <div className="relative">
            <div aria-hidden="true" className="absolute -left-8 top-0 hidden h-full w-px bg-hairline lg:block"><span data-about-progress className="block h-full origin-top bg-volt" /></div>
            {t.about.chapters.map((chapter, i) => (
              <article key={chapter.title} data-about-chapter className={`${styles.chapter} flex flex-col justify-center border-t border-hairline py-12 first:border-0 first:pt-0`}>
                <p className="mb-7 font-mono text-xs uppercase tracking-widest text-muted">0{i + 1} / {chapter.label}</p>
                <h2 id={i === 0 ? "about-heading" : undefined} className="text-[clamp(2.8rem,4.7vw,6rem)] font-semibold uppercase leading-[0.95] tracking-tight">{chapter.title}<span className="text-volt">.</span></h2>
                <p className="mt-8 max-w-lg text-base leading-relaxed text-muted sm:text-lg">{chapter.body}</p>
                {i === 0 && <dl className="mt-10 flex gap-12">{t.about.stats.slice(0, 2).map(stat => <div key={stat.label}><dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{stat.label}</dt><dd className="mt-2 text-4xl text-foreground">{stat.value}</dd></div>)}</dl>}
                {i === 1 && <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-widest text-volt">{t.hero.marquee.slice(0, 3).map(item => <span key={item}>{item}</span>)}</div>}
                {i === 2 && <div className="mt-8 space-y-5">{t.about.organizations.map(org => <div key={org.org} className="border-t border-hairline pt-4"><p className="font-semibold">{org.org}</p><p className="mt-1 text-sm text-muted">{org.role}</p><p className="mt-2 font-mono text-[10px] text-muted">{org.period}</p></div>)}<a href="#contact" className="inline-block border-b border-volt pb-2 pt-4 font-mono text-xs uppercase tracking-widest text-volt">{t.about.ctaLabel} ↗</a></div>}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

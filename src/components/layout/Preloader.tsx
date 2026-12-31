"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { DUR, EASE, STAGGER } from "@/lib/animation";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { Logomark } from "@/components/ui/Logomark";
import { useLocale } from "@/components/providers/LocaleProvider";
import {
  markIntroDone,
  markPreloaderShown,
  shouldShowPreloader,
} from "@/lib/introState";

const listeners = new Set<() => void>();

function getServerSnapshot() {
  return false;
}

function getSnapshot() {
  return shouldShowPreloader();
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function markShown() {
  markPreloaderShown();
  listeners.forEach((listener) => listener());
}

export function Preloader() {
  const shouldRender = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const rootRef = useRef<HTMLDivElement>(null);
  const finishRef = useRef<(() => void) | null>(null);
  const { lenis } = useSmoothScroll();
  const lenisRef = useRef(lenis);
  useEffect(() => { lenisRef.current = lenis; }, [lenis]);
  const { t } = useLocale();

  useEffect(() => {
    if (!shouldRender && !shouldShowPreloader()) markIntroDone();
  }, [shouldRender]);

  useGSAP(() => {
    const root = rootRef.current;
    if (!shouldRender || !root) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenisRef.current?.stop();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
      markIntroDone();
      markShown();
      ScrollTrigger.refresh();
    };
    const facets = root.querySelectorAll("[data-intro-mark] [data-logomark-facet]");
    const offsets = [[-180, -120, -65], [200, -90, 75], [-160, 130, -90], [190, 150, 100], [0, 220, 180]];
    facets.forEach((facet, index) => {
      const [x, y, rotation] = offsets[index];
      gsap.set(facet, { x, y, rotation, scale: 0.3, opacity: 0, transformOrigin: "50% 50%" });
    });
    const timeline = gsap.timeline({ onComplete: finish });
    timeline
      .from("[data-intro-mark]", { rotation: -120, scale: 0.4, duration: DUR.slow, ease: EASE.expo }, 0)
      .to(facets, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: DUR.slow, stagger: STAGGER.items, ease: EASE.expo }, 0.05)
      .to("[data-intro-mark]", { rotation: 360, scale: 0.82, duration: DUR.base, ease: EASE.expoInOut }, 1.65)
      .to(facets, { x: i => (i % 2 ? 18 : -18), y: i => (i - 2) * 9, duration: DUR.fast, ease: EASE.inOut }, 1.7)
      .to(facets, { x: 0, y: 0, duration: DUR.fast, ease: EASE.expo }, 2.15)
      .to("[data-intro-mark]", { scale: 4, opacity: 0, duration: DUR.base, ease: EASE.expoInOut }, 2.65)
      .to(root, { opacity: 0, duration: DUR.fast, ease: EASE.out }, 3);
    finishRef.current = () => { timeline.kill(); finish(); };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onReduce = () => { if (reduce.matches) finishRef.current?.(); };
    reduce.addEventListener("change", onReduce);
    const fallback = window.setTimeout(() => finishRef.current?.(), 5000);
    return () => {
      window.clearTimeout(fallback);
      reduce.removeEventListener("change", onReduce);
      timeline.kill();
      finishRef.current = null;
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
    };
  }, { scope: rootRef, dependencies: [shouldRender], revertOnUpdate: true });

  if (!shouldRender) return null;
  return (
    <div ref={rootRef} className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-ink">
      <button type="button" onClick={() => finishRef.current?.()} className="sr-only focus:not-sr-only focus:absolute focus:right-6 focus:top-6 focus:p-4">{t.preloader.skip}</button>
      <div data-intro-mark aria-hidden="true" className="text-volt"><Logomark className="h-[clamp(8rem,25svh,18rem)] w-auto overflow-visible" /></div>
    </div>
  );
}

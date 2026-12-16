"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Snap from "lenis/snap";
import { carve, type Side } from "@/lib/carve";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Page-wide motion: smooth scroll, section settling, eroding photo edges and headlines that squeeze like the canyon. */
export default function Motion() {
  useGSAP(() => {
    const head = () => document.querySelector<HTMLElement>(".head")!.offsetHeight;
    const yOf = (el: Element) => el.id === "top" ? 0 : Math.round(el.getBoundingClientRect().top + scrollY - head());
    const mm = gsap.matchMedia();
    let lenis: Lenis | null = null;

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      const to = document.querySelector<HTMLElement>(a.hash);
      if (!to) return;
      e.preventDefault();
      history.pushState(null, "", a.hash);
      if (lenis) lenis.scrollTo(yOf(to), { duration: 1.3, lock: true });
      else scrollTo(0, yOf(to));
      to.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
      const raf = (t: number) => lenis?.raf(t * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      // Headlines start as tight as the passage and open to full width.
      gsap.utils.toArray<HTMLElement>(".slot-type").forEach((h) => {
        gsap.from(h.children, {
          "--w": 62, letterSpacing: "-0.05em", autoAlpha: 0.15, duration: 1.25, ease: "power3.out", stagger: 0.09,
          scrollTrigger: h.closest("#top") ? undefined : { trigger: h, start: "top 82%", once: true },
        });
      });
      return () => { gsap.ticker.remove(raf); lenis?.destroy(); lenis = null; };
    });

    mm.add({ calm: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)" }, (ctx) => {
      const { calm: ok, wide } = ctx.conditions as { calm: boolean; wide: boolean };
      if (!ok) return;
      // Water works on every photo edge as the page moves past it.
      gsap.utils.toArray<HTMLElement>("[data-carve]").forEach((el) => {
        const side = (wide ? el.dataset.carve : el.dataset.carveM ?? el.dataset.carve) as Side;
        const flat = side === "top" || side === "bottom";
        const amp = wide ? (flat ? 16 : 11) : 12;
        const hero = !!el.closest("#top");
        const shift = Number(el.dataset.phase ?? 0);
        const s = { phase: hero ? -2.4 : -1.5, cut: hero ? 34 : wide ? 26 : 14 };
        const draw = () => { el.style.clipPath = carve(side, amp, s.phase + shift, s.cut); };
        draw();
        if (hero) gsap.to(s, { phase: 0, cut: 0, duration: 1.7, ease: "power3.out", onUpdate: draw });
        else gsap.to(s, { phase: 0, cut: 0, ease: "power1.out", onUpdate: draw, scrollTrigger: { trigger: el.closest("section"), start: "top 85%", end: "top 12%", scrub: 0.5 } });
        gsap.to(s, {
          phase: 1.5, ease: "none", onUpdate: draw, immediateRender: false,
          scrollTrigger: { trigger: el.closest("section"), start: "top top", end: "bottom top", scrub: 0.5 },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: true } });
      });
      return () => document.querySelectorAll<HTMLElement>("[data-carve]").forEach((el) => { el.style.clipPath = ""; });
    });

    // Screens settle into place on large viewports only.
    mm.add("(min-width: 1024px) and (min-height: 680px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      if (!lenis) return;
      const snap = new Snap(lenis, { type: "proximity", distanceThreshold: "28%", debounce: 160, duration: 0.8 });
      let offs: (() => void)[] = [];
      const set = () => {
        offs.forEach((f) => f());
        offs = [...document.querySelectorAll("main > section")].map((s) => snap.add(yOf(s)));
      };
      set();
      ScrollTrigger.addEventListener("refresh", set);
      return () => { ScrollTrigger.removeEventListener("refresh", set); snap.destroy(); };
    });

    void document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => document.removeEventListener("click", onClick);
  });
  return null;
}

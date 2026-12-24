import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * The five named behaviors from docs/VISUAL-IDENTITY.md §6, driven by classes,
 * plus 2027 Lenis smooth-scroll synchronization synced to ScrollTrigger:
 *
 *   .ov-ink-wipe      ink-reveal    — wiping block uncovers a headline
 *   .ov-paste-up      paste-up      — card slaps in with a settle
 *   .ov-marquee-track roll-by       — pure CSS (globals.css), nothing here
 *   .ov-duotone       duotone-shift — accent overlay scrubs out on scroll
 *   .ov-pin-section   pin-scroll    — panel pins while beats scroll past
 *
 * `prefers-reduced-motion: reduce` disables Lenis smooth wheel damping and
 * gives GSAP the instant static end state — no tweens, no pins.
 */
const DURATION = {
  inkReveal: 0.9,
  pasteUpIn: 0.55,
};

const EASE = {
  inkReveal: "power3.inOut",
  pasteUpIn: "back.out(1.6)",
};

const PASTE_UP_STAGGER = 0.07;

export function initMotion(): () => void {
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // ink-reveal
    document.querySelectorAll<HTMLElement>(".ov-ink-wipe").forEach((el) => {
      let block = el.querySelector<HTMLElement>(".ov-ink-wipe-block");
      if (!block) {
        block = document.createElement("span");
        block.className = "ov-ink-wipe-block";
        block.setAttribute("aria-hidden", "true");
        el.appendChild(block);
      }
      gsap.fromTo(
        block,
        { scaleX: 1 },
        {
          scaleX: 0,
          duration: DURATION.inkReveal,
          ease: EASE.inkReveal,
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
        },
      );
    });

    // paste-up
    let pasteUpIndex = 0;
    const pasteUp = (el: HTMLElement) => {
      if (el.dataset.ovMotion) return;
      el.dataset.ovMotion = "paste-up";
      const tilt = parseFloat(el.dataset.tilt ?? "0");
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.97, rotation: tilt + 1.4 },
        {
          opacity: 1,
          scale: 1,
          rotation: tilt,
          duration: DURATION.pasteUpIn,
          ease: EASE.pasteUpIn,
          delay: (pasteUpIndex++ % 4) * PASTE_UP_STAGGER,
          clearProps: "scale",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        },
      );
    };
    document.querySelectorAll<HTMLElement>(".ov-paste-up").forEach(pasteUp);

    // duotone-shift
    document.querySelectorAll<HTMLElement>(".ov-duotone").forEach((el) => {
      const overlay = el.querySelector<HTMLElement>(".ov-duotone-overlay");
      if (!overlay) return;
      gsap.fromTo(
        overlay,
        { opacity: 1 },
        {
          opacity: 0,
          ease: "power1.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            end: "center 45%",
            scrub: 0.5,
          },
        },
      );
    });

    // pin-scroll
    document.querySelectorAll<HTMLElement>(".ov-pin-section").forEach((el) => {
      const panel = el.querySelector<HTMLElement>(".ov-pin-panel");
      if (!panel) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        pin: panel,
        pinSpacing: false,
      });
    });

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.classList.contains("ov-paste-up")) pasteUp(node);
          node.querySelectorAll<HTMLElement>(".ov-paste-up").forEach(pasteUp);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const remeasure = () => ScrollTrigger.refresh();
    window.addEventListener("load", remeasure);
    document.fonts?.ready.then(remeasure).catch(() => {});

    return () => {
      observer.disconnect();
      window.removeEventListener("load", remeasure);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  });

  return () => {
    mm.revert();
    document
      .querySelectorAll<HTMLElement>("[data-ov-motion]")
      .forEach((el) => delete el.dataset.ovMotion);
  };
}

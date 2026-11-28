"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Calls `frame(progress)` on every animation tick with the 0..1 progress of a
 * tall section scrolling past a sticky viewport (top-top → bottom-bottom).
 */
export function useScrollScene(ref: RefObject<HTMLElement | null>, frame: (progress: number) => void) {
  const cb = useRef(frame);
  useEffect(() => {
    cb.current = frame;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom" });
    const tick = () => cb.current(st.progress);
    gsap.ticker.add(tick);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("load", refresh);
      st.kill();
    };
  }, [ref]);
}

/** y position that puts a sticky section at the given progress. */
export function sectionY(el: HTMLElement, progress: number) {
  const top = el.getBoundingClientRect().top + window.scrollY;
  return top + progress * (el.offsetHeight - window.innerHeight);
}

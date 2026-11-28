"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PRODUCTS, STORE } from "@/data/store";
import { artFor } from "@/lib/art";
import { HOOK_Y, VB_H } from "@/lib/garments";
import { pad, prefersReducedMotion } from "@/lib/math";
import { useStore } from "@/lib/store";

const N = PRODUCTS.length;
const HOOK = `${((HOOK_Y / VB_H) * 100).toFixed(2)}%`;

/** Every piece on one rail. Brush past them and they swing on their hooks. */
export default function WholeRail() {
  const track = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const phys = useRef(PRODUCTS.map(() => ({ a: 0, v: 0 })));
  const openDetail = useStore((s) => s.openDetail);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let visible = false;
    const tick = () => {
      if (!visible) return;
      phys.current.forEach((s, i) => {
        // damped pendulum
        s.v += -0.022 * s.a - 0.05 * s.v;
        s.a = Math.max(-32, Math.min(32, s.a + s.v));
        const el = items.current[i];
        if (el && (Math.abs(s.a) > 0.01 || Math.abs(s.v) > 0.01)) el.style.transform = `rotate(${s.a}deg)`;
      });
    };
    gsap.ticker.add(tick);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      // a little breeze when the rail comes into view
      if (visible && !was) phys.current.forEach((s, i) => (s.v += Math.sin(i * 1.7) * 0.9));
    });
    if (track.current) io.observe(track.current);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const dx = Math.max(-40, Math.min(40, e.movementX));
    if (!dx) return;
    items.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const inX = e.clientX > r.left + r.width * 0.18 && e.clientX < r.right - r.width * 0.18;
      const inY = e.clientY > r.top + r.height * 0.1 && e.clientY < r.top + r.height * 0.8;
      if (inX && inY) phys.current[i].v -= dx * 0.07;
    });
  };

  return (
    <section id="all" className="relative pt-28 md:pt-36" aria-label="The whole rail">
      <div className="label flex flex-col justify-between gap-1 px-[var(--pad)] text-[9.5px] text-muted md:flex-row">
        <span>
          That&apos;s the whole rail — {pad(N)} pieces
        </span>
        <span>Brush past them — tap one to open it</span>
      </div>

      <div
        ref={track}
        onPointerMove={onMove}
        className="no-scrollbar relative mt-5 overflow-x-auto overflow-y-hidden"
        style={{ ["--h" as string]: "clamp(220px, min(38vh, 15vw), 420px)" }}
      >
        <div className="relative flex w-max min-w-full justify-between gap-2 px-[var(--pad)] pb-8" style={{ height: "calc(var(--h) + 2rem)" }}>
          <div className="absolute inset-x-0 h-[2px] bg-ink" style={{ top: `calc(var(--h) * ${HOOK_Y / VB_H} - 1px)` }} />
          {PRODUCTS.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => {
                items.current[i] = el;
              }}
              onClick={() => {
                const img = items.current[i]?.querySelector("img")?.getBoundingClientRect();
                openDetail(i, img ? { x: img.x, y: img.y, width: img.width, height: img.height } : null);
              }}
              className="group relative aspect-[400/560] flex-none will-change-transform"
              style={{ height: "var(--h)", transformOrigin: `50% ${HOOK}` }}
              aria-label={`Open ${p.name} in ${p.color}, ${STORE.currency}${p.price}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={artFor(p).front} alt="" className="h-full w-full" draggable={false} loading="lazy" />
              <span className="label pointer-events-none absolute inset-x-0 bottom-[-6px] text-center text-[9px] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                {p.name} · {STORE.currency}
                {p.price}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useCallback, useRef, useState } from "react";
import { PRODUCTS, STORE } from "@/data/store";
import { artFor } from "@/lib/art";
import { clamp, pad, plateau } from "@/lib/math";
import { useStore } from "@/lib/store";
import { useScrollScene } from "@/lib/useScrollScene";

const N = PRODUCTS.length;

export default function Lookbook() {
  const section = useRef<HTMLElement>(null);
  const figs = useRef<(HTMLImageElement | null)[]>([]);
  const ghosts = useRef<(HTMLImageElement | null)[]>([]);
  const list = useRef<(HTMLLIElement | null)[]>([]);
  const cur = useRef(-1);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const openDetail = useStore((s) => s.openDetail);

  const render = useCallback((p: number) => {
    const base = Math.floor(p);
    const frac = p - base;
    figs.current.forEach((el, i) => {
      if (!el) return;
      // the current look sits underneath at full strength, the next one fades in on top
      el.style.opacity = String(i === base ? 1 : i === base + 1 ? frac : 0);
    });
    const spread = window.innerWidth < 768 ? 0.44 : 0.3;
    ghosts.current.forEach((el, i) => {
      if (!el) return;
      const d = i - p;
      const a = Math.abs(d);
      const op = a < 0.2 ? 0 : a < 0.7 ? ((a - 0.2) / 0.5) * 0.42 : a < 1.4 ? 0.42 : clamp((1.9 - a) / 0.5) * 0.42;
      el.style.opacity = String(op);
      el.style.transform = `translate(-50%, 0) translateX(${d * spread * window.innerWidth}px) scale(${0.62 + 0.08 * clamp(a - 0.3)})`;
      el.style.visibility = op < 0.01 ? "hidden" : "visible";
    });
  }, []);

  useScrollScene(section, (progress) => {
    const target = plateau(progress, N, 0.28);
    if (cur.current < 0) cur.current = target;
    const next = cur.current + (target - cur.current) * 0.12;
    if (Math.abs(next - cur.current) > 0.0004 || cur.current === target) render(next);
    cur.current = Math.abs(target - next) < 0.0005 ? target : next;
    const a = Math.round(cur.current);
    if (a !== activeRef.current) {
      activeRef.current = a;
      setActive(a);
      list.current.forEach((li, i) => li?.classList.toggle("text-ink", i === a));
    }
  });

  const p = PRODUCTS[active];

  return (
    <section id="lookbook" ref={section} className="relative" style={{ height: `${100 + (N - 1) * 60}vh` }} aria-label="Lookbook">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* ghosts: the pieces either side */}
        {PRODUCTS.map((prod, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={prod.id}
            ref={(el) => {
              ghosts.current[i] = el;
            }}
            src={artFor(prod).front}
            alt=""
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[30svh] h-[36svh] w-auto opacity-0 blur-[0.6px] saturate-[.8] md:top-[19svh] md:h-[52svh]"
            style={{ visibility: "hidden" }}
          />
        ))}

        {/* figure */}
        <div className="absolute bottom-[14svh] left-1/2 aspect-[400/1000] h-[58svh] -translate-x-1/2 md:bottom-[3svh] md:h-[86svh]">
          {PRODUCTS.map((prod, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={prod.id}
              ref={(el) => {
                figs.current[i] = el;
              }}
              src={artFor(prod).look}
              alt={`Figure wearing the ${prod.name} in ${prod.color}`}
              className="absolute inset-0 h-full w-full"
              style={{ opacity: i === 0 ? 1 : 0, zIndex: i }}
            />
          ))}
        </div>

        {/* intro */}
        <div className="absolute left-[var(--pad)] top-[13svh] max-w-[360px] md:top-[16svh]">
          <p className="label text-muted">Fig. {pad(active + 1)} — Lookbook</p>
          <h2 className="display mt-4 text-[clamp(40px,5vw,78px)]">
            One figure,
            <br />
            <em>eight pieces.</em>
          </h2>
          <p className="mt-5 hidden max-w-[34ch] text-[12.5px] leading-relaxed text-ink-2 md:block">
            Scroll, and the next piece comes off the rail and onto the figure. Same trousers, same shoes — only the top layer changes.
          </p>
        </div>

        {/* current piece */}
        <div className="absolute bottom-[4svh] left-[var(--pad)] right-[var(--pad)] flex items-end justify-between md:right-auto md:block">
          <div key={active} className="rise">
            <p className="label text-muted">
              {pad(active + 1)} / {pad(N)}
            </p>
            <h3 className="display mt-2 text-[32px] md:text-[38px]">
              {p.name}
              <br />
              <em className="text-[0.8em]">in {p.color}</em>
            </h3>
          </div>
          <div className="flex items-center gap-4 md:mt-4">
            <span className="font-mono text-[12px]">
              {STORE.currency}
              {p.price}
            </span>
            <button className="pill-dark" onClick={() => openDetail(active)}>
              View piece
            </button>
          </div>
        </div>

        {/* index */}
        <ol className="label absolute right-[var(--pad)] top-1/2 hidden -translate-y-1/2 space-y-1.5 text-right text-[9.5px] text-muted md:block">
          {PRODUCTS.map((prod, i) => (
            <li
              key={prod.id}
              ref={(el) => {
                list.current[i] = el;
              }}
              className={`transition-colors duration-500 ${i === 0 ? "text-ink" : ""}`}
            >
              {pad(i + 1)} {prod.name}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

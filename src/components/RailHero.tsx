"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PRODUCTS, STORE } from "@/data/store";
import { artFor } from "@/lib/art";
import { HOOK_Y, VB_H, VB_W } from "@/lib/garments";
import { clamp, lerp, pad, plateau, smooth } from "@/lib/math";
import { useStore } from "@/lib/store";
import { sectionY, useScrollScene } from "@/lib/useScrollScene";
import { scrollToY } from "./SmoothScroll";

const N = PRODUCTS.length;
const RACK_ROT = -72; // how far the pieces on the rail are turned away
const SLOPE = 0.143; // rail rises toward the back-left

type Geom = { W: number; H: number; fx: number; fy: number; hook: number };

/** Horizontal distance of a piece `d` places behind the front one. */
function rackX(d: number, W: number) {
  if (d <= 1) return lerp(0, 0.27 * W, d);
  const q = 0.92;
  return 0.27 * W + (0.075 * W * (1 - Math.pow(q, d - 1))) / (1 - q);
}

export default function RailHero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const railPath = useRef<SVGPathElement>(null);
  const bar = useRef<HTMLElement>(null);
  const geom = useRef<Geom | null>(null);
  const cur = useRef(-1);
  const dirty = useRef(true);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const openDetail = useStore((s) => s.openDetail);
  const detailOpen = useStore((s) => s.detail !== null);

  const layout = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mobile = window.innerWidth < 768;
    const H = mobile ? Math.min(r.height * 0.94, r.width * 1.18) : Math.min(r.height * 0.8, r.width * 0.8);
    const W = (H * VB_W) / VB_H;
    const g: Geom = { W, H, fx: r.width * (mobile ? 0.36 : 0.39), fy: r.height * (mobile ? 0.04 : 0.15), hook: (H * HOOK_Y) / VB_H };
    geom.current = g;
    items.current.forEach((b) => {
      if (!b) return;
      b.style.width = `${W}px`;
      b.style.height = `${H}px`;
      b.style.transformOrigin = `50% ${g.hook}px`;
    });
    const x0 = g.fx - 0.27 * W;
    const x1 = g.fx + rackX(N - 0.4, W);
    const y = (x: number) => g.fy + SLOPE * (x - g.fx);
    const t0 = 3.4;
    const t1 = 1.6;
    railPath.current?.setAttribute(
      "d",
      `M${x0} ${y(x0) - t0 / 2} L${x1} ${y(x1) - t1 / 2} L${x1} ${y(x1) + t1 / 2} L${x0} ${y(x0) + t0 / 2} Z`
    );
    dirty.current = true;
  }, []);

  useEffect(() => {
    layout();
    const ro = new ResizeObserver(layout);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [layout]);

  const render = useCallback((p: number) => {
    const g = geom.current;
    if (!g) return;
    const { W, fx, fy, hook } = g;
    items.current.forEach((el, i) => {
      if (!el) return;
      const d = i - p;
      let x: number, rot: number, sc: number, op = 1, br = 1, lift = 0, z: number;
      if (d < 0) {
        // being taken off the rail: slides out to the left and fades
        const e = smooth(clamp(-d));
        x = fx - 0.55 * W * e;
        rot = 22 * e;
        sc = 1 + 0.02 * e;
        op = 1 - e;
        lift = 22 * e;
        z = 60;
      } else {
        x = fx + rackX(d, W);
        rot = RACK_ROT * clamp(d);
        sc = d < 1 ? lerp(1, 0.93, d) : 0.93 * Math.pow(0.985, d - 1);
        br = 1 - 0.1 * clamp(d);
        z = 50 - Math.round(d * 4);
      }
      const y = fy + SLOPE * (x - fx) - lift;
      el.style.transform = `translate3d(${x - W / 2}px, ${y - hook}px, 0) perspective(1400px) rotateY(${rot}deg) scale(${sc})`;
      el.style.opacity = String(op);
      el.style.zIndex = String(z);
      el.style.filter = br < 0.999 ? `brightness(${br})` : "";
      el.style.visibility = op < 0.01 ? "hidden" : "visible";
      el.tabIndex = Math.abs(d) < 0.5 ? 0 : -1;
    });
    if (bar.current) bar.current.style.height = `${(p / (N - 1)) * 100}%`;
  }, []);

  useScrollScene(section, (progress) => {
    const target = plateau(progress, N);
    if (cur.current < 0) cur.current = target;
    const next = cur.current + (target - cur.current) * 0.12;
    const moved = Math.abs(next - cur.current) > 0.0004;
    cur.current = Math.abs(target - next) < 0.0005 ? target : next;
    if (moved || dirty.current) {
      render(cur.current);
      dirty.current = false;
    }
    const a = Math.round(cur.current);
    if (a !== activeRef.current) {
      activeRef.current = a;
      setActive(a);
    }
  });

  const goTo = useCallback((i: number) => {
    if (!section.current) return;
    const k = (i + N) % N;
    scrollToY(sectionY(section.current, k / (N - 1)), 1.2);
  }, []);

  const open = useCallback(
    (i: number) => {
      const img = items.current[i]?.querySelector("img");
      const r = img?.getBoundingClientRect();
      openDetail(i, r ? { x: r.x, y: r.y, width: r.width, height: r.height } : null);
    },
    [openDetail]
  );

  // ← / → step through the rail while it is on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (detailOpen || !section.current) return;
      const r = section.current.getBoundingClientRect();
      if (r.top > 0 || r.bottom < window.innerHeight) return;
      if (e.key === "ArrowRight") goTo(Math.min(N - 1, activeRef.current + 1));
      if (e.key === "ArrowLeft") goTo(Math.max(0, activeRef.current - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOpen, goTo]);

  const p = PRODUCTS[active];

  return (
    <section id="rail" ref={section} className="relative" style={{ height: `${100 + (N - 1) * 72}vh` }} aria-label="The rail">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* rack */}
        <div ref={stage} className="absolute left-0 top-[12svh] h-[62svh] w-full md:left-[4vw] md:top-0 md:h-full md:w-[62vw]">
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <path ref={railPath} fill="#1a1917" />
          </svg>
          {PRODUCTS.map((prod, i) => (
            <button
              key={prod.id}
              ref={(el) => {
                items.current[i] = el;
              }}
              onClick={() => (i === activeRef.current ? open(i) : goTo(i))}
              className="absolute left-0 top-0 cursor-pointer outline-none will-change-transform focus-visible:outline-1 focus-visible:outline-ink/30"
              style={{ visibility: "hidden" }}
              aria-label={i === active ? `Open ${prod.name} in ${prod.color}` : `Show ${prod.name} in ${prod.color}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={artFor(prod).front} alt="" className="block h-full w-full" draggable={false} />
            </button>
          ))}
        </div>

        {/* vertical progress */}
        <div className="absolute left-[var(--pad)] top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2.5 md:flex" aria-hidden>
          <span className="label text-[10px] text-muted">01</span>
          <i className="relative block h-[72px] w-px bg-line">
            <b ref={bar} className="absolute left-0 top-0 block w-px bg-ink" />
          </i>
          <span className="label text-[10px] text-muted">{pad(N)}</span>
        </div>

        {/* info panel (desktop) */}
        <aside className="absolute left-[66vw] top-1/2 hidden w-[min(420px,29vw)] -translate-y-[46%] md:block" aria-live="polite">
          <div key={active} className="rise">
            <p className="label text-[11.5px] text-muted">
              {pad(active + 1)} / {pad(N)}
            </p>
            <h2 className="display mt-4 text-[clamp(46px,5vw,80px)]">
              {p.name}
              <br />
              <em>in {p.color}</em>
            </h2>
            <div className="my-6 h-px w-7 bg-ink/40" />
            <p className="max-w-[38ch] text-[15px] leading-[1.6] text-ink-2">{p.desc}</p>
            <dl className="mt-7 grid grid-cols-[104px_1fr] gap-x-3 gap-y-2.5 text-[14px]">
              <dt className="label pt-[3px] text-[11px] text-muted">Material</dt>
              <dd>{p.material}</dd>
              <dt className="label pt-[3px] text-[11px] text-muted">Fit</dt>
              <dd>{p.fit}</dd>
              <dt className="label pt-[3px] text-[11px] text-muted">Size</dt>
              <dd>{p.sizes.join(" / ")}</dd>
            </dl>
            <div className="mt-8 flex items-center gap-7">
              <span className="font-mono text-[15px]">
                {STORE.currency}
                {p.price}
              </span>
              <button className="ulink text-[14px]" onClick={() => open(active)}>
                View details ↗
              </button>
            </div>
          </div>
        </aside>

        {/* info (mobile) */}
        <button
          onClick={() => open(active)}
          className="absolute inset-x-[var(--pad)] bottom-[88px] text-left md:hidden"
          aria-label={`Open ${p.name}`}
        >
          <div key={active} className="rise flex items-end justify-between gap-4">
            <h2 className="display text-[38px]">
              {p.name} <em>in {p.color}</em>
            </h2>
            <span className="font-mono text-[14px]">
              {STORE.currency}
              {p.price}
            </span>
          </div>
        </button>

        {/* foot */}
        <div className="absolute inset-x-[var(--pad)] bottom-7 flex items-center justify-between gap-6">
          <p className="label hidden text-[10.5px] md:block">
            <span className="text-muted">{STORE.season}</span> <span className="text-muted">·</span> {STORE.collection}{" "}
            <span className="text-muted">· Scroll · Select · Explore</span>
          </p>
          <div className="flex w-full items-center justify-between gap-4 md:w-auto">
            <button className="circle-btn" onClick={() => goTo(active - 1)} aria-label="Previous piece">
              ←
            </button>
            <span className="label text-[10.5px]">
              {pad(active + 1)} / {pad(N)}
            </span>
            <button className="circle-btn" onClick={() => goTo(active + 1)} aria-label="Next piece">
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

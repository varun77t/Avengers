"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PRODUCTS, STORE } from "@/data/store";
import { artFor } from "@/lib/art";
import { HOOK_Y, VB_H } from "@/lib/garments";
import { pad } from "@/lib/math";
import { useStore } from "@/lib/store";

const N = PRODUCTS.length;

/** the piece's own colour, washed out into the paper */
const backdropFor = (hex: string) => {
  const c = parseInt(hex.slice(1), 16);
  const mix = (v: number, paper: number) => Math.round(paper + (v - paper) * 0.14);
  return `rgb(${mix(c >> 16, 235)}, ${mix((c >> 8) & 255, 231)}, ${mix(c & 255, 224)})`;
};
const HOOK = `${((HOOK_Y / VB_H) * 100).toFixed(2)}%`;

export default function DetailView() {
  const index = useStore((s) => s.detail);
  const from = useStore((s) => s.detailFrom);
  const setDetail = useStore((s) => s.setDetail);
  const closeDetail = useStore((s) => s.closeDetail);
  const add = useStore((s) => s.add);
  const showToast = useStore((s) => s.showToast);

  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const swing = useRef<HTMLDivElement>(null);
  const flip = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const ry = useRef({ v: 0 });
  const wasOpen = useRef(false);
  const stepDir = useRef(1); // which way the last step went
  const arriving = useRef(0); // direction the next piece slides in from, 0 = none
  const [face, setFace] = useState<0 | 1>(0);
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [shown, setShown] = useState(index);
  // the piece on the hanger lags behind `index` while the old one slides off the rail
  const [onStage, setOnStage] = useState(index);

  // new piece → no size picked; opening or closing → hang it straight away
  if (shown !== index) {
    setShown(index);
    setSize(null);
    setAdded(false);
    if (shown === null || index === null) {
      setOnStage(index);
      setFace(0);
    }
  }

  const applyRy = () => {
    if (flip.current) flip.current.style.transform = `rotateY(${ry.current.v}deg)`;
  };

  const turnTo = useCallback((deg: number) => {
    gsap.to(ry.current, { v: deg, duration: 0.9, ease: "power3.out", onUpdate: applyRy });
    setFace((((Math.round(deg / 180) % 2) + 2) % 2) as 0 | 1);
  }, []);

  // open: fly the garment in from the rail (FLIP); switch: slide the old piece off along the rail
  useLayoutEffect(() => {
    if (index === null) {
      wasOpen.current = false;
      return;
    }
    const el = hang.current;
    if (!el) return;
    gsap.set(root.current, { opacity: 1 });
    if (!wasOpen.current) {
      wasOpen.current = true;
      ry.current.v = 0;
      applyRy();
      gsap.killTweensOf(el);
      gsap.set(el, { xPercent: 0, opacity: 1 });
      gsap.fromTo(backdrop.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
      if (from) {
        const to = el.getBoundingClientRect();
        gsap.fromTo(
          el,
          { x: from.x - to.x, y: from.y - to.y, scale: from.width / to.width, transformOrigin: "0 0" },
          { x: 0, y: 0, scale: 1, duration: 1.1, ease: "expo.out" }
        );
      } else {
        gsap.fromTo(el, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out" });
      }
      return;
    }
    if (index === onStage) return;
    const d = stepDir.current;
    gsap.killTweensOf(el, "xPercent,opacity");
    gsap.to(el, {
      xPercent: -d * 60,
      opacity: 0,
      duration: 0.42,
      ease: "power2.in",
      onComplete: () => {
        if (useStore.getState().detail !== index) return; // closed mid-slide
        gsap.killTweensOf(ry.current);
        ry.current.v = 0;
        applyRy();
        arriving.current = d;
        setFace(0);
        setOnStage(index);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // the next piece slides in from the other side and settles with a small sway
  useLayoutEffect(() => {
    const d = arriving.current;
    if (!d || !hang.current) return;
    arriving.current = 0;
    gsap.fromTo(hang.current, { xPercent: d * 60, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.9, ease: "power3.out" });
    gsap.fromTo(swing.current, { rotate: d * 4 }, { rotate: 0, duration: 2, ease: "elastic.out(1, 0.4)", delay: 0.25 });
  }, [onStage]);

  const close = useCallback(() => {
    gsap.to(root.current, { opacity: 0, duration: 0.4, ease: "power2.in", onComplete: closeDetail });
  }, [closeDetail]);

  const step = useCallback(
    (dir: number) => {
      if (index === null) return;
      stepDir.current = dir > 0 ? 1 : -1;
      setDetail((index + dir + N) % N);
    },
    [index, setDetail]
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, close, step]);

  // drag to turn
  const drag = useRef<{ x: number; start: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    gsap.killTweensOf(ry.current);
    drag.current = { x: e.clientX, start: ry.current.v };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    ry.current.v = drag.current.start + (e.clientX - drag.current.x) * 0.5;
    applyRy();
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    turnTo(Math.round(ry.current.v / 180) * 180);
  };

  if (index === null) return null;
  const p = PRODUCTS[index];
  const hung = PRODUCTS[onStage ?? index];
  const art = artFor(hung);

  const addToBag = () => {
    if (!size) {
      sizesRef.current?.classList.remove("shake");
      void sizesRef.current?.offsetWidth;
      sizesRef.current?.classList.add("shake");
      showToast("Pick a size first");
      return;
    }
    add(p.id, size);
    setAdded(true);
    showToast(`${p.name} in ${p.color}, size ${size} — added to your bag`);
    setTimeout(() => setAdded(false), 1800);
  };

  const showFace = (f: 0 | 1) => {
    const base = Math.round(ry.current.v / 360) * 360;
    turnTo(base + f * 180);
  };

  return (
    <div ref={root} className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div
        ref={backdrop}
        className="absolute inset-0 transition-[background-color] duration-700 ease-out"
        style={{ backgroundColor: p.backdrop ?? backdropFor(p.hex) }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_28%_50%,rgba(255,255,255,.45),transparent_70%)] max-md:bg-[radial-gradient(90%_45%_at_50%_30%,rgba(255,255,255,.45),transparent_70%)]" />
      </div>
      <button
        onClick={close}
        className="absolute right-[var(--pad)] top-[68px] z-10 rounded-full bg-white/50 px-4 py-2.5 text-[13px] transition-colors hover:bg-ink hover:text-paper md:top-[84px]"
      >
        Back to the rail ×
      </button>

      <div className="no-scrollbar relative h-full overflow-y-auto md:grid md:grid-cols-[56%_44%] md:overflow-hidden">
        {/* garment stage */}
        <div className="relative h-[68svh] [--gh:min(82%,134vw)] [--rail:20%] md:h-full md:[--gh:min(96%,75vw)] md:[--rail:13%]" style={{ perspective: "1600px" }}>
          <div className="absolute left-0 top-[var(--rail)] h-[3px] w-[64%] -translate-y-1/2 bg-ink" />
          <div
            className="absolute left-1/2 aspect-[400/560] -translate-x-1/2"
            style={{ height: "var(--gh)", top: `calc(var(--rail) - var(--gh) * ${(HOOK_Y / VB_H).toFixed(4)})` }}
          >
           <div ref={hang} className="h-full w-full">
            <div ref={swing} className="h-full w-full" style={{ transformOrigin: `50% ${HOOK}` }}>
              <div
                ref={flip}
                className="relative h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
                style={{ transformStyle: "preserve-3d", transformOrigin: `50% ${HOOK}` }}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art.front} alt={`${hung.name} in ${hung.color}, front`} className="absolute inset-0 h-full w-full [backface-visibility:hidden]" draggable={false} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={art.back}
                  alt={`${hung.name} in ${hung.color}, back`}
                  className="absolute inset-0 h-full w-full [backface-visibility:hidden]"
                  style={{ transform: "rotateY(180deg)" }}
                  draggable={false}
                />
              </div>
            </div>
           </div>
          </div>

          <div className="absolute bottom-6 left-[var(--pad)] flex items-center gap-2.5">
            <button className="circle-btn" onClick={() => step(-1)} aria-label="Previous piece">
              ←
            </button>
            <button className="circle-btn" onClick={() => step(1)} aria-label="Next piece">
              →
            </button>
            <div className="ml-3 flex rounded-full bg-white/50 p-[3px] text-[13px]" role="group" aria-label="View">
              {(["Front", "Back"] as const).map((l, i) => (
                <button
                  key={l}
                  onClick={() => showFace(i as 0 | 1)}
                  aria-pressed={face === i}
                  className={`rounded-full px-4 py-2 transition-colors duration-300 ${face === i ? "bg-ink text-paper" : "text-ink-2"}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <span className="label ml-2 hidden text-[10.5px] text-muted sm:inline">or drag to turn</span>
          </div>
        </div>

        {/* info */}
        <div className="relative flex flex-col justify-center px-[var(--pad)] pb-20 pt-4 md:py-24 md:pl-0 md:pr-[7vw]">
          <div key={index} className="rise max-w-[440px]">
            <p className="label text-[11px] text-muted">
              {pad(index + 1)} / {pad(N)} — {p.category}
            </p>
            <h2 id="detail-title" className="display mt-4 text-[clamp(48px,5vw,80px)]">
              {p.name}
              <br />
              <em>in {p.color}</em>
            </h2>
            <p className="mt-5 font-mono text-[15px]">
              {STORE.currency}
              {p.price}
            </p>
            <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.6] text-ink-2">{p.desc}</p>

            <div className="mt-8 flex justify-between text-[12.5px]">
              <span>Size</span>
              <span className="text-muted">Fits true to size</span>
            </div>
            <div ref={sizesRef} className="mt-3 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Size">
              {["XS", "S", "M", "L", "XL"].map((s) => {
                const offered = p.sizes.includes(s);
                const out = !offered || p.soldOut?.includes(s);
                return (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={size === s}
                    disabled={out}
                    onClick={() => setSize(s)}
                    className={`h-[46px] rounded-[10px] text-[13px] transition-colors duration-300 ${
                      size === s
                        ? "bg-ink text-paper"
                        : out
                          ? "cursor-not-allowed bg-white/20 text-muted/60 line-through"
                          : "bg-white/45 hover:bg-white/80"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>

            <button
              onClick={addToBag}
              className="mt-3 flex h-[58px] w-full items-center justify-between rounded-[14px] bg-ink px-6 text-[15px] font-medium text-paper transition-transform duration-300 hover:-translate-y-px"
            >
              <span>{added ? "Added to bag ✓" : "Add to bag"}</span>
              <span className="font-mono text-[13px]">
                {STORE.currency}
                {p.price}
              </span>
            </button>
            <p className="mt-3 text-[12px] text-muted">
              Free shipping over {STORE.currency}
              {STORE.freeShippingOver} · Returns within {STORE.returnsDays} days
            </p>

            <dl className="mt-8 border-t border-line text-[13px]">
              {[
                ["Fabric", p.material],
                ["Fit", p.fit],
                ["Made in", p.madeIn],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[112px_1fr] border-b border-line py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

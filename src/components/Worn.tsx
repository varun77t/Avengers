"use client";

import { useRef } from "react";
import { EDITORIAL, PRODUCTS, STORE } from "@/data/store";
import { artFor, wornImage } from "@/lib/art";
import { clamp, smooth } from "@/lib/math";
import { useStore } from "@/lib/store";
import { useScrollScene } from "@/lib/useScrollScene";

/** One look, worn: the figure rises in, a "shop the look" card links to the piece. */
export default function Worn() {
  const section = useRef<HTMLElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLParagraphElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const cur = useRef(0);
  const last = useRef(-1);
  const openDetail = useStore((s) => s.openDetail);

  const i = PRODUCTS.findIndex((p) => p.id === EDITORIAL.worn.productId);
  const p = PRODUCTS[i];

  useScrollScene(section, (progress) => {
    cur.current += (progress - cur.current) * 0.14;
    const q = cur.current;
    if (Math.abs(q - last.current) < 0.0003) return;
    last.current = q;
    const rise = smooth(clamp(q / 0.4));
    if (figure.current) figure.current.style.transform = `translate(-50%, ${(1 - rise) * 45}%)`;
    if (ghost.current) ghost.current.style.transform = `translateX(${8 - q * 40}%)`;
    const c = clamp((q - 0.28) / 0.18);
    if (card.current) {
      card.current.style.opacity = String(c);
      card.current.style.transform = `translateY(${20 * (1 - c)}px)`;
      card.current.style.pointerEvents = c > 0.5 ? "auto" : "none";
    }
    const t = clamp((q - 0.12) / 0.2);
    if (copy.current) {
      copy.current.style.opacity = String(t);
      copy.current.style.transform = `translateY(${20 * (1 - t)}px)`;
    }
  });

  if (!p) return null;
  const open = () => openDetail(i);

  return (
    <section ref={section} className="relative" style={{ height: "230vh" }} aria-label={EDITORIAL.worn.title.join(" ")}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <p
          ref={ghost}
          aria-hidden
          className="display pointer-events-none absolute top-[30svh] whitespace-nowrap text-[clamp(120px,19vw,300px)] italic text-ink/[.06]"
        >
          {EDITORIAL.worn.title.join(" ")}
        </p>

        <div ref={copy} className="absolute left-[var(--pad)] top-[13svh] z-10 max-w-[440px] opacity-0 md:top-[36svh]">
          <p className="label text-muted">{EDITORIAL.worn.label}</p>
          <h2 className="display mt-4 whitespace-nowrap text-[clamp(38px,4.4vw,66px)]">
            {EDITORIAL.worn.title[0]}
            <br />
            <em>{EDITORIAL.worn.title[1]}</em>
          </h2>
          <p className="mt-5 hidden max-w-[34ch] text-[12.5px] leading-relaxed text-ink-2 md:block">{EDITORIAL.worn.body}</p>
        </div>

        <div
          ref={figure}
          className="absolute bottom-[12svh] left-1/2 aspect-[400/1000] h-[56svh] will-change-transform md:bottom-[3svh] md:h-[86svh]"
          style={{ transform: "translate(-50%, 45%)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={wornImage()} alt={`Wearing the ${p.name} in ${p.color}`} className="h-full w-full" />
          <button
            onClick={open}
            className="group absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
            style={{ left: `${EDITORIAL.worn.hotspot.x}%`, top: `${EDITORIAL.worn.hotspot.y}%` }}
            aria-label={`Shop the ${p.name}`}
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-white/50" />
            <span className="relative h-4 w-4 rounded-full border-[3px] border-white bg-white/40 shadow-[0_0_0_1px_rgba(0,0,0,.08)]" />
          </button>
        </div>

        <div
          ref={card}
          className="absolute bottom-[3svh] left-[var(--pad)] right-[var(--pad)] opacity-0 md:bottom-auto md:left-auto md:right-[8vw] md:top-[44svh] md:w-[300px]"
        >
          <p className="label mb-3 hidden text-[9.5px] text-muted md:block">Shop the look</p>
          <button
            onClick={open}
            className="flex w-full items-center gap-4 rounded-xl bg-paper-hi/90 p-3 text-left shadow-[0_10px_40px_rgba(0,0,0,.08)] backdrop-blur transition-transform duration-500 hover:-translate-y-0.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artFor(p).front} alt="" className="h-[86px] w-[66px] rounded-md bg-[#e2ded6] object-contain" />
            <span className="flex flex-1 flex-col">
              <span className="text-[13px]">{p.name}</span>
              <em className="display text-[14px] text-muted">{EDITORIAL.worn.note}</em>
              <span className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[11.5px]">
                  {STORE.currency}
                  {p.price}
                </span>
                <span className="ulink text-[11px]">View</span>
              </span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

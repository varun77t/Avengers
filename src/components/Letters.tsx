"use client";

import { useCallback, useEffect, useRef } from "react";
import { EDITORIAL, STORE } from "@/data/store";
import { studioImage } from "@/lib/art";
import ProductPill from "./ProductPill";
import { clamp, lerp, smooth } from "@/lib/math";
import { useScrollScene } from "@/lib/useScrollScene";

/** Letters with a vertical stem near their left edge make the cleanest zoom target. */
const STEM_LETTERS = "BDEFHIKLMNPRU";

export default function Letters() {
  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const text = useRef<SVGTextElement>(null);
  const maskRect = useRef<SVGRectElement>(null);
  const paper = useRef<SVGRectElement>(null);
  const image = useRef<SVGImageElement>(null);
  const top = useRef<HTMLParagraphElement>(null);
  const bottom = useRef<HTMLParagraphElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const g = useRef({ w: 0, h: 0, ox: 0, oy: 0, max: 40, ready: false });
  const last = useRef(-1);
  const cur = useRef(0);

  const layout = useCallback(() => {
    const s = svg.current;
    const t = text.current;
    if (!s || !t) return;
    const w = s.clientWidth;
    const h = s.clientHeight;
    s.setAttribute("viewBox", `0 0 ${w} ${h}`);
    for (const r of [maskRect.current, paper.current]) {
      r?.setAttribute("width", String(w));
      r?.setAttribute("height", String(h));
    }
    image.current?.setAttribute("width", String(w));
    image.current?.setAttribute("height", String(h));
    t.removeAttribute("transform");
    t.setAttribute("x", String(w / 2));
    t.setAttribute("y", String(h / 2));
    t.setAttribute("font-size", "100");
    const bw = t.getBBox().width || 1;
    const target = w * (w < 768 ? 0.86 : 0.64);
    const fs = Math.min((100 * target) / bw, h * 0.62);
    t.setAttribute("font-size", String(fs));

    const word = STORE.brand.toUpperCase();
    let idx = [...word].findIndex((c) => STEM_LETTERS.includes(c));
    let fr = 0.24;
    if (idx < 0) {
      idx = Math.floor(word.length / 2);
      fr = 0.5;
    }
    if (word[idx] === "I") fr = 0.5;
    const ext = t.getExtentOfChar(idx);
    g.current = {
      w,
      h,
      ox: ext.x + ext.width * fr,
      oy: ext.y + ext.height * 0.55,
      max: (Math.max(w, h) * 2.6) / Math.max(4, ext.width * 0.16),
      ready: true,
    };
    last.current = -1;
  }, []);

  useEffect(() => {
    layout();
    document.fonts?.ready.then(layout);
    const ro = new ResizeObserver(layout);
    if (svg.current) ro.observe(svg.current);
    return () => ro.disconnect();
  }, [layout]);

  useScrollScene(section, (progress) => {
    cur.current += (progress - cur.current) * 0.14;
    const q = cur.current;
    const G = g.current;
    if (!G.ready || Math.abs(q - last.current) < 0.0002) return;
    last.current = q;

    const tz = clamp((q - 0.14) / 0.58);
    const e = smooth(tz);
    const s = Math.pow(G.max, Math.pow(tz, 1.7));
    text.current?.setAttribute(
      "transform",
      `translate(${lerp(G.ox, G.w / 2, e)} ${lerp(G.oy, G.h / 2, e)}) scale(${s}) translate(${-G.ox} ${-G.oy})`
    );
    if (paper.current) paper.current.style.display = tz >= 0.999 ? "none" : "";
    if (image.current) {
      const k = 1.14 - 0.14 * e;
      image.current.setAttribute("transform", `translate(${(G.w * (1 - k)) / 2} ${(G.h * (1 - k)) / 2}) scale(${k})`);
    }
    const fade = 1 - clamp((q - 0.06) / 0.12);
    if (top.current) {
      top.current.style.opacity = String(fade);
      top.current.style.transform = `translateY(${-30 * (1 - fade)}px)`;
    }
    if (bottom.current) {
      bottom.current.style.opacity = String(fade);
      bottom.current.style.transform = `translateY(${30 * (1 - fade)}px)`;
    }
    const cap = clamp((q - 0.78) / 0.12);
    if (caption.current) {
      caption.current.style.opacity = String(cap);
      caption.current.style.transform = `translateY(${20 * (1 - cap)}px)`;
      caption.current.style.pointerEvents = cap > 0.5 ? "auto" : "none";
    }
  });

  return (
    <section id="studio" ref={section} className="relative" style={{ height: "340vh" }} aria-label="The studio">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <svg ref={svg} className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <radialGradient id="paperGrad" cx="35%" cy="30%" r="90%">
              <stop offset="0" stopColor="#efede8" />
              <stop offset=".62" stopColor="#e8e5df" />
            </radialGradient>
            <mask id="letterCut" maskUnits="userSpaceOnUse">
              <rect ref={maskRect} fill="#fff" />
              <text
                ref={text}
                fill="#000"
                textAnchor="middle"
                dominantBaseline="central"
                style={{ fontFamily: "var(--font-anton), Impact, sans-serif", letterSpacing: "0.01em" }}
              >
                {STORE.brand.toUpperCase()}
              </text>
            </mask>
          </defs>
          <image ref={image} href={studioImage()} preserveAspectRatio="xMidYMid slice" />
          <rect ref={paper} mask="url(#letterCut)" fill="url(#paperGrad)" />
        </svg>

        <p ref={top} className="display absolute inset-x-0 top-[17svh] text-center text-[clamp(26px,2.8vw,42px)]">
          Cut by hand.
        </p>
        <p ref={bottom} className="display absolute inset-x-0 bottom-[17svh] text-center text-[clamp(26px,2.8vw,42px)]">
          <em>Kept for years.</em>
        </p>

        <div ref={caption} className="absolute bottom-[8svh] left-[var(--pad)] right-[var(--pad)] max-w-[520px] text-[#f6f2ea] opacity-0">
          <p className="label opacity-80">
            {STORE.studio.place} — {STORE.studio.days}
          </p>
          <h2 className="display mt-3 text-[clamp(40px,5vw,76px)] [text-shadow:0_2px_30px_rgba(0,0,0,.25)]">
            Cut by hand.
            <br />
            <em className="!text-[#f6f2ea]/75">Kept for years.</em>
          </h2>
          <p className="mt-4 max-w-[46ch] text-[13px] leading-relaxed text-[#f6f2ea]/90 [text-shadow:0_1px_12px_rgba(0,0,0,.3)]">{EDITORIAL.studio.body}</p>
          <ProductPill id={EDITORIAL.studio.productId} className="mt-5" />
        </div>
      </div>
    </section>
  );
}

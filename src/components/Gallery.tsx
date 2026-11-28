"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EDITORIAL, PRODUCTS, STORE } from "@/data/store";
import { galleryImages } from "@/lib/art";
import { pad } from "@/lib/math";
import { useStore } from "@/lib/store";
import { useScrollScene } from "@/lib/useScrollScene";

const G = EDITORIAL.gallery;
/** alternate tall and short frames, offset vertically */
const SHAPES = [
  { h: "min(66svh, 620px)", mt: "0svh" },
  { h: "min(50svh, 480px)", mt: "8svh" },
  { h: "min(66svh, 620px)", mt: "0svh" },
  { h: "min(50svh, 480px)", mt: "8svh" },
  { h: "min(58svh, 560px)", mt: "4svh" },
];

/** Pinned section that scrolls sideways through editorial photos. */
export default function Gallery() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const [travel, setTravel] = useState(1600);
  const travelRef = useRef(1600);
  const cur = useRef(0);
  const last = useRef(-1);
  const openDetail = useStore((s) => s.openDetail);
  const images = galleryImages();

  useEffect(() => {
    const measure = () => {
      const t = track.current;
      if (!t) return;
      const d = Math.max(0, t.scrollWidth - window.innerWidth);
      travelRef.current = d;
      setTravel(d);
      last.current = -1;
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, []);

  useScrollScene(section, (progress) => {
    cur.current += (progress - cur.current) * 0.14;
    const q = cur.current;
    if (Math.abs(q - last.current) < 0.0002) return;
    last.current = q;
    if (track.current) track.current.style.transform = `translate3d(${-q * travelRef.current}px,0,0)`;
    // gentle parallax inside each frame
    imgs.current.forEach((im) => {
      if (!im?.parentElement) return;
      const r = im.parentElement.getBoundingClientRect();
      const c = (r.left + r.width / 2) / window.innerWidth - 0.5;
      im.style.transform = `translateX(${c * -8}%) scale(1.14)`;
    });
  });

  // the section's height depends on the track width, so re-measure scroll positions
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [travel]);

  return (
    <section ref={section} className="relative" style={{ height: `calc(100vh + ${travel}px)` }} aria-label={G.title.join(" ")}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div ref={track} className="flex items-start gap-[clamp(16px,2vw,28px)] pl-[var(--pad)] pr-[8vw] will-change-transform">
          <div className="flex w-[min(78vw,340px)] flex-none flex-col justify-center self-stretch pr-6">
            <p className="label text-muted">{G.label}</p>
            <h2 className="display mt-4 text-[clamp(44px,5vw,76px)]">
              {G.title[0]}
              <br />
              <em>{G.title[1]}</em>
            </h2>
          </div>

          {G.items.map((it, i) => {
            const pi = PRODUCTS.findIndex((p) => p.id === it.productId);
            const p = pi >= 0 ? PRODUCTS[pi] : null;
            const s = SHAPES[i % SHAPES.length];
            return (
              <figure key={it.title} className="flex-none" style={{ marginTop: s.mt }}>
                <button
                  onClick={() => p && openDetail(pi)}
                  disabled={!p}
                  className="block overflow-hidden rounded-[4px] bg-[#d9d4cb] disabled:cursor-default"
                  style={{ height: s.h, aspectRatio: "4 / 5" }}
                  aria-label={p ? `${it.title} — open ${p.name} in ${p.color}` : it.title}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={(el) => {
                      imgs.current[i] = el;
                    }}
                    src={images[i]}
                    alt={it.title}
                    className="h-full w-full object-cover will-change-transform"
                    style={{ transform: "scale(1.14)" }}
                  />
                </button>
                <figcaption className="mt-3 flex items-baseline gap-3">
                  <span className="label text-[9px] text-muted">{pad(i + 1)}</span>
                  <span>
                    <em className="display block text-[19px] text-ink">{it.title}</em>
                    {p && (
                      <button onClick={() => openDetail(pi)} className="mt-0.5 text-[11px] text-muted transition-colors hover:text-ink">
                        {p.name}, {p.color} · {STORE.currency}
                        {p.price}
                      </button>
                    )}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

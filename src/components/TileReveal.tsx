"use client";

import { useEffect, useRef, useState } from "react";
import { EDITORIAL } from "@/data/store";
import { streetImage } from "@/lib/art";
import { clamp, smooth } from "@/lib/math";
import { useScrollScene } from "@/lib/useScrollScene";
import ProductPill from "./ProductPill";

/** deterministic 0..1 noise so server and client agree */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A grid of paper tiles shrinks away in a scattered order to reveal a full-screen photo. */
export default function TileReveal() {
  const section = useRef<HTMLElement>(null);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);
  const photo = useRef<HTMLImageElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState({ cols: 12, rows: 8, size: 120 });
  const cur = useRef(0);
  const last = useRef(-1);

  useEffect(() => {
    const fit = () => {
      const cols = window.innerWidth < 768 ? 6 : 12;
      const size = Math.ceil(window.innerWidth / cols);
      setGrid({ cols, rows: Math.ceil(window.innerHeight / size) + 1, size });
      last.current = -1;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useScrollScene(section, (progress) => {
    cur.current += (progress - cur.current) * 0.14;
    const q = cur.current;
    if (Math.abs(q - last.current) < 0.0003) return;
    last.current = q;
    tiles.current.forEach((t, i) => {
      if (!t) return;
      const s = 1 - smooth(clamp((q - 0.04 - rand(i) * 0.36) / 0.2));
      t.style.transform = `scale(${s})`;
      t.style.borderRadius = `${(1 - s) * 40 + 6}%`;
    });
    if (photo.current) photo.current.style.transform = `scale(${1.14 - 0.14 * smooth(clamp(q / 0.7))})`;
    const t = clamp((q - 0.5) / 0.18);
    if (title.current) {
      title.current.style.opacity = String(t);
      title.current.style.transform = `translateY(${24 * (1 - t)}px)`;
    }
    if (pill.current) {
      const pt = clamp((q - 0.6) / 0.15);
      pill.current.style.opacity = String(pt);
      pill.current.style.transform = `translateY(${16 * (1 - pt)}px)`;
      pill.current.style.pointerEvents = pt > 0.5 ? "auto" : "none";
    }
  });

  const n = grid.cols * grid.rows;

  return (
    <section ref={section} className="relative" style={{ height: "270vh" }} aria-label={EDITORIAL.street.title.join(" ")}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={photo} src={streetImage()} alt="" className="absolute inset-0 h-full w-full object-cover object-[66%_50%] will-change-transform" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div
          className="pointer-events-none absolute left-0 top-0 grid"
          style={{ gridTemplateColumns: `repeat(${grid.cols}, ${grid.size}px)`, gridAutoRows: `${grid.size}px` }}
          aria-hidden
        >
          {Array.from({ length: n }, (_, i) => (
            <div
              key={i}
              ref={(el) => {
                tiles.current[i] = el;
              }}
              className="bg-paper will-change-transform"
              style={{ margin: "-0.5px" }}
            />
          ))}
        </div>

        <div ref={title} className="absolute bottom-[14svh] left-[var(--pad)] text-[#f5f1e9] opacity-0 md:bottom-[9svh]">
          <h2 className="display text-[clamp(48px,7vw,112px)] [text-shadow:0_2px_40px_rgba(0,0,0,.25)]">
            {EDITORIAL.street.title[0]}
            <br />
            <em className="!text-[#f5f1e9]/80">{EDITORIAL.street.title[1]}</em>
          </h2>
        </div>
        <div ref={pill} className="absolute bottom-[10svh] right-[var(--pad)] opacity-0 max-md:bottom-[4svh] max-md:left-[var(--pad)] max-md:right-auto">
          <ProductPill id={EDITORIAL.street.productId} />
        </div>
      </div>
    </section>
  );
}

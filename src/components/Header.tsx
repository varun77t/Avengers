"use client";

import { STORE } from "@/data/store";
import { useStore } from "@/lib/store";
import { scrollToEl, scrollToY } from "./SmoothScroll";

const NAV = [
  { label: "Rail", id: "rail" },
  { label: "Lookbook", id: "lookbook" },
  { label: "Studio", id: "studio" },
];

export default function Header() {
  const count = useStore((s) => s.bag.reduce((a, l) => a + l.qty, 0));
  const setBagOpen = useStore((s) => s.setBagOpen);
  const closeDetail = useStore((s) => s.closeDetail);

  return (
    <header className="site-header pointer-events-none fixed inset-x-0 top-0 z-[70] grid grid-cols-[1fr_auto_1fr] items-center px-[var(--pad)] py-6">
      <button
        onClick={() => {
          closeDetail();
          scrollToY(0);
        }}
        className="pointer-events-auto justify-self-start text-[12px] font-semibold tracking-[0.45em]"
        aria-label={`${STORE.brand}, back to top`}
      >
        {STORE.brand}
      </button>

      <nav className="pointer-events-auto hidden gap-7 text-[12px] md:flex" aria-label="Main">
        {NAV.map((n) => (
          <button
            key={n.id}
            onClick={() => {
              closeDetail();
              scrollToEl(n.id);
            }}
            className="opacity-75 transition-opacity hover:opacity-100"
          >
            {n.label}
          </button>
        ))}
      </nav>

      <button
        onClick={() => setBagOpen(true)}
        className="pointer-events-auto col-start-3 flex items-center gap-2 justify-self-end text-[12px]"
        aria-label={`Bag, ${count} item${count === 1 ? "" : "s"}`}
      >
        Bag
        <span
          className={`bag-count grid h-5 min-w-5 place-items-center rounded-full border px-1 font-mono text-[9px] transition-colors duration-500 ${
            count ? "border-white bg-white text-black" : "border-white/60"
          }`}
        >
          {count}
        </span>
      </button>
    </header>
  );
}

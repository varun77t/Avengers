"use client";

import { PRODUCTS, STORE } from "@/data/store";
import { useStore } from "@/lib/store";

/** "Field Coat in Coal · $290  View" — opens the piece in the detail view. */
export default function ProductPill({ id, className = "" }: { id: string | null; className?: string }) {
  const openDetail = useStore((s) => s.openDetail);
  const i = PRODUCTS.findIndex((p) => p.id === id);
  if (i < 0) return null;
  const p = PRODUCTS[i];
  return (
    <button
      onClick={() => openDetail(i)}
      className={`group inline-flex items-center gap-3 rounded-full bg-paper-hi/95 py-2 pl-4 pr-2 text-[11.5px] text-ink shadow-[0_6px_30px_rgba(0,0,0,.12)] backdrop-blur transition-transform duration-500 ease-[cubic-bezier(.22,.8,.2,1)] hover:-translate-y-0.5 ${className}`}
    >
      <span>
        {p.name} in {p.color} · <span className="font-mono text-[11px]">{STORE.currency}{p.price}</span>
      </span>
      <span className="rounded-full bg-ink px-3 py-1 text-[10.5px] text-paper">View</span>
    </button>
  );
}

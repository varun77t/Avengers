"use client";

import { useEffect } from "react";
import { PRODUCTS, STORE } from "@/data/store";
import { artFor } from "@/lib/art";
import { useStore } from "@/lib/store";

export default function BagDrawer() {
  const open = useStore((s) => s.bagOpen);
  const bag = useStore((s) => s.bag);
  const setOpen = useStore((s) => s.setBagOpen);
  const setQty = useStore((s) => s.setQty);
  const remove = useStore((s) => s.remove);
  const showToast = useStore((s) => s.showToast);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const lines = bag
    .map((l) => ({ ...l, p: PRODUCTS.find((p) => p.id === l.id) }))
    .filter((l): l is typeof l & { p: NonNullable<typeof l.p> } => !!l.p);
  const subtotal = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
  const toFree = STORE.freeShippingOver - subtotal;

  return (
    <div className={`fixed inset-0 z-[80] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-ink/25 backdrop-blur-[2px] transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className={`absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-paper-hi transition-transform duration-700 ease-[cubic-bezier(.22,.8,.2,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-6">
          <p className="label">Your bag ({lines.reduce((a, l) => a + l.qty, 0)})</p>
          <button onClick={() => setOpen(false)} className="text-[12px] opacity-70 hover:opacity-100">
            Close ×
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="display text-[40px]">
              Nothing on <em>it yet.</em>
            </p>
            <p className="mt-3 max-w-[28ch] text-[12.5px] text-ink-2">Take a piece off the rail, pick a size, and it lands here.</p>
            <button onClick={() => setOpen(false)} className="pill-dark mt-6">
              Back to the rail
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={l.id + l.size} className="flex gap-4 py-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={artFor(l.p).front} alt="" className="h-[104px] w-[74px] rounded-sm bg-paper object-contain" />
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <p className="display text-[22px]">
                        {l.p.name} <em>in {l.p.color}</em>
                      </p>
                      <p className="font-mono text-[12px]">
                        {STORE.currency}
                        {l.p.price * l.qty}
                      </p>
                    </div>
                    <p className="label mt-1 text-[9.5px] text-muted">Size {l.size}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-line text-[12px]">
                        <button className="px-3 py-1" onClick={() => setQty(l.id, l.size, l.qty - 1)} aria-label="One fewer">
                          −
                        </button>
                        <span className="w-5 text-center font-mono text-[11px]">{l.qty}</span>
                        <button className="px-3 py-1" onClick={() => setQty(l.id, l.size, l.qty + 1)} aria-label="One more">
                          +
                        </button>
                      </div>
                      <button onClick={() => remove(l.id, l.size)} className="ulink text-[11.5px] text-muted">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-6 py-6">
              <p className="text-[11.5px] text-muted">
                {toFree > 0
                  ? `${STORE.currency}${toFree} more for free shipping`
                  : "Free shipping on this order"}
              </p>
              <div className="mt-3 flex justify-between text-[13px]">
                <span>Subtotal</span>
                <span className="font-mono">
                  {STORE.currency}
                  {subtotal}
                </span>
              </div>
              <button
                onClick={() => showToast("Checkout isn't connected yet — plug in Stripe or Shopify here.")}
                className="mt-4 flex h-12 w-full items-center justify-between rounded-md bg-ink px-5 text-[12.5px] text-paper"
              >
                <span>Checkout</span>
                <span>→</span>
              </button>
              <p className="mt-2 text-center text-[10.5px] text-muted">Taxes and shipping are worked out at checkout</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

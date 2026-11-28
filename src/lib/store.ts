"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BagLine = { id: string; size: string; qty: number };

type Rect = { x: number; y: number; width: number; height: number };

type State = {
  bag: BagLine[];
  bagOpen: boolean;
  /** product index shown in the detail view, or null */
  detail: number | null;
  /** where the garment flew in from (for the FLIP animation) */
  detailFrom: Rect | null;
  toast: string | null;
  add: (id: string, size: string) => void;
  remove: (id: string, size: string) => void;
  setQty: (id: string, size: string, qty: number) => void;
  setBagOpen: (open: boolean) => void;
  openDetail: (index: number, from?: Rect | null) => void;
  setDetail: (index: number) => void;
  closeDetail: () => void;
  showToast: (msg: string) => void;
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      bag: [],
      bagOpen: false,
      detail: null,
      detailFrom: null,
      toast: null,
      add: (id, size) => {
        const bag = [...get().bag];
        const line = bag.find((l) => l.id === id && l.size === size);
        if (line) line.qty += 1;
        else bag.push({ id, size, qty: 1 });
        set({ bag: bag.map((l) => ({ ...l })) });
      },
      remove: (id, size) => set({ bag: get().bag.filter((l) => !(l.id === id && l.size === size)) }),
      setQty: (id, size, qty) =>
        set({
          bag: get()
            .bag.map((l) => (l.id === id && l.size === size ? { ...l, qty } : l))
            .filter((l) => l.qty > 0),
        }),
      setBagOpen: (bagOpen) => set({ bagOpen }),
      openDetail: (detail, from = null) => set({ detail, detailFrom: from }),
      setDetail: (detail) => set({ detail, detailFrom: null }),
      closeDetail: () => set({ detail: null, detailFrom: null }),
      showToast: (toast) => {
        clearTimeout(toastTimer);
        set({ toast });
        toastTimer = setTimeout(() => set({ toast: null }), 2600);
      },
    }),
    { name: "rail-bag", partialize: (s) => ({ bag: s.bag }), skipHydration: true }
  )
);

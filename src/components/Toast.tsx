"use client";

import { useStore } from "@/lib/store";

export default function Toast() {
  const toast = useStore((s) => s.toast);
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-[12px] text-paper shadow-[0_10px_40px_rgba(0,0,0,.18)] transition-all duration-500 ease-[cubic-bezier(.22,.8,.2,1)] ${
        toast ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      {toast ?? ""}
    </div>
  );
}

import { STORE } from "@/data/store";

const COLS = [
  { title: "Shop", links: ["Outerwear", "Shirting", "Knitwear", "Jersey"] },
  { title: "Studio", links: ["About", "Workshops", "Journal", "Stockists"] },
  { title: "Help", links: ["Shipping", "Returns", "Repairs", "Contact"] },
];

export default function Footer() {
  return (
    <footer className="bg-night px-[var(--pad)] pb-10 pt-16 text-[#d9d5cd] md:pt-20">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {COLS.map((c) => (
          <div key={c.title}>
            <p className="label text-[9.5px] text-[#8f897f]">{c.title}</p>
            <ul className="mt-4 space-y-1.5 text-[13px]">
              {c.links.map((l) => (
                <li key={l}>
                  <a href="#" className="transition-opacity hover:opacity-60">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="label text-[9.5px] text-[#8f897f]">Visit</p>
          <ul className="mt-4 space-y-1.5 text-[13px]">
            <li>{STORE.studio.place}</li>
            <li>{STORE.studio.days}</li>
            <li>{STORE.studio.hours}</li>
          </ul>
          <ul className="mt-5 space-y-1.5 text-[13px]">
            {STORE.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} className="transition-opacity hover:opacity-60">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-6 md:flex-row md:items-end">
        <p className="font-display text-[clamp(64px,14vw,200px)] leading-[0.8] tracking-tight text-[#efebe3]">{STORE.brand}</p>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <a href="#rail" className="ulink text-[12px] text-[#efebe3]">
            Back to the rail ↑
          </a>
          <p className="label text-[9.5px] text-[#8f897f]">
            © {STORE.brand} · {STORE.season} · {STORE.collection}
          </p>
        </div>
      </div>
    </footer>
  );
}

# The Rail — fashion storefront

A premium clothing store that works like a real rack: scroll to take pieces off a 3D rail,
open one and turn it around, watch a figure change outfits, zoom through the brand's letters,
and brush past the whole rail to make it swing.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger ·
Lenis smooth scroll · Zustand (bag, saved to localStorage) · next/font (Instrument Serif, Inter, JetBrains Mono, Anton)

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

## Make it yours

Everything brand-specific lives in **`src/data/store.ts`**:

- `STORE.brand`: header logo, page title and the giant cut-out word (3–6 letters works best)
- `STORE.season`, `collection`, `studio`, `socials`, `currency`, `freeShippingOver`
- `PRODUCTS`: name, colour, price, copy, sizes, sold-out sizes, and `type` (the garment shape used for placeholder art)

### Your own images (e.g. made in Canva)

Each product has `images: { front, back, look }`. Put the files in `public/images/` and set the paths:

```ts
images: { front: "/images/hoodie-oat-front.png", back: "/images/hoodie-oat-back.png", look: "/images/hoodie-oat-look.png" }
```

| Image | Canva size | What it shows |
|---|---|---|
| `<id>-front.png` | 800 × 1120 px | The garment on a hanger, front, hook at the top centre (about 1–2% down from the top), garment centred |
| `<id>-back.png` | 800 × 1120 px | Same, from the back, same position and size as the front |
| `<id>-look.png` | 800 × 2000 px | A full-length person wearing it, centred, feet near the bottom |
| `studio.jpg` | 1920 × 1280 px | Any landscape photo; it is revealed through the giant letters (set `STORE.studioImage`) |

- Export front / back / look as **PNG with a transparent background**. The rail overlaps the pieces,
  so a solid background would show as boxes.
- Keep every hanger hook in the same spot and every garment at a similar scale, so the rail lines up.
- Use the product `id`s from `src/data/store.ts` in the file names.

Leave any of them `null` and the drawn placeholder art (`src/lib/garments.ts`) is used instead.

### Editorial photos

`EDITORIAL` in `src/data/store.ts` holds the photo, headline and linked product for each editorial section:

| Slot | Canva size | Section |
|---|---|---|
| `street.image` | 1920 × 1280 px (JPG) | Full-screen photo revealed by the shrinking tiles; keep the person right of centre |
| `worn.image` | 800 × 2000 px (transparent PNG) | The person in "Lived in, not dressed up." (`hotspot` = where the tap dot sits, in %) |
| `gallery.items[n].image` | 1200 × 1500 px (JPG, 4:5) | The 5 photos in the sideways gallery |

## Where things are

| File | What it does |
|---|---|
| `src/components/RailHero.tsx` | 3D rack: front piece faces you, the rest hang edge-on; scroll-driven |
| `src/components/DetailView.tsx` | Take one off: FLIP fly-in, front/back flip + drag to turn, sizes, add to bag |
| `src/components/Lookbook.tsx` | Figure that changes outfits as you scroll |
| `src/components/Letters.tsx` | Brand word as an SVG mask, zoomed until the photo is full-bleed |
| `src/components/WholeRail.tsx` | All pieces on one rail, pendulum swing on pointer movement |
| `src/components/BagDrawer.tsx` | Bag with quantities, subtotal, free-shipping nudge |
| `src/lib/store.ts` | Zustand store (bag persisted to localStorage) |
| `src/lib/garments.ts` | Procedural garment / mannequin / studio art |
| `src/app/globals.css` | Design tokens (`@theme`) and motion |

## Still to connect

- **Checkout**: the button shows a notice. Wire it to Stripe Checkout or Shopify.
- **Newsletter**: `Newsletter.tsx` validates the email; post it to your email provider.
- **Products**: currently static in `store.ts`; swap for a CMS or Shopify Storefront API when ready.

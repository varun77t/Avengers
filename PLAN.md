# Build plan — "The Rail" fashion store

A premium fashion storefront in the style of the reel: a 3D clothing rack you scroll through,
garments you take off and turn around, a scroll-driven lookbook, a giant brand word with a photo
cut out of its letters, and a full rail of pieces that swing when you brush past them.

Brand name, copy and products are placeholders in one config file (`src/data/store.ts`) so the
site can be re-skinned for your own label.

---

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router)** | Same as the reel's original; file-based routing, image optimisation, easy Vercel deploy |
| Language | **TypeScript 5** | Typed product data + component props |
| UI runtime | **React 19** | Ships with Next 16 |
| Styling | **Tailwind CSS v4** (`@tailwindcss/postcss`) + a small `globals.css` for tokens & keyframes | Utility styling, design tokens via `@theme` |
| Animation | **GSAP 3** + **ScrollTrigger** (via a small `useScrollScene` hook) | Scroll-driven progress for the rail, lookbook and letter cut-out |
| Smooth scroll | **Lenis** (`lenis`) | The buttery inertial scroll seen in the reel; synced to ScrollTrigger |
| State | **Zustand** (+ `persist` middleware) | Bag contents + detail-view state, saved to localStorage |
| Fonts | **next/font/google**: Instrument Serif (titles), Inter (body), JetBrains Mono (labels), Anton (giant letters) | Self-hosted, no layout shift |
| Images | Procedural SVG garment art (placeholder) → swap for your own photos via `next/image` | Works out of the box; "your own images" later |
| Lint | ESLint (Next config) | Default from create-next-app |
| Deploy | Vercel (optional) | `vercel deploy` when ready |

### npm packages

Runtime:
- `next`, `react`, `react-dom`
- `gsap` — tweening + ScrollTrigger plugin (wired through `src/lib/useScrollScene.ts`; `@gsap/react` turned out unnecessary)
- `lenis` — smooth scrolling
- `zustand` — bag store with localStorage persistence

Dev:
- `typescript`, `@types/node`, `@types/react`, `@types/react-dom`
- `tailwindcss`, `@tailwindcss/postcss`
- `eslint`, `eslint-config-next`

No CSS-in-JS, no 3D engine: the "3D rack" is CSS 3D transforms (`perspective` + `rotateY`) driven
by scroll progress — light and fast.

---

## 2. Design system (observed from the reel)

- **Paper**: `#e8e5df` (warm greige), highlight `#efede8`
- **Ink**: `#1a1917`, secondary ink `#3a3833`, muted `#8b857c`, hairlines `rgba(26,25,23,.14)`
- **Footer**: near-black `#151412`
- **Type**
  - Display titles: Instrument Serif, tight leading (0.92), colour name in *italic* muted ("Hoodie / *in Oat*")
  - Labels: JetBrains Mono, 10px, uppercase, letter-spacing .14em ("01 / 08", "MATERIAL")
  - Body: Inter 12–14px
  - Logo: Inter 600, letter-spacing .45em ("V E R A")
  - Giant cut-out word: Anton
- **Controls**: 34px circle arrow buttons with hairline border, black pill buttons, pill email input
- **Motion**: ease `cubic-bezier(.22,.8,.2,1)`, staggered text rises on change, all motion off under
  `prefers-reduced-motion`

---

## 3. Page structure (single page + detail overlay)

1. **Header** (fixed): logo left · Rail / Lookbook / Studio centre · `Bag (0)` right (dot turns black when filled)
2. **Rail (hero)** — pinned for 8 steps
   - Front garment faces you; the rest hang edge-on (`rotateY(-72deg)`) along a sloped rail, spacing
     shrinking with depth
   - Scroll takes the front piece off (slides left + fades) and swings the next one forward;
     each piece has a "rest" plateau so it settles
   - Right panel: `01 / 08`, serif name + italic colour, rule, description, MATERIAL / FIT / SIZE, price, "View details ↗"
   - Left: vertical progress `01 | 08`; bottom: `AUTUMN 26 · THE AUTUMN RAIL · SCROLL · SELECT · EXPLORE` and `← 01 / 08 →`
3. **Detail overlay** ("Take one off, turn it around")
   - Garment flies from the rack into place (FLIP animation), hangs from a rail line coming in from the left
   - Front / Back toggle + drag-to-turn (3D flip with two faces)
   - `03 / 08 — SHIRTING`, title, price, description, size picker (sold-out sizes struck through),
     black "Add to bag — $110" bar, shipping note, Fabric / Fit / Made in table
   - "Back to the rail ×" pill, ← → to move between pieces, Esc to close
4. **Lookbook** — pinned for 8 steps
   - "One figure, *eight pieces.*" — a mannequin swaps garments as you scroll
   - Previous / next garments float in ghosted at the sides
   - Bottom-left: `01 / 08`, name, price, black "View piece" pill
5. **Letters** ("Cut once. / *Worn for years.*") — pinned
   - Paper layer with the brand word punched out (SVG mask) over a studio image
   - Scroll scales the mask about a point inside one letter until the photo is full-bleed, then a caption fades in
6. **Whole rail** — "That's the whole rail — 08 pieces / Brush past them — tap one to open it"
   - All 8 garments on one horizontal rail, spring-pendulum swing driven by pointer velocity; tap opens detail
7. **Newsletter** — "Hear when the *rail changes.*" + pill email field with black "Sign up →"
8. **Footer** (dark) — Shop / Studio / Help / Visit columns + socials
9. **Bag drawer** — slides in from the right; line items, remove, subtotal, checkout button (demo)

Responsive: under 820px the nav hides, the rack fills the width with `← 03 / 08 →` underneath,
the detail view stacks vertically, and the whole rail scrolls sideways.

---

## 4. File layout

```
src/
  app/
    layout.tsx          fonts, metadata, <SmoothScroll/>
    page.tsx            assembles the sections
    globals.css         Tailwind import, @theme tokens, keyframes
  components/
    SmoothScroll.tsx    Lenis + ScrollTrigger sync
    Header.tsx
    RailHero.tsx        3D rack + info panel + pager
    DetailView.tsx      overlay with flip, sizes, add to bag
    Lookbook.tsx
    Letters.tsx         SVG mask cut-out zoom
    WholeRail.tsx       swinging pendulum rail
    Newsletter.tsx
    Footer.tsx
    BagDrawer.tsx
  lib/
    garments.ts         procedural SVG garments, mannequin and studio scene
    art.ts              picks your photo if set, else generated art
    store.ts            Zustand store: bag, detail view, active index
    useSectionProgress.ts  ScrollTrigger progress hook
    math.ts             clamp / lerp / smoothstep / plateau
  data/
    store.ts            brand config + 8 products (swap in your own)
public/images/          drop your product photos here
```

---

## 5. Build order

1. Scaffold: `npx create-next-app@latest` (TS, Tailwind, App Router, src dir, ESLint), then
   `npm i gsap lenis zustand`
2. Design tokens + fonts + layout shell + header
3. Garment art generator (8 garment types × front/back, mannequin, studio scene)
4. Product data + Zustand bag store
5. Rail hero (the centrepiece), then detail overlay with FLIP + flip/drag
6. Lookbook, letters cut-out, whole rail, newsletter, footer, bag drawer
7. Run `npm run build` to type-check, preview desktop + mobile in the browser, polish spacing/motion

## 6. Making it yours

- `src/data/store.ts`: brand name, season, collection, studio address, currency, products
- Each product has `images: { front, back, look }`: put photos in `public/images/` and set the paths.
  Transparent PNGs of garments on hangers look best on the rail
- `studioImage`: the photo revealed through the letters
- Colours/fonts: `src/app/globals.css` (`@theme`) and `src/app/layout.tsx`

/**
 * Procedural garment art.
 *
 * These SVGs are placeholders so the store works out of the box. Set
 * `images.front / back / look` on a product in `src/data/store.ts` to use
 * your own photography instead.
 *
 * Every garment shares one 400 × 560 canvas. The hanger hook sits at
 * (200, HOOK_Y), so the rail can line every piece up by its hook.
 */

export type GarmentType =
  | "hoodie"
  | "shirt"
  | "camp"
  | "chore"
  | "coat"
  | "knit"
  | "cord"
  | "mock";

export const VB_W = 400;
export const VB_H = 560;
export const HOOK_Y = 12;

const C = 200;

type Geo = {
  sw: number; // shoulder half-width
  hw: number; // hem half-width
  ny: number; // neck y
  nw: number; // neck half-width
  H: number; // hem y
  co: number; // sleeve cuff outer x offset
  cw: number; // cuff width
  cy: number; // cuff y
  ay: number; // armpit y
  hem?: "tail" | "straight";
  neckDrop?: number;
  rib?: number;
  cuffRib?: number;
  sy: number;
};

const TYPES: Record<GarmentType, Omit<Geo, "sy">> = {
  hoodie: { sw: 114, hw: 108, ny: 88, nw: 36, H: 420, co: 150, cw: 48, cy: 404, ay: 206, neckDrop: 24, rib: 28, cuffRib: 26 },
  shirt: { sw: 108, hw: 108, ny: 82, nw: 30, H: 436, co: 144, cw: 42, cy: 416, ay: 198, hem: "tail" },
  camp: { sw: 112, hw: 112, ny: 84, nw: 30, H: 428, co: 146, cw: 44, cy: 412, ay: 200 },
  chore: { sw: 118, hw: 118, ny: 82, nw: 32, H: 432, co: 152, cw: 48, cy: 420, ay: 206 },
  coat: { sw: 114, hw: 110, ny: 82, nw: 32, H: 472, co: 150, cw: 48, cy: 438, ay: 206 },
  knit: { sw: 112, hw: 104, ny: 86, nw: 32, H: 410, co: 146, cw: 42, cy: 404, ay: 200, rib: 30, cuffRib: 28 },
  cord: { sw: 118, hw: 116, ny: 82, nw: 32, H: 410, co: 150, cw: 48, cy: 404, ay: 206 },
  mock: { sw: 108, hw: 102, ny: 88, nw: 28, H: 410, co: 142, cw: 40, cy: 404, ay: 200, rib: 26, cuffRib: 26 },
};

/* ---------- colour helpers ---------- */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
function rgb(h: string): [number, number, number] {
  let s = h.replace("#", "");
  if (s.length === 3) s = [...s].map((c) => c + c).join("");
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
/** a < 0 darkens (warm), a > 0 lightens toward paper. */
export function shade(h: string, a: number) {
  const [r, g, b] = rgb(h);
  if (a < 0) {
    const k = 1 + a;
    return toHex(r * k, g * k, b * k * 0.96);
  }
  return toHex(r + (255 - r) * a, g + (253 - g) * a, b + (246 - b) * a);
}
const lum = (h: string) => {
  const [r, g, b] = rgb(h);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
const X = (s: number, v: number) => C + s * v;
const f = (n: number) => Math.round(n * 10) / 10;

/** Rounds long decimals so server and browser produce byte-identical markup (avoids hydration mismatches). */
export const toDataUri = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(svg.replace(/-?\d+\.\d{3,}/g, (m) => String(Math.round(Number(m) * 100) / 100)));

/* ---------- shared shapes ---------- */
function bodyPath(t: Geo, back: boolean) {
  const { sw, hw, ny, nw, H, sy } = t;
  const drop = back ? -6 : t.neckDrop ?? 14;
  let d = `M${C - nw} ${ny} Q${C} ${ny + drop} ${C + nw} ${ny} L${C + sw} ${sy} C${C + sw + 5} ${sy + 70} ${C + hw + 3} ${H - 150} ${C + hw} ${H} `;
  if (t.hem === "tail")
    d += `C${C + hw - 24} ${H + 6} ${C + 44} ${H + 20} ${C} ${H + 20} C${C - 44} ${H + 20} ${C - hw + 24} ${H + 6} ${C - hw} ${H} `;
  else d += `Q${C} ${H + 8} ${C - hw} ${H} `;
  d += `C${C - hw - 3} ${H - 150} ${C - sw - 5} ${sy + 70} ${C - sw} ${sy} Z`;
  return d;
}

function sleevePath(t: Geo, s: number) {
  const { sw, co, cw, cy, ay, sy } = t;
  return `M${X(s, sw - 18)} ${sy - 1} C${X(s, sw + 8)} ${sy + 2} ${X(s, sw + 22)} ${sy + 30} ${X(s, co - 8)} ${cy - 160} L${X(s, co)} ${cy} Q${X(s, co - cw / 2)} ${cy + 7} ${X(s, co - cw)} ${cy + 2} C${X(s, co - cw + 2)} ${cy - 90} ${X(s, sw - 4)} ${ay + 60} ${X(s, sw - 12)} ${ay} L${X(s, sw - 24)} ${sy + 16} Z`;
}

function cuffBand(t: Geo, s: number, h: number) {
  const { co, cw, cy } = t;
  return `M${X(s, co - 1.3)} ${cy - h} L${X(s, co)} ${cy} Q${X(s, co - cw / 2)} ${cy + 7} ${X(s, co - cw)} ${cy + 2} L${X(s, co - cw + 0.6)} ${cy - h + 2} Q${X(s, co - cw / 2)} ${cy - h + 6} ${X(s, co - 1.3)} ${cy - h} Z`;
}

function hemBand(t: Geo, h: number) {
  const { hw, H } = t;
  return `M${C - hw + 0.6} ${H - h} Q${C} ${H - h + 8} ${C + hw - 0.6} ${H - h} L${C + hw} ${H} Q${C} ${H + 8} ${C - hw} ${H} Z`;
}

type K = {
  S: (a: number) => string;
  line: string;
  stitch: string;
  btn: string;
  p: string;
  dark: boolean;
  back: boolean;
  worn: boolean;
  skin: string;
};

const blur = (d: string, color: string, w: number, op: number, p: string) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${op}" filter="url(#${p}bl)"/>`;

const rib = (d: string, fill: string, p: string) =>
  `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${p}rib)"/>`;

const button = (x: number, y: number, r: number, k: K) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${k.btn}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.4)}" fill="#fff" opacity=".28"/>`;

function pocket(x: number, y: number, w: number, h: number, k: K, flap = false) {
  const { S, line, stitch, p } = k;
  const d = `M${x} ${y} H${x + w} V${y + h - 9} Q${x + w} ${y + h} ${x + w - 9} ${y + h} H${x + 9} Q${x} ${y + h} ${x} ${y + h - 9} Z`;
  const i = 4;
  const di = `M${x + i} ${y + 2} V${y + h - 9} Q${x + i} ${y + h - i} ${x + 9} ${y + h - i} H${x + w - 9} Q${x + w - i} ${y + h - i} ${x + w - i} ${y + h - 9} V${y + 2}`;
  let s = `<path d="${d}" transform="translate(1.5 2.5)" fill="#000" opacity=".14" filter="url(#${p}bl)"/><path d="${d}" fill="${S(0.025)}" stroke="${line}" stroke-opacity=".5" stroke-width="1"/><path d="${di}" fill="none" stroke="${stitch}" stroke-width=".9" stroke-dasharray="3 2.4"/>`;
  if (flap) {
    const fd = `M${x - 2} ${y - 3} H${x + w + 2} V${y + 15} L${x + w / 2} ${y + 22} L${x - 2} ${y + 15} Z`;
    s +=
      blur(`M${x} ${y + 17} L${x + w / 2} ${y + 24} L${x + w} ${y + 17}`, "#000", 4, 0.4, p) +
      `<path d="${fd}" fill="${S(0.04)}" stroke="${line}" stroke-opacity=".5" stroke-width="1"/>` +
      button(x + w / 2, y + 14, 3, k);
  }
  return s;
}

function shirtCollar(t: Geo, k: K, big = 1) {
  const { nw, ny } = t;
  const { S, line, p, worn } = k;
  const interior = `<path d="M${C - nw - 2} ${ny} Q${C} ${ny - 12} ${C + nw + 2} ${ny} L${C + nw} ${ny + 14} Q${C} ${ny + 26} ${C - nw} ${ny + 14} Z" fill="${S(-0.38)}"/>`;
  const stand = `<path d="M${C - nw - 5} ${ny - 5} Q${C} ${ny - 17} ${C + nw + 5} ${ny - 5} L${C + nw + 3} ${ny + 5} Q${C} ${ny - 5} ${C - nw - 3} ${ny + 5} Z" fill="${S(-0.07)}"/>`;
  const flap = (s: number) =>
    `M${X(s, nw + 7)} ${ny - 7} Q${X(s, nw + 9 * big)} ${f(ny + 18 * big)} ${X(s, 28 * big)} ${f(ny + 46 * big)} L${X(s, 1)} ${ny + 19} Q${X(s, 12)} ${ny + 4} ${X(s, nw - 4)} ${ny - 3} Z`;
  const under = (s: number) =>
    blur(`M${X(s, nw + 8)} ${ny + 12} Q${X(s, nw + 6 * big)} ${f(ny + 26 * big)} ${X(s, 26 * big)} ${f(ny + 52 * big)}`, "#000", 5, 0.4, p);
  return (
    (worn ? "" : interior + stand) +
    under(-1) +
    under(1) +
    [1, -1]
      .map((s) => `<path d="${flap(s)}" fill="${S(0.045)}" stroke="${line}" stroke-opacity=".55" stroke-width="1.1"/>`)
      .join("")
  );
}

function backCollar(t: Geo, k: K, h = 18) {
  const { nw, ny } = t;
  return `<path d="M${C - nw - 8} ${ny - 6} Q${C} ${ny - 18} ${C + nw + 8} ${ny - 6} L${C + nw + 10} ${ny + h - 6} Q${C} ${ny + h - 16} ${C - nw - 10} ${ny + h - 6} Z" fill="${k.S(0.03)}" stroke="${k.line}" stroke-opacity=".5" stroke-width="1"/>`;
}

function placket(t: Geo, k: K, top: number, n: number, r = 3.6) {
  const bottom = t.H + (t.hem === "tail" ? 20 : 8);
  let s = `<rect x="${C - 11}" y="${top}" width="22" height="${bottom - top}" fill="${k.S(0.02)}"/><path d="M${C - 11} ${top} V${bottom} M${C + 11} ${top} V${bottom}" stroke="${k.line}" stroke-opacity=".45" stroke-width="1"/>`;
  const y0 = top + 22;
  const y1 = t.H - 30;
  for (let i = 0; i < n; i++) s += button(C, y0 + (i * (y1 - y0)) / (n - 1), r, k);
  return s;
}

function shirtCuffs(t: Geo, k: K) {
  return [-1, 1]
    .map(
      (s) =>
        `<path d="M${X(s, t.co - 1.6)} ${t.cy - 34} Q${X(s, t.co - t.cw / 2)} ${t.cy - 28} ${X(s, t.co - t.cw + 0.5)} ${t.cy - 33}" fill="none" stroke="${k.line}" stroke-opacity=".6" stroke-width="1.1"/>` +
        button(X(s, t.co - 9), t.cy - 16, 2.6, k)
    )
    .join("");
}

function yoke(t: Geo, k: K, pleat = true) {
  const { sw, sy } = t;
  let s = `<path d="M${C - sw + 2} ${sy + 34} Q${C} ${sy + 44} ${C + sw - 2} ${sy + 34}" fill="none" stroke="${k.line}" stroke-opacity=".55" stroke-width="1.1"/>`;
  if (pleat)
    s +=
      blur(`M${C} ${sy + 46} L${C} ${sy + 140}`, "#000", 8, 0.18, k.p) +
      `<path d="M${C - 12} ${sy + 40} L${C - 14} ${sy + 120} M${C + 12} ${sy + 40} L${C + 14} ${sy + 120}" stroke="${k.line}" stroke-opacity=".45" stroke-width="1" fill="none"/>`;
  return s;
}

type Det = { behind?: string; body?: string; sleeves?: string; top?: string; clip?: string };

/* ---------- per-type details ---------- */
const DETAILS: Record<GarmentType, (t: Geo, k: K) => Det> = {
  hoodie(t, k) {
    const { nw, ny, H } = t;
    const { S, line, stitch, p, back, worn } = k;
    const hemRib = rib(hemBand(t, t.rib!), S(-0.04), p);
    const cuffs = [-1, 1].map((s) => rib(cuffBand(t, s, t.cuffRib!), S(-0.06), p)).join("");
    if (back) {
      const hb = `M${C - nw - 18} ${ny - 2} C${C - 92} ${ny + 40} ${C - 76} ${ny + 176} ${C} ${ny + 186} C${C + 76} ${ny + 176} ${C + 92} ${ny + 40} ${C + nw + 18} ${ny - 2} Q${C} ${ny - 14} ${C - nw - 18} ${ny - 2} Z`;
      return {
        body: hemRib + `<path d="${hb}" transform="translate(2 12)" fill="#000" opacity=".22" filter="url(#${p}bl)"/>`,
        sleeves: cuffs,
        top:
          `<path d="${hb}" fill="${S(0.01)}" stroke="${line}" stroke-opacity=".45"/>` +
          `<path d="M${C} ${ny - 8} L${C} ${ny + 184}" stroke="${line}" stroke-opacity=".55"/>` +
          blur(`M${C - 40} ${ny + 30} Q${C - 50} ${ny + 110} ${C - 20} ${ny + 170}`, "#fff", 12, 0.12, p) +
          blur(`M${C + 46} ${ny + 40} Q${C + 52} ${ny + 120} ${C + 26} ${ny + 172}`, "#000", 10, 0.14, p),
        clip: `<path d="${hb}"/>`,
      };
    }
    const hood = `M${C - nw - 28} ${ny + 20} C${C - nw - 44} ${ny - 48} ${C + nw + 44} ${ny - 48} ${C + nw + 28} ${ny + 20} Z`;
    const pt = H - 146;
    const pb = H - t.rib! - 8;
    const pouch =
      `<path d="M${C - 72} ${pt} L${C + 72} ${pt} L${C + 90} ${pb} L${C - 90} ${pb} Z" fill="${S(0.015)}" stroke="${line}" stroke-opacity=".5" stroke-width="1.1"/>` +
      `<path d="M${C - 68} ${pt + 4} L${C + 68} ${pt + 4}" stroke="${stitch}" stroke-dasharray="3 2.5" stroke-width=".9" fill="none"/>` +
      blur(`M${C - 74} ${pt + 4} L${C - 89} ${pb - 4}`, "#000", 6, 0.45, p) +
      blur(`M${C + 74} ${pt + 4} L${C + 89} ${pb - 4}`, "#000", 6, 0.45, p) +
      `<path d="M${C - 72} ${pt} L${C - 90} ${pb} M${C + 72} ${pt} L${C + 90} ${pb}" stroke="${S(-0.3)}" stroke-width="2.2"/>`;
    const lip = (s: number) =>
      `<path d="M${X(s, nw + 16)} ${ny - 6} C${X(s, nw + 16)} ${ny + 24} ${X(s, 18)} ${ny + 44} ${X(s, -6)} ${ny + 50} L${X(s, -2)} ${ny + 40} C${X(s, 14)} ${ny + 34} ${X(s, nw + 4)} ${ny + 18} ${X(s, nw + 4)} ${ny - 4} Z" fill="${S(s < 0 ? 0.04 : -0.02)}" stroke="${line}" stroke-opacity=".45"/>`;
    return {
      behind:
        `<path d="${hood}" fill="${S(-0.06)}" stroke="${line}" stroke-opacity=".35"/>` +
        blur(`M${C - nw - 18} ${ny - 16} Q${C} ${ny - 38} ${C + nw + 18} ${ny - 16}`, "#fff", 8, 0.2, p),
      clip: `<path d="${hood}"/>`,
      body: pouch + hemRib,
      sleeves: cuffs,
      top:
        (worn ? "" : `<path d="M${C - nw + 2} ${ny + 4} C${C - nw + 6} ${ny + 40} ${C + nw - 6} ${ny + 40} ${C + nw - 2} ${ny + 4} C${C + nw - 6} ${ny - 12} ${C - nw + 6} ${ny - 12} ${C - nw + 2} ${ny + 4} Z" fill="${S(-0.3)}"/>`) +
        lip(1) +
        lip(-1),
    };
  },

  shirt(t, k) {
    if (k.back) return { top: backCollar(t, k), body: yoke(t, k), sleeves: shirtCuffs(t, k) };
    const { sy } = t;
    return {
      body: placket(t, k, t.ny + 19, 7, 3.4) + pocket(C - 84, sy + 54, 54, 62, k, true) + pocket(C + 30, sy + 54, 54, 62, k, true),
      sleeves: shirtCuffs(t, k),
      top: shirtCollar(t, k, 1),
    };
  },

  camp(t, k) {
    const { nw, ny, sy, hw, H } = t;
    const { S, line, p } = k;
    const vents = `<path d="M${C - hw + 3} ${H} L${C - hw + 5} ${H - 24} M${C + hw - 3} ${H} L${C + hw - 5} ${H - 24}" stroke="${line}" stroke-opacity=".5"/>`;
    if (k.back) return { top: backCollar(t, k, 14), body: yoke(t, k, false) + vents, sleeves: shirtCuffs(t, k) };
    const vb = ny + 80;
    const lapel = (s: number) =>
      `M${X(s, nw + 6)} ${ny - 6} Q${X(s, nw + 20)} ${ny + 16} ${X(s, nw + 32)} ${ny + 40} L${X(s, 3)} ${vb + 2} L${X(s, nw + 2)} ${ny - 2} Z`;
    return {
      body: placket(t, k, vb, 5, 3.6) + pocket(C - 88, sy + 60, 50, 58, k) + vents,
      sleeves: shirtCuffs(t, k),
      top:
        `<path d="M${C - nw - 2} ${ny - 2} L${C} ${vb} L${C + nw + 2} ${ny - 2} Q${C} ${ny - 12} ${C - nw - 2} ${ny - 2} Z" fill="${k.worn ? k.skin : S(-0.38)}"/>` +
        (k.worn ? "" : `<path d="M${C - nw - 5} ${ny - 5} Q${C} ${ny - 16} ${C + nw + 5} ${ny - 5} L${C + nw + 3} ${ny + 3} Q${C} ${ny - 6} ${C - nw - 3} ${ny + 3} Z" fill="${S(-0.07)}"/>`) +
        [-1, 1].map((s) => blur(`M${X(s, nw + 10)} ${ny + 8} L${X(s, nw + 30)} ${ny + 46} L${X(s, 6)} ${vb + 6}`, "#000", 5, 0.35, p)).join("") +
        [-1, 1].map((s) => `<path d="${lapel(s)}" fill="${S(0.045)}" stroke="${line}" stroke-opacity=".55" stroke-width="1.1"/>`).join(""),
    };
  },

  chore(t, k) {
    const { sy, H } = t;
    if (k.back) return { top: backCollar(t, k, 20), body: yoke(t, k, false), sleeves: shirtCuffs(t, k) };
    return {
      body:
        placket(t, k, t.ny + 19, 5, 4.6) +
        pocket(C - 90, sy + 58, 52, 60, k) +
        pocket(C - 102, H - 150, 72, 96, k) +
        pocket(C + 30, H - 150, 72, 96, k),
      sleeves: shirtCuffs(t, k),
      top: shirtCollar(t, k, 1.35),
    };
  },

  cord(t, k) {
    return DETAILS.chore(t, k);
  },

  coat(t, k) {
    const { nw, ny, H, sy } = t;
    const { S, line, p } = k;
    if (k.back) {
      return {
        top: backCollar(t, k, 24),
        body:
          `<path d="M${C} ${sy + 20} V${H + 8}" stroke="${line}" stroke-opacity=".4" fill="none"/>` +
          blur(`M${C + 4} ${H - 120} V${H}`, "#000", 6, 0.3, p) +
          `<path d="M${C + 6} ${H - 120} V${H + 6}" stroke="${line}" stroke-opacity=".6" fill="none"/>` +
          `<rect x="${C - 62}" y="${ny + 236}" width="124" height="18" rx="2" fill="${S(0.03)}" stroke="${line}" stroke-opacity=".5"/>` +
          button(C - 52, ny + 245, 4, k) +
          button(C + 52, ny + 245, 4, k),
      };
    }
    const lb = ny + 150;
    const lapel = (s: number) =>
      `M${X(s, nw + 6)} ${ny - 8} L${X(s, nw + 30)} ${ny + 36} L${X(s, nw + 16)} ${ny + 44} L${X(s, nw + 50)} ${ny + 62} L${X(s, 4)} ${lb + 4} L${X(s, nw - 2)} ${ny + 2} Z`;
    const flapP = (x: number) =>
      blur(`M${x} ${H - 186} H${x + 70}`, "#000", 5, 0.35, p) +
      `<path d="M${x} ${H - 210} H${x + 70} V${H - 188} H${x} Z" fill="${S(0.03)}" stroke="${line}" stroke-opacity=".5"/>`;
    const neck = k.worn
      ? `<path d="M${C - 17} ${ny - 80} L${C + 17} ${ny - 80} L${C + 18} ${ny + 14} Q${C} ${ny + 22} ${C - 18} ${ny + 14} Z" fill="${k.skin}"/>`
      : "";
    return {
      body:
        `<path d="M${C} ${lb} V${H + 8}" stroke="${line}" stroke-opacity=".5" fill="none"/>` +
        button(C - 1, lb + 34, 5.5, k) +
        button(C - 1, lb + 116, 5.5, k) +
        button(C - 1, lb + 198, 5.5, k) +
        flapP(C - 106) +
        flapP(C + 36) +
        `<path d="M${C - 94} ${ny + 128} L${C - 50} ${ny + 122}" stroke="${S(-0.3)}" stroke-width="2.4"/>`,
      sleeves: [-1, 1]
        .map((s) => `<path d="M${X(s, t.co - 2)} ${t.cy - 40} L${X(s, t.co - t.cw + 1)} ${t.cy - 38}" stroke="${line}" stroke-opacity=".45"/>` + button(X(s, t.co - 10), t.cy - 26, 3, k) + button(X(s, t.co - 18), t.cy - 25, 3, k))
        .join(""),
      top:
        `<path d="M${C - nw + 2} ${ny} L${C} ${lb} L${C + nw - 2} ${ny} Q${C} ${ny - 10} ${C - nw + 2} ${ny} Z" fill="${k.worn ? "#2f2d2a" : S(-0.42)}"/>` +
        neck +
        [-1, 1].map((s) => blur(`M${X(s, nw + 30)} ${ny + 40} L${X(s, nw + 50)} ${ny + 66} L${X(s, 6)} ${lb + 8}`, "#000", 6, 0.35, p)).join("") +
        [1, -1].map((s) => `<path d="${lapel(s)}" fill="${S(0.035)}" stroke="${line}" stroke-opacity=".55" stroke-width="1.1"/>`).join(""),
    };
  },

  knit(t, k) {
    const { nw, ny } = t;
    const { S, p } = k;
    const hemRib = rib(hemBand(t, t.rib!), S(-0.05), p);
    const cuffs = [-1, 1].map((s) => rib(cuffBand(t, s, t.cuffRib!), S(-0.07), p)).join("");
    if (k.back) {
      return {
        body: hemRib,
        sleeves: cuffs,
        top: rib(`M${C - nw - 6} ${ny - 3} Q${C} ${ny - 14} ${C + nw + 6} ${ny - 3} L${C + nw + 3} ${ny + 7} Q${C} ${ny - 3} ${C - nw - 3} ${ny + 7} Z`, S(-0.04), p),
      };
    }
    const band = `M${C - nw - 8} ${ny - 4} Q${C} ${ny + 32} ${C + nw + 8} ${ny - 4} L${C + nw - 1} ${ny - 2} Q${C} ${ny + 18} ${C - nw + 1} ${ny - 2} Z`;
    return {
      body: hemRib,
      sleeves: cuffs,
      top:
        (k.worn ? "" : `<path d="M${C - nw} ${ny - 2} Q${C} ${ny - 12} ${C + nw} ${ny - 2} Q${C} ${ny + 18} ${C - nw} ${ny - 2} Z" fill="${S(-0.36)}"/>`) +
        blur(`M${C - nw - 6} ${ny + 4} Q${C} ${ny + 36} ${C + nw + 6} ${ny + 4}`, "#000", 5, 0.3, p) +
        rib(band, S(-0.05), p),
    };
  },

  mock(t, k) {
    const { nw, ny } = t;
    const { S, p } = k;
    const hemRib = rib(hemBand(t, t.rib!), S(-0.05), p);
    const cuffs = [-1, 1].map((s) => rib(cuffBand(t, s, t.cuffRib!), S(-0.07), p)).join("");
    const tube = `M${C - nw - 2} ${ny - 24} Q${C} ${ny - 20} ${C + nw + 2} ${ny - 24} L${C + nw + 5} ${ny + 6} Q${C} ${ny + 14} ${C - nw - 5} ${ny + 6} Z`;
    return {
      body: hemRib,
      sleeves: cuffs,
      top:
        blur(`M${C - nw - 4} ${ny + 10} Q${C} ${ny + 20} ${C + nw + 4} ${ny + 10}`, "#000", 6, 0.3, p) +
        rib(tube, S(-0.03), p) +
        (k.back || k.worn ? "" : `<path d="M${C - nw - 2} ${ny - 24} Q${C} ${ny - 32} ${C + nw + 2} ${ny - 24} Q${C} ${ny - 16} ${C - nw - 2} ${ny - 24} Z" fill="${S(-0.4)}"/>`) +
        blur(`M${C - nw + 4} ${ny - 18} L${C - nw + 6} ${ny + 4}`, "#fff", 6, 0.18, p),
    };
  },
};

/* ---------- main generator ---------- */
export type GarmentOpts = {
  view?: "front" | "back";
  hanger?: boolean;
  shadow?: boolean;
  /** draw for the mannequin: hands, neck, no inner lining */
  worn?: boolean;
  skin?: string;
  /** extra attributes on the root <svg> (for nesting) */
  attrs?: string;
  /** unique id prefix (deterministic, so SSR and client match) */
  id?: string;
};

export function garmentSVG(type: GarmentType, color: string, o: GarmentOpts = {}) {
  const t: Geo = { ...TYPES[type], sy: TYPES[type].ny + 16 };
  const back = o.view === "back";
  const worn = !!o.worn;
  const skin = o.skin ?? "#d8cec1";
  const p = (o.id ?? `${type}${color.replace("#", "")}${back ? "b" : "f"}${worn ? "w" : ""}`) + "_";
  const dark = lum(color) < 0.3;
  const S = (a: number) => shade(color, a);
  const k: K = {
    S,
    p,
    dark,
    back,
    worn,
    skin,
    line: shade(color, dark ? -0.45 : -0.24),
    stitch: dark ? shade(color, 0.22) : shade(color, -0.17),
    btn: dark ? shade(color, 0.3) : shade(color, -0.5),
  };
  const bodyD = bodyPath(t, back);
  const sl = [sleevePath(t, -1), sleevePath(t, 1)];
  const det = DETAILS[type](t, k);
  const texture =
    type === "knit" || type === "mock"
      ? `<rect width="${VB_W}" height="${VB_H}" fill="url(#${p}knit)"/>`
      : type === "cord"
        ? `<rect width="${VB_W}" height="${VB_H}" fill="url(#${p}wale)"/>`
        : "";
  const { sw, hw, sy, H, ay, co, cw, cy, ny } = t;

  const folds =
    blur(`M${C - hw * 0.5} ${sy + 90} Q${C - hw * 0.62} ${H - 160} ${C - hw * 0.46} ${H}`, "#000", 12, 0.14, p) +
    blur(`M${C + hw * 0.34} ${sy + 140} Q${C + hw * 0.46} ${H - 120} ${C + hw * 0.36} ${H}`, "#000", 10, 0.12, p) +
    blur(`M${C - hw * 0.12} ${sy + 50} Q${C - hw * 0.2} ${H - 200} ${C - hw * 0.08} ${H - 10}`, "#fff", 18, 0.1, p) +
    blur(`M${C - sw + 12} ${sy + 6} Q${C} ${sy + 22} ${C + sw - 12} ${sy + 6}`, "#fff", 10, 0.1, p);

  const sleeveShadows = [-1, 1]
    .map((s) => blur(`M${X(s, sw - 12)} ${ay} C${X(s, sw - 4)} ${ay + 60} ${X(s, co - cw + 2)} ${cy - 90} ${X(s, co - cw)} ${cy}`, "#000", 9, 0.32, p))
    .join("");

  const sleeveFolds = [-1, 1]
    .map(
      (s) =>
        blur(`M${X(s, sw + 4)} ${sy + 40} Q${X(s, co - cw / 2 + 2)} ${cy - 150} ${X(s, co - cw / 2)} ${cy - 10}`, "#fff", 9, 0.1, p) +
        blur(`M${X(s, co - cw + 4)} ${cy - 150} Q${X(s, co - cw / 2)} ${cy - 140} ${X(s, co - 6)} ${cy - 172}`, "#000", 3, 0.22, p) +
        blur(`M${X(s, sw + 8)} ${sy + 4} Q${X(s, sw + 20)} ${sy + 30} ${X(s, co - 10)} ${cy - 170}`, "#000", 5, 0.12, p)
    )
    .join("");

  const hands = worn
    ? [-1, 1]
        .map((s) => {
          const hx = co - cw / 2;
          return `<path d="M${X(s, hx - 12)} ${cy - 6} C${X(s, hx - 17)} ${cy + 26} ${X(s, hx - 8)} ${cy + 50} ${X(s, hx + 2)} ${cy + 48} C${X(s, hx + 15)} ${cy + 44} ${X(s, hx + 15)} ${cy + 18} ${X(s, hx + 12)} ${cy - 6} Z" fill="${skin}"/>`;
        })
        .join("")
    : "";

  const neck = worn ? `<path d="M${C - 17} ${ny - 80} L${C + 17} ${ny - 80} L${C + 19} ${ny + 18} L${C - 19} ${ny + 18} Z" fill="${skin}"/>` : "";

  const hook =
    o.hanger === false
      ? ""
      : `<path d="M200 ${ny + 6} L200 44 C200 34 211 31 213 21 C215 10 205 4 197 6 C190 8 187 15 189 20" fill="none" stroke="#2a2724" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

  const shadowG =
    o.shadow === false
      ? ""
      : `<g opacity=".3" fill="#3a2e24" filter="url(#${p}sh)" transform="translate(10 18)"><path d="${bodyD}"/><path d="${sl[0]}"/><path d="${sl[1]}"/>${det.clip ?? ""}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" ${o.attrs ?? ""}>
<defs>
<linearGradient id="${p}lt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
<linearGradient id="${p}vt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<filter id="${p}bl" filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="680"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="${p}sh" filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="680"><feGaussianBlur stdDeviation="12"/></filter>
<filter id="${p}nz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.3"/></filter>
<pattern id="${p}rib" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="2.2" height="10" fill="#000" fill-opacity=".16"/><rect x="2.6" width="1" height="10" fill="#fff" fill-opacity=".1"/></pattern>
<pattern id="${p}knit" width="7" height="8" patternUnits="userSpaceOnUse"><path d="M0 0 L3.5 4 L7 0 M0 4 L3.5 8 L7 4" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="1"/></pattern>
<pattern id="${p}wale" width="6" height="10" patternUnits="userSpaceOnUse"><rect width="3" height="10" fill="#000" fill-opacity=".13"/><rect x="3.6" width="1.2" height="10" fill="#fff" fill-opacity=".1"/></pattern>
<clipPath id="${p}cb"><path d="${bodyD}"/></clipPath>
<clipPath id="${p}cs"><path d="${sl[0]}"/><path d="${sl[1]}"/></clipPath>
<clipPath id="${p}ca"><path d="${bodyD}"/><path d="${sl[0]}"/><path d="${sl[1]}"/>${det.clip ?? ""}</clipPath>
</defs>
${shadowG}
${hook}
${det.behind ?? ""}
${neck}
<path d="${bodyD}" fill="${S(0)}"/>
<g clip-path="url(#${p}cb)">${texture}${folds}${det.body ?? ""}${sleeveShadows}</g>
${hands}
<path d="${sl[0]}" fill="${S(-0.03)}"/><path d="${sl[1]}" fill="${S(-0.03)}"/>
<g clip-path="url(#${p}cs)">${texture}${sleeveFolds}${det.sleeves ?? ""}</g>
${det.top ?? ""}
<g clip-path="url(#${p}ca)"><rect width="${VB_W}" height="${VB_H}" fill="url(#${p}lt)"/><rect width="${VB_W}" height="${VB_H}" fill="url(#${p}vt)"/><rect width="${VB_W}" height="${VB_H}" filter="url(#${p}nz)" opacity=".35"/></g>
</svg>`;
}

/* ---------- mannequin wearing a garment (lookbook) ---------- */
export const FIG_W = 400;
export const FIG_H = 1000;

export function figureSVG(type: GarmentType, color: string, attrs = "", id = "") {
  const g = TYPES[type];
  const p = `fig${id}${type}${color.replace("#", "")}_`;
  const skin = "#d6ccbf";
  const sc = 0.9;
  const tx = 200 - 200 * sc;
  const ty = 205 - g.ny * sc;
  const garment = garmentSVG(type, color, {
    hanger: false,
    shadow: false,
    worn: true,
    skin,
    id: p + "g",
    attrs: `x="${tx}" y="${f(ty)}" width="${VB_W * sc}" height="${VB_H * sc}"`,
  });
  const shoe = (s: number) => {
    const m = (x: number) => (s < 0 ? x : 400 - x);
    return `<path d="M${m(112)} 928 H${m(192)} Q${m(199)} 944 ${m(196)} 958 Q${m(194)} 965 ${m(186)} 965 H${m(104)} Q${m(91)} 965 ${m(93)} 955 Q${m(96)} 938 ${m(112)} 928 Z" fill="#ecebe6" stroke="#c9c6be"/><path d="M${m(94)} 957 H${m(196)}" stroke="#d2cfc7" stroke-width="3"/>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FIG_W} ${FIG_H}" ${attrs}>
<defs>
<radialGradient id="${p}hd" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${shade(skin, 0.25)}"/><stop offset="1" stop-color="${shade(skin, -0.12)}"/></radialGradient>
<linearGradient id="${p}tr" x1="0" x2="1"><stop offset="0" stop-color="#38383b"/><stop offset=".5" stop-color="#2c2c2f"/><stop offset="1" stop-color="#232326"/></linearGradient>
<filter id="${p}b" filterUnits="userSpaceOnUse" x="0" y="0" width="400" height="1000"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
<ellipse cx="200" cy="968" rx="140" ry="13" fill="#000" opacity=".16" filter="url(#${p}b)"/>
<path d="M118 470 L282 470 L292 934 L208 934 L200 612 L192 934 L108 934 Z" fill="url(#${p}tr)"/>
<path d="M152 530 L148 930 M250 530 L254 930" stroke="#000" stroke-width="5" opacity=".22" filter="url(#${p}b)"/>
<path d="M164 520 L162 930 M238 520 L240 930" stroke="#fff" stroke-width="6" opacity=".05"/>
<path d="M110 905 Q150 896 190 906 M210 906 Q250 896 290 905" stroke="#000" stroke-width="2" fill="none" opacity=".3"/>
${shoe(-1)}${shoe(1)}
${garment}
<path d="M183 150 L217 150 L215 166 L185 166 Z" fill="${shade(skin, -0.05)}"/>
<ellipse cx="200" cy="108" rx="38" ry="50" fill="url(#${p}hd)"/>
<path d="M180 150 Q200 162 220 150" stroke="${shade(skin, -0.2)}" stroke-width="1.2" fill="none" opacity=".6"/>
</svg>`;
}

/* ---------- studio scene (revealed through the letters) ---------- */
export function studioSVG(pieces: { type: GarmentType; color: string }[]) {
  const p = "studio_";
  const W = 1600;
  const H = 1000;
  const rail = pieces
    .slice(0, 5)
    .map((g, i) => {
      const w = 128;
      const h = (w * VB_H) / VB_W;
      const x = 1120 + i * 74 - w / 2;
      const y = 330 - (HOOK_Y / VB_H) * h;
      return garmentSVG(g.type, g.color, { id: `${p}r${i}`, attrs: `x="${x}" y="${f(y)}" width="${w}" height="${f(h)}"` });
    })
    .join("");
  const planks = [800, 832, 872, 924, 990].map((y) => `<path d="M0 ${y} H${W}" stroke="#4f3a26" stroke-opacity=".35" stroke-width="2"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="${p}wall" x1="0" x2="1"><stop offset="0" stop-color="#e7dccb"/><stop offset=".55" stop-color="#dccdb8"/><stop offset="1" stop-color="#c7b49b"/></linearGradient>
<linearGradient id="${p}wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".08"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<linearGradient id="${p}floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c7853"/><stop offset="1" stop-color="#5e4329"/></linearGradient>
<linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf8f2"/><stop offset="1" stop-color="#eee6d8"/></linearGradient>
<linearGradient id="${p}wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6644"/><stop offset="1" stop-color="#6b4c30"/></linearGradient>
<radialGradient id="${p}vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#2a1c10" stop-opacity="0"/><stop offset="1" stop-color="#2a1c10" stop-opacity=".45"/></radialGradient>
<filter id="${p}soft" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="${p}s8" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="${p}nz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.32"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#${p}wall)"/>
<rect width="${W}" height="770" fill="url(#${p}wv)"/>
<rect x="80" y="70" width="400" height="580" fill="url(#${p}sky)"/>
<path d="M80 70 H480 V650 H80 Z M280 70 V650 M80 260 H480 M80 450 H480" fill="none" stroke="#3b332a" stroke-width="10"/>
<polygon points="480,90 980,770 640,770 480,650" fill="#fff" opacity=".22" filter="url(#${p}soft)"/>
<polygon points="300,770 1100,770 1260,1000 420,1000" fill="#fff" opacity=".08" filter="url(#${p}soft)"/>
<rect y="760" width="${W}" height="${H - 760}" fill="url(#${p}floor)"/>
${planks}
<rect y="756" width="${W}" height="14" fill="#cbb9a0"/>
<polygon points="200,770 760,770 900,1000 240,1000" fill="#fff4e0" opacity=".14" filter="url(#${p}soft)"/>
<ellipse cx="1300" cy="772" rx="260" ry="14" fill="#000" opacity=".25" filter="url(#${p}s8)"/>
<path d="M1080 772 V330 H1520 V772 M1060 772 H1110 M1490 772 H1540" fill="none" stroke="#24211e" stroke-width="7" stroke-linecap="round"/>
${rail}
<ellipse cx="700" cy="980" rx="380" ry="24" fill="#000" opacity=".28" filter="url(#${p}s8)"/>
<rect x="400" y="660" width="22" height="320" fill="#5e4329"/>
<rect x="980" y="660" width="22" height="320" fill="#5e4329"/>
<rect x="370" y="640" width="660" height="26" fill="url(#${p}wood)"/>
<rect x="370" y="666" width="660" height="10" fill="#4f3822"/>
<rect x="440" y="604" width="170" height="36" rx="18" fill="#e3ddd0"/><ellipse cx="610" cy="622" rx="9" ry="18" fill="#cfc7b6"/>
<rect x="460" y="570" width="140" height="34" rx="17" fill="#5d6440"/><ellipse cx="600" cy="587" rx="8" ry="17" fill="#4a5033"/>
<rect x="640" y="608" width="130" height="32" rx="16" fill="#b5542a"/><ellipse cx="770" cy="624" rx="8" ry="16" fill="#963f1c"/>
<path d="M820 636 L880 600 M826 640 L888 622" stroke="#3a3632" stroke-width="4" stroke-linecap="round"/><circle cx="812" cy="638" r="7" fill="none" stroke="#3a3632" stroke-width="3"/>
<path d="M930 640 Q920 590 940 560 Q960 590 950 640 Z" fill="#cfc5b4"/>
<path d="M940 562 Q930 480 900 440 M942 560 Q950 470 990 430 M940 560 Q940 500 948 450" stroke="#5a6146" stroke-width="3" fill="none"/>
<ellipse cx="900" cy="446" rx="16" ry="7" fill="#6f7a55" transform="rotate(-30 900 446)"/><ellipse cx="988" cy="434" rx="16" ry="7" fill="#6f7a55" transform="rotate(25 988 434)"/><ellipse cx="948" cy="454" rx="14" ry="6" fill="#7d8762" transform="rotate(-70 948 454)"/><ellipse cx="920" cy="500" rx="14" ry="6" fill="#6f7a55" transform="rotate(-20 920 500)"/><ellipse cx="966" cy="490" rx="14" ry="6" fill="#7d8762" transform="rotate(30 966 490)"/>
<rect width="${W}" height="${H}" fill="url(#${p}vig)"/>
<rect width="${W}" height="${H}" filter="url(#${p}nz)" opacity=".25"/>
</svg>`;
}

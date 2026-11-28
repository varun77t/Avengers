/**
 * Placeholder "editorial photos": a backdrop with the mannequin wearing a
 * piece. Replace them with your own photos via EDITORIAL in src/data/store.ts.
 */
import { figureSVG, shade, type GarmentType } from "./garments";

export type ScenePreset = "street" | "stone" | "sea" | "dusk" | "courtyard";

type Fig = { type: GarmentType; color: string } | null;

const grain = (p: string, w: number, h: number, op = 0.22) =>
  `<filter id="${p}nz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.32"/></filter>
<rect width="${w}" height="${h}" filter="url(#${p}nz)" opacity="${op}"/>`;

const vignette = (p: string, w: number, h: number, op = 0.4) =>
  `<radialGradient id="${p}vg" cx=".5" cy=".5" r=".75"><stop offset=".5" stop-color="#1e150c" stop-opacity="0"/><stop offset="1" stop-color="#1e150c" stop-opacity="${op}"/></radialGradient><rect width="${w}" height="${h}" fill="url(#${p}vg)"/>`;

const blurF = (p: string, w: number, h: number, sd: number, id = "bl") =>
  `<filter id="${p}${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><feGaussianBlur stdDeviation="${sd}"/></filter>`;

function backdrop(preset: ScenePreset, p: string, w: number, h: number) {
  switch (preset) {
    case "street": {
      const vx = w * 0.42;
      const vy = h * 0.46;
      const lines = Array.from({ length: 14 }, (_, i) => {
        const x = (i / 13) * w * 1.3 - w * 0.15;
        return `<path d="M${vx} ${vy + 30} L${x} ${h}" stroke="#4d463d" stroke-opacity=".25"/>`;
      }).join("");
      const rows = Array.from({ length: 9 }, (_, i) => {
        const t = Math.pow((i + 1) / 9, 1.8);
        const y = vy + 30 + (h - vy - 30) * t;
        return `<path d="M0 ${y} H${w}" stroke="#4d463d" stroke-opacity="${0.12 + t * 0.2}"/>`;
      }).join("");
      const win = (x: number, y: number, ww: number, hh: number) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="#5b5247" opacity=".55"/>`;
      return `
<defs><linearGradient id="${p}lb" x1="0" x2="1"><stop offset="0" stop-color="#a99d89"/><stop offset="1" stop-color="#cbbfa9"/></linearGradient>
<linearGradient id="${p}rb" x1="1" x2="0"><stop offset="0" stop-color="#9c907c"/><stop offset="1" stop-color="#c2b6a0"/></linearGradient>
<linearGradient id="${p}gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a9183"/><stop offset="1" stop-color="#5f584e"/></linearGradient>
${blurF(p, w, h, 30)}</defs>
<rect width="${w}" height="${h}" fill="#e2ddd2"/>
<rect x="${vx - 40}" y="${vy - 120}" width="80" height="150" fill="#c9c1b1"/><path d="M${vx - 30} ${vy + 30} V${vy - 40} Q${vx} ${vy - 80} ${vx + 30} ${vy - 40} V${vy + 30}" fill="#8f8676"/>
<polygon points="0,0 ${vx - 40},${vy - 150} ${vx - 40},${vy + 30} 0,${h * 0.98}" fill="url(#${p}lb)"/>
<polygon points="${w},0 ${vx + 40},${vy - 150} ${vx + 40},${vy + 30} ${w},${h * 0.86}" fill="url(#${p}rb)"/>
${[0.05, 0.16, 0.25].map((t) => win(w * t, h * (0.18 + t * 0.4), w * (0.06 - t * 0.12), h * (0.22 - t * 0.3))).join("")}
${[0.7, 0.8, 0.9].map((t) => win(w * t, h * (0.12 + (1 - t) * 0.6), w * (0.04 + (t - 0.6) * 0.08), h * (0.2 + (t - 0.6) * 0.3))).join("")}
<polygon points="0,${h} 0,${h * 0.98} ${vx - 40},${vy + 30} ${vx + 40},${vy + 30} ${w},${h * 0.86} ${w},${h}" fill="url(#${p}gd)"/>
${lines}${rows}
<ellipse cx="${vx}" cy="${vy - 60}" rx="${w * 0.12}" ry="${h * 0.2}" fill="#fff" opacity=".35" filter="url(#${p}bl)"/>`;
    }
    case "stone":
      return `
<defs><linearGradient id="${p}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cdbba1"/><stop offset="1" stop-color="#9f8c73"/></linearGradient>${blurF(p, w, h, 26)}</defs>
<rect width="${w}" height="${h}" fill="url(#${p}w)"/>
${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${(i + 1) * h * 0.11} H${w}" stroke="#7d6c57" stroke-opacity=".25"/>`).join("")}
${Array.from({ length: 16 }, (_, i) => `<path d="M${((i * 37) % 9) * w * 0.12 + (i % 2) * w * 0.06} ${Math.floor(i / 2) * h * 0.11} v${h * 0.11}" stroke="#7d6c57" stroke-opacity=".2"/>`).join("")}
<rect y="${h * 0.8}" width="${w}" height="${h * 0.2}" fill="#6f604f"/>
<ellipse cx="${w * 0.3}" cy="${h * 0.25}" rx="${w * 0.4}" ry="${h * 0.25}" fill="#fff6e4" opacity=".25" filter="url(#${p}bl)"/>`;
    case "sea":
      return `
<defs><linearGradient id="${p}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dcdb"/><stop offset="1" stop-color="#c3c9ca"/></linearGradient>
<linearGradient id="${p}sa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8cbb2"/><stop offset="1" stop-color="#b9a688"/></linearGradient>${blurF(p, w, h, 4)}</defs>
<rect width="${w}" height="${h}" fill="url(#${p}sk)"/>
<rect y="${h * 0.36}" width="${w}" height="${h * 0.2}" fill="#8b98a0"/>
${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${h * (0.4 + i * 0.03)} H${w}" stroke="#dfe5e7" stroke-opacity="${0.15 + i * 0.05}" stroke-width="2" filter="url(#${p}bl)"/>`).join("")}
<path d="M0 ${h * 0.56} Q${w * 0.5} ${h * 0.53} ${w} ${h * 0.57} V${h} H0 Z" fill="url(#${p}sa)"/>
<path d="M0 ${h * 0.62} Q${w * 0.18} ${h * 0.55} ${w * 0.32} ${h * 0.66} L${w * 0.34} ${h} H0 Z" fill="#c7b48f"/>
${Array.from({ length: 24 }, (_, i) => {
  const x = (i / 24) * w * 0.32;
  const y = h * (0.62 + ((i * 7) % 5) * 0.012);
  return `<path d="M${x} ${y + 40} q${4 + (i % 3) * 3} -30 ${10 + (i % 4) * 4} -${50 + (i % 5) * 10}" stroke="#8d8a5f" stroke-width="2" fill="none" opacity=".7"/>`;
}).join("")}`;
    case "dusk":
      return `
<defs><linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d5562"/><stop offset="1" stop-color="#2b2f37"/></linearGradient>
<radialGradient id="${p}lamp" cx="${0.82}" cy="${0.2}" r=".35"><stop offset="0" stop-color="#f1c98a" stop-opacity=".75"/><stop offset="1" stop-color="#f1c98a" stop-opacity="0"/></radialGradient>${blurF(p, w, h, 10)}</defs>
<rect width="${w}" height="${h}" fill="url(#${p}w)"/>
<rect width="${w}" height="${h}" fill="url(#${p}lamp)"/>
<path d="M${w * 0.84} ${h} V${h * 0.2}" stroke="#1d2026" stroke-width="10"/><circle cx="${w * 0.84}" cy="${h * 0.19}" r="16" fill="#ffe2ad"/>
<rect y="${h * 0.82}" width="${w}" height="${h * 0.18}" fill="#24272d"/>
<ellipse cx="${w * 0.84}" cy="${h * 0.9}" rx="30" ry="${h * 0.08}" fill="#f1c98a" opacity=".35" filter="url(#${p}bl)"/>`;
    case "courtyard":
      return `
<defs><linearGradient id="${p}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ead9bd"/><stop offset="1" stop-color="#cdb491"/></linearGradient>${blurF(p, w, h, 9)}</defs>
<rect width="${w}" height="${h}" fill="url(#${p}w)"/>
${Array.from({ length: 22 }, (_, i) => {
  const x = w * (0.55 + ((i * 13) % 10) * 0.05);
  const y = h * (0.02 + ((i * 7) % 11) * 0.04);
  return `<ellipse cx="${x}" cy="${y}" rx="${22 + (i % 4) * 8}" ry="${9 + (i % 3) * 4}" transform="rotate(${(i * 47) % 180} ${x} ${y})" fill="#5a4630" opacity=".2" filter="url(#${p}bl)"/>`;
}).join("")}
<rect y="${h * 0.83}" width="${w}" height="${h * 0.17}" fill="#b0967a"/>`;
  }
}

/** A placeholder editorial photo: backdrop + the mannequin wearing a piece. */
export function sceneSVG(preset: ScenePreset, fig: Fig, w: number, h: number, figX = 0.5, figH = 0.86) {
  const p = `sc${preset}${w}x${h}_`;
  let figure = "";
  if (fig) {
    const fh = h * figH;
    const fw = fh * 0.4;
    figure = figureSVG(fig.type, fig.color, `x="${w * figX - fw / 2}" y="${h * 0.985 - fh}" width="${fw}" height="${fh}"`, p);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">
${backdrop(preset, p, w, h)}
${figure}
${vignette(p, w, h, preset === "dusk" ? 0.55 : 0.35)}
${grain(p, w, h)}
</svg>`;
}

/** "Every cloth on one table": fabric swatches on a workbench. */
export function swatchesSVG(colors: string[], w = 800, h = 1000) {
  const p = "sw_";
  const sw = colors
    .map((c, i) => {
      const x = w * 0.08 + (i % 3) * w * 0.26 + (i > 2 ? w * 0.05 : 0);
      const y = h * 0.08 + Math.floor(i / 3) * h * 0.27;
      const rot = ((i * 17) % 14) - 7;
      const pat = i % 3 === 0 ? `url(#${p}rib)` : i % 3 === 1 ? `url(#${p}tw)` : `url(#${p}kn)`;
      return `<g transform="rotate(${rot} ${x + 110} ${y + 120})"><rect x="${x + 6}" y="${y + 10}" width="220" height="240" rx="4" fill="#000" opacity=".25" filter="url(#${p}bl)"/><rect x="${x}" y="${y}" width="220" height="240" rx="3" fill="${c}"/><rect x="${x}" y="${y}" width="220" height="240" rx="3" fill="${pat}"/><path d="M${x} ${y + 236} h220" stroke="${shade(c, -0.25)}" stroke-width="5" stroke-dasharray="3 3"/></g>`;
    })
    .join("");
  const buttons = Array.from({ length: 7 }, (_, i) => {
    const x = w * (0.1 + (i % 4) * 0.06);
    const y = h * (0.86 + Math.floor(i / 4) * 0.05);
    return `<circle cx="${x}" cy="${y}" r="15" fill="#5b4632"/><circle cx="${x - 4}" cy="${y - 3}" r="2.6" fill="#2d2116"/><circle cx="${x + 4}" cy="${y + 3}" r="2.6" fill="#2d2116"/><circle cx="${x - 4}" cy="${y + 3}" r="2.6" fill="#2d2116"/><circle cx="${x + 4}" cy="${y - 3}" r="2.6" fill="#2d2116"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="${p}wd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6847"/><stop offset="1" stop-color="#5e4329"/></linearGradient>
<pattern id="${p}rib" width="6" height="10" patternUnits="userSpaceOnUse"><rect width="3" height="10" fill="#000" fill-opacity=".14"/></pattern>
<pattern id="${p}tw" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 L8 0" stroke="#000" stroke-opacity=".12"/></pattern>
<pattern id="${p}kn" width="8" height="9" patternUnits="userSpaceOnUse"><path d="M0 0 L4 4.5 L8 0 M0 4.5 L4 9 L8 4.5" fill="none" stroke="#000" stroke-opacity=".14"/></pattern>
${blurF(p, w, h, 8)}</defs>
<rect width="${w}" height="${h}" fill="url(#${p}wd)"/>
${Array.from({ length: 30 }, (_, i) => `<path d="M0 ${i * 34 + ((i * 13) % 9)} C${w * 0.3} ${i * 34 + 8} ${w * 0.7} ${i * 34 - 6} ${w} ${i * 34 + 4}" stroke="#3e2a18" stroke-opacity=".18" fill="none"/>`).join("")}
${sw}
${buttons}
<g transform="rotate(-24 ${w * 0.72} ${h * 0.9})"><path d="M${w * 0.55} ${h * 0.9} L${w * 0.9} ${h * 0.875} M${w * 0.55} ${h * 0.9} L${w * 0.9} ${h * 0.93}" stroke="#9a9a9a" stroke-width="10" stroke-linecap="round"/><circle cx="${w * 0.52}" cy="${h * 0.87}" r="20" fill="none" stroke="#2b2b2b" stroke-width="8"/><circle cx="${w * 0.52}" cy="${h * 0.94}" r="20" fill="none" stroke="#2b2b2b" stroke-width="8"/></g>
${vignette(p, w, h, 0.35)}
${grain(p, w, h)}
</svg>`;
}

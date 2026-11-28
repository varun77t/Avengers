import { EDITORIAL, PRODUCTS, STORE, type Product } from "@/data/store";
import { figureSVG, garmentSVG, studioSVG, toDataUri } from "./garments";
import { sceneSVG, swatchesSVG, type ScenePreset } from "./scenes";

export type Art = { front: string; back: string; look: string };

const cache = new Map<string, Art>();

/** Your photo if one is set on the product, otherwise the drawn placeholder. */
export function artFor(p: Product): Art {
  const hit = cache.get(p.id);
  if (hit) return hit;
  const art: Art = {
    front: p.images.front ?? toDataUri(garmentSVG(p.type, p.hex, { view: "front" })),
    back: p.images.back ?? toDataUri(garmentSVG(p.type, p.hex, { view: "back" })),
    look: p.images.look ?? toDataUri(figureSVG(p.type, p.hex)),
  };
  cache.set(p.id, art);
  return art;
}

const byId = (id: string | null) => PRODUCTS.find((p) => p.id === id) ?? null;
const fig = (id: string | null) => {
  const p = byId(id);
  return p ? { type: p.type, color: p.hex } : null;
};

const sceneCache = new Map<string, string>();
const memo = (k: string, make: () => string) => {
  let v = sceneCache.get(k);
  if (!v) sceneCache.set(k, (v = make()));
  return v;
};

/** Full-screen photo behind the tile reveal. */
export const streetImage = () =>
  EDITORIAL.street.image ?? memo("street", () => toDataUri(sceneSVG("street", fig(EDITORIAL.street.productId), 1600, 1000, 0.66, 0.88)));

/** Figure for the "worn" section (transparent). */
export const wornImage = () => {
  if (EDITORIAL.worn.image) return EDITORIAL.worn.image;
  const p = byId(EDITORIAL.worn.productId);
  return p ? artFor(p).look : "";
};

const GALLERY_SCENES: ScenePreset[] = ["stone", "sea", "dusk", "courtyard"];
/** Gallery photos, in order. */
export const galleryImages = () =>
  EDITORIAL.gallery.items.map(
    (it, i) =>
      it.image ??
      memo(`g${i}`, () =>
        it.productId
          ? toDataUri(sceneSVG(GALLERY_SCENES[i % GALLERY_SCENES.length], fig(it.productId), 800, 1000, 0.5, 0.92))
          : toDataUri(swatchesSVG(PRODUCTS.map((p) => p.hex)))
      )
  );

let studio: string | null = null;
export function studioImage() {
  if (STORE.studioImage) return STORE.studioImage;
  if (!studio) {
    const order = [1, 2, 3, 0, 6];
    studio = toDataUri(studioSVG(order.map((i) => ({ type: PRODUCTS[i].type, color: PRODUCTS[i].hex }))));
  }
  return studio;
}

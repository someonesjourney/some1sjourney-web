export const BACKGROUND_SCENES = {
  raven: "home-raven-doors-apples-arrows",
  collection: "02-collection",
  journey: "01-home-hero",
  arena: "03-arena",
  phases: "04-phases-roadmap",
  story: "05-about-story",
  marketplace: "06-marketplace-mint",
  community: "07-community",
  characters: "08-characters-lore",
  faq: "09-faq-support",
  lost: "10-lost-404",
  velvet: "velvet-cards-scattered-4k",
} as const;

export type BackgroundScene = keyof typeof BACKGROUND_SCENES;

export const BACKGROUND_WIDTHS = [1280, 1920, 3840] as const;

export function backgroundBase(scene: BackgroundScene) {
  return `/backgrounds/${BACKGROUND_SCENES[scene]}`;
}

export function backgroundSrcSet(scene: BackgroundScene, ext: "avif" | "webp" | "jpg") {
  const base = backgroundBase(scene);
  return BACKGROUND_WIDTHS.map((width) => `${base}-${width}.${ext} ${width}w`).join(", ");
}

export function backgroundFallbackSrc(scene: BackgroundScene) {
  return `${backgroundBase(scene)}-1920.jpg`;
}

export function photoLayerHtml(
  scene: BackgroundScene,
  options: { priority?: boolean; variant?: "section" | "page" | "hero" } = {},
) {
  const priority = Boolean(options.priority);
  const variant = options.variant ?? "section";
  const loading = priority ? "eager" : "lazy";
  const fetchPriority = priority ? "high" : "low";
  const decoding = priority ? "sync" : "async";
  return `<div class="journey-photo journey-photo--${variant}" data-parallax-bg data-scene="${scene}" aria-hidden="true"><div class="journey-photo-shift"><picture><source type="image/avif" srcset="${backgroundSrcSet(scene, "avif")}" sizes="100vw"><source type="image/webp" srcset="${backgroundSrcSet(scene, "webp")}" sizes="100vw"><img src="${backgroundFallbackSrc(scene)}" srcset="${backgroundSrcSet(scene, "jpg")}" sizes="100vw" alt="" width="3840" height="2160" decoding="${decoding}" loading="${loading}" fetchpriority="${fetchPriority}"></picture></div><div class="journey-photo-shade"></div></div>`;
}

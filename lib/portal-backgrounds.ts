import { photoLayerHtml, type BackgroundScene } from "@/lib/backgrounds";

const HOME_SECTIONS: Array<{ open: string; scene: BackgroundScene }> = [
  { open: '<section class="archive shell scroll" id="cards">', scene: "collection" },
  { open: '<section class="chapter shell scroll" id="what-is">', scene: "journey" },
  { open: '<section class="chapter scroll" id="discovery">', scene: "story" },
  { open: '<section class="chapter shell scroll" id="path-beyond">', scene: "journey" },
  { open: '<section class="chapter collection scroll" id="identities">', scene: "velvet" },
  { open: '<section class="chapter scroll print-chapter" id="print-gallery"', scene: "collection" },
  { open: '<section class="chapter shell scroll" id="tribes"', scene: "characters" },
  { open: '<section class="chapter shell scroll split-art memory-cinema" id="memories">', scene: "velvet" },
  { open: '<section class="chapter shell scroll" id="compete-evolve">', scene: "community" },
  { open: '<section class="chapter shell economy">', scene: "marketplace" },
  { open: '<section class="chapter shell scroll" id="season-one">', scene: "phases" },
  { open: '<section class="chapter shell scroll" id="evolution">', scene: "phases" },
  { open: '<section class="chapter shell scroll" id="early-access">', scene: "raven" },
];

export const PORTAL_PAGE_SCENES: Record<string, BackgroundScene> = {
  "game-hub": "community",
  "path-of-becoming": "phases",
  combat: "arena",
  "how-it-works": "story",
  packages: "marketplace",
  pages: "lost",
  accessories: "faq",
  icons: "faq",
};

function insertAfterOpenTag(html: string, open: string, insertion: string) {
  const index = html.indexOf(open);
  if (index < 0) return html;
  const tagEnd = html.indexOf(">", index);
  if (tagEnd < 0) return html;
  return `${html.slice(0, tagEnd + 1)}${insertion}${html.slice(tagEnd + 1)}`;
}

export function decoratePortalHtml(page: string, html: string) {
  if (page !== "home") return html;

  let next = html.replace(
    '<figure class="scene" aria-hidden="true"></figure>',
    `<figure class="scene" aria-hidden="true">${photoLayerHtml("raven", { priority: true, variant: "hero" })}</figure>`,
  );

  // The public cover opens the actual in-app card, not a duplicate preview.
  next = next
    .replace('<div class="stage-frame">', '<a class="stage-frame" id="station-app-link" href="/app/card/01">')
    .replace('</div><figcaption><span class="card-name" id="card-name"', '</a><figcaption><a href="/app/card/01" class="card-name" id="card-name"')
    .replace('</span><bdi class="roman" id="roman">', '</a><bdi class="roman" id="roman">');
  next = next.replace(/<button class="showcase" type="button" data-pick="([012])">([\s\S]*?)<\/button>/g,
    (_, pick, body) => `<a class="showcase" href="/app/card/${String(Number(pick) * 5 + 1).padStart(2, "0")}">${body}</a>`);
  // Keep the cover's four topics on this page; the promoted chapter has its own app entry.
  next = next.replace(/<div class="quick"[^>]*>[\s\S]*?<\/div><\/div>/, block =>
    block.replace('href="#discovery"', 'href="#discovery" data-priority="discover"')
      .replace('href="#identities"', 'href="#identities" data-priority="identities"')
      .replace('href="#compete-evolve"', 'href="#compete-evolve" data-priority="play"')
      .replace('href="#season-one"', 'href="#season-one" data-priority="season"'));

  for (const section of HOME_SECTIONS) {
    next = insertAfterOpenTag(next, section.open, photoLayerHtml(section.scene, { variant: "section" }));
  }

  return next;
}

export function portalPageScene(page: string): BackgroundScene | null {
  if (page === "home") return "raven";
  return PORTAL_PAGE_SCENES[page] ?? null;
}

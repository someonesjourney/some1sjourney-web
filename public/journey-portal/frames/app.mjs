import { catalog } from "./catalog.mjs";

const en = document.documentElement.lang === "en";
const l = (ar, en_) => (en ? en_ : ar);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const frames = new Map(catalog.map((x) => [x.id, x]));
const cards = {
  "01": ["The Migrant’s Call", "نداء المهاجر"],
  "06": ["Locks & Doors", "أقفال وأبواب"],
  11: ["Wishbearer", "الجن الأزرق"],
};

let card = "01";
let selected = null;

function tell(ar, en_) {
  const node = $("#frame-status");
  if (node) node.textContent = l(ar, en_);
}

function render() {
  const effective = selected;
  const art = $("#frame-art");
  art.src = `/journey-portal/genesis/${card}.webp`;
  art.alt = cards[card][en ? 0 : 1];
  $("#frame-card-label").textContent = cards[card][en ? 0 : 1];

  const overlay = $("#frame-overlay");
  overlay.hidden = !effective;
  if (effective) {
    overlay.src = `/journey-portal/frames/${effective}.svg?v=2`;
    overlay.style.setProperty("--frame-hue", frames.get(effective).hex);
  } else {
    overlay.removeAttribute("src");
    overlay.style.removeProperty("--frame-hue");
  }

  $("#frame-stage-label").textContent = effective
    ? l("معاينة: ", "Preview: ") + frames.get(effective)[en ? "en" : "ar"]
    : l("من غير إطار", "No frame equipped");

  for (const b of $$("[data-frame-card]")) {
    b.setAttribute("aria-pressed", String(b.dataset.frameCard === card));
  }

  for (const b of $$("[data-try-frame]")) {
    const id = b.dataset.tryFrame;
    b.setAttribute("aria-pressed", String(id === selected));
    b.closest("li")?.classList.toggle("picked", id === selected);
    const status = b.querySelector(".frame-shelf-status");
    if (status) {
      status.textContent = l("قريبًا للشراء", "Coming soon");
    }
  }

  for (const artNode of $$("[data-sample-art]")) {
    artNode.src = `/journey-portal/genesis/${card}.webp`;
  }

  const remove = $("#remove-frame");
  if (remove) remove.disabled = !effective;
}

$$("[data-frame-card]").forEach((b) =>
  b.addEventListener("click", () => {
    card = b.dataset.frameCard;
    render();
    tell("ده الكارت اللي بتجرّب عليه.", "This is the card you’re previewing.");
  }),
);

$$("[data-try-frame]").forEach((b) =>
  b.addEventListener("click", () => {
    selected = b.dataset.tryFrame;
    render();
    tell("دي معاينة بس. الشراء لسه قريب.", "Preview only — purchases are coming soon.");
  }),
);

const remove = $("#remove-frame");
if (remove) {
  remove.addEventListener("click", () => {
    selected = null;
    render();
    tell("اتشالت المعاينة.", "Preview cleared.");
  });
}

render();
tell(
  "مجموعة معاينة — جرّب الإطارات، والشراء قريبًا.",
  "Preview collection — try frames on your card. Purchases are coming soon.",
);
const MAX_X = 18;
const MAX_Y = 14;
const LERP = 0.16;
const SCALE = 1.08;

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const coarsePointer = matchMedia("(pointer: coarse)");

const layers = new Map();
let pointerX = 0;
let pointerY = 0;
let raf = 0;
let watching = false;
let mouseActive = false;

function motionEnabled() {
  return !reduceMotion.matches;
}

function ensureLayer(root) {
  if (layers.has(root)) return layers.get(root);
  const shift = root.querySelector(".journey-photo-shift");
  if (!shift) return null;
  const layer = {
    root,
    shift,
    visible: true,
    x: 0,
    y: 0,
  };
  layers.set(root, layer);
  applyTransform(layer);
  return layer;
}

function applyTransform(layer) {
  const x = motionEnabled() && mouseActive ? layer.x : 0;
  const y = motionEnabled() && mouseActive ? layer.y : 0;
  layer.shift.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${SCALE})`;
}

function scan() {
  document.querySelectorAll("[data-parallax-bg]").forEach((root) => {
    const layer = ensureLayer(root);
    if (layer) observer.observe(root);
  });
  for (const [root] of layers) {
    if (!root.isConnected) layers.delete(root);
  }
}

function tick() {
  raf = 0;
  if (!motionEnabled() || !mouseActive) {
    layers.forEach((layer) => {
      layer.x = 0;
      layer.y = 0;
      applyTransform(layer);
    });
    return;
  }

  const targetX = -pointerX * MAX_X * 2;
  const targetY = -pointerY * MAX_Y * 2;
  let moving = false;

  layers.forEach((layer) => {
    if (!layer.visible) return;
    layer.x += (targetX - layer.x) * LERP;
    layer.y += (targetY - layer.y) * LERP;
    if (Math.abs(targetX - layer.x) > 0.05 || Math.abs(targetY - layer.y) > 0.05) moving = true;
    else {
      layer.x = targetX;
      layer.y = targetY;
    }
    applyTransform(layer);
  });

  if (moving) raf = requestAnimationFrame(tick);
}

function requestTick() {
  if (!raf) raf = requestAnimationFrame(tick);
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const layer = layers.get(entry.target);
      if (!layer) continue;
      layer.visible = entry.isIntersecting;
      const keepAlive = layer.root.classList.contains("journey-photo--hero") || layer.root.classList.contains("journey-photo--page");
      layer.shift.style.willChange = (keepAlive || entry.isIntersecting) && motionEnabled() ? "transform" : "auto";
    }
    requestTick();
  },
  { rootMargin: "120px 0px", threshold: 0.01 },
);

function isMousePointer(event) {
  const type = event.pointerType;
  if (type === "touch") return false;
  if (type === "mouse" || type === "pen") return true;
  return !coarsePointer.matches;
}

function onPointerMove(event) {
  if (!motionEnabled() || !isMousePointer(event)) return;
  mouseActive = true;
  pointerX = event.clientX / window.innerWidth - 0.5;
  pointerY = event.clientY / window.innerHeight - 0.5;
  requestTick();
}

function resetPointer() {
  mouseActive = false;
  pointerX = 0;
  pointerY = 0;
  requestTick();
}

function syncMotionMode() {
  document.documentElement.classList.toggle("journey-parallax-static", !motionEnabled());
  layers.forEach((layer) => {
    const keepAlive = layer.root.classList.contains("journey-photo--hero") || layer.root.classList.contains("journey-photo--page");
    layer.shift.style.willChange = (keepAlive || layer.visible) && motionEnabled() ? "transform" : "auto";
    if (!motionEnabled()) {
      layer.x = 0;
      layer.y = 0;
      mouseActive = false;
    }
    applyTransform(layer);
  });
}

function start() {
  if (watching) {
    scan();
    return;
  }
  watching = true;
  scan();
  syncMotionMode();
  document.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", resetPointer);
  window.addEventListener("blur", resetPointer);
  reduceMotion.addEventListener("change", syncMotionMode);
  coarsePointer.addEventListener("change", syncMotionMode);
  const mutations = new MutationObserver(() => scan());
  mutations.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
else start();

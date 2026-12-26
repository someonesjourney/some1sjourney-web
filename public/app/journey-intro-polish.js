(function () {
  "use strict";

  var REDUCED =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lang() {
    try {
      return localStorage.getItem("language") || "en";
    } catch (e) {
      return "en";
    }
  }

  function applyDir() {
    var ar = lang() === "ar";
    document.documentElement.setAttribute("dir", ar ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", ar ? "ar" : "en");
  }

  function vibrate() {
    if (navigator.vibrate) navigator.vibrate(10);
  }

  function progressFill(frame) {
    var track = frame.querySelector("#journey-intro-progress-track");
    if (!track) return null;
    var nodes = track.querySelectorAll("div");
    for (var i = 0; i < nodes.length; i++) {
      var w = nodes[i].style && nodes[i].style.width;
      if (w && w.indexOf("%") !== -1) return nodes[i];
    }
    return null;
  }

  function syncRing(frame, play) {
    if (!play) return;
    var fill = progressFill(frame);
    var pct = 0;
    if (fill && fill.style.width) {
      pct = parseFloat(fill.style.width) || 0;
    }
    play.style.setProperty("--ring-progress", String(Math.max(0, Math.min(100, pct))));
    var label = (play.textContent || "").replace(/\s/g, "").toLowerCase();
    var isPaused = label.indexOf("play") !== -1;
    play.classList.toggle("is-paused", isPaused);
  }

  function activeDotIndex(dots) {
    if (!dots) return -1;
    var buttons = dots.querySelectorAll('[role="button"]');
    for (var i = 0; i < buttons.length; i++) {
      var sw = buttons[i].style.width || "";
      if (sw.indexOf("28") !== -1) return i;
    }
    return -1;
  }

  function pulseSlideMotion(frame, prevStep, nextStep) {
    if (REDUCED || prevStep === nextStep) return;
    var card = frame.querySelector("#journey-intro-card");
    var copy = frame.querySelector("#journey-intro-copy");
    [card, copy].forEach(function (el) {
      if (!el) return;
      el.classList.remove("journey-intro-animate-in");
      void el.offsetWidth;
      el.classList.add("journey-intro-animate-in");
    });
  }

  function wireFrame(frame) {
    if (frame.__journeyIntroPolish) return;
    frame.__journeyIntroPolish = true;
    applyDir();

    var play = frame.querySelector("#journey-intro-play");
    var dots = frame.querySelector("#journey-intro-dots");
    var lastStep = activeDotIndex(dots);

    frame.addEventListener(
      "click",
      function (ev) {
        var t = ev.target && ev.target.closest('[role="button"]');
        if (t && frame.contains(t)) vibrate();
      },
      true
    );

    function tick() {
      syncRing(frame, play);
      var step = activeDotIndex(dots);
      if (dots) {
        var dotBtns = dots.querySelectorAll('[role="button"]');
        for (var di = 0; di < dotBtns.length; di++) {
          dotBtns[di].classList.toggle("journey-intro-dot-active", di === step);
        }
      }
      if (step !== lastStep) {
        pulseSlideMotion(frame, lastStep, step);
        lastStep = step;
      }
    }

    tick();
    var iv = setInterval(tick, 80);
    var mo = new MutationObserver(tick);
    mo.observe(frame, {
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class", "aria-label"],
    });

    frame.__journeyIntroCleanup = function () {
      clearInterval(iv);
      mo.disconnect();
    };
  }

  function locateFrame() {
    var frame = document.querySelector('[data-testid="journey-intro-frame"]');
    if (frame) return frame;
    var anchor =
      document.getElementById("journey-intro-nav") ||
      document.getElementById("journey-intro-dots") ||
      document.getElementById("journey-intro-cta");
    if (!anchor) return null;
    var node = anchor;
    for (var i = 0; i < 12 && node.parentElement; i++) {
      node = node.parentElement;
      if (node.getAttribute && node.getAttribute("data-testid")) return node;
    }
    return anchor.closest ? anchor.closest("#root > div") : null;
  }

  function scan() {
    applyDir();
    var frame = locateFrame();
    if (frame) wireFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scan);
  } else {
    scan();
  }

  var rootObs = new MutationObserver(scan);
  rootObs.observe(document.documentElement, { childList: true, subtree: true });
})();
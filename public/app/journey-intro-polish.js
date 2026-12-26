(function () {
  "use strict";

  var REDUCED =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  var rootObs = null;
  var wiredFrame = null;
  var routePoll = null;
  var teardownTimer = null;

  function hasLoggedInShell() {
    return !!document.querySelector('[data-testid="app-player-header"]');
  }

  /** In-tab Journey replay keeps header chrome; full polish breaks layout there. */
  function shouldApplyPolishChrome() {
    if (hasLoggedInShell() && !isIntroRoute()) return false;
    return true;
  }

  function lang() {
    try {
      return localStorage.getItem("language") || "en";
    } catch (e) {
      return "en";
    }
  }

  function isIntroRoute() {
    var path = location.pathname || "";
    return path.indexOf("/intro") !== -1;
  }

  function introPendingForGuest() {
    try {
      return localStorage.getItem("intro_done") !== "true";
    } catch (e) {
      return true;
    }
  }

  function shouldWatchForIntro() {
    if (document.getElementById("journey-intro-dots")) return true;
    if (isIntroRoute()) return true;
    return introPendingForGuest();
  }

  function applyIntroDir(frame) {
    if (!frame) return;
    var ar = lang() === "ar";
    frame.setAttribute("dir", ar ? "rtl" : "ltr");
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
    var best = -1;
    var bestW = 0;
    for (var i = 0; i < buttons.length; i++) {
      var w = buttons[i].offsetWidth || 0;
      var sw = buttons[i].style.width || "";
      if (sw.indexOf("28") !== -1) return i;
      if (w > bestW) {
        bestW = w;
        best = i;
      }
    }
    return bestW > 12 ? best : -1;
  }

  function dispatchIntroKey(key, code) {
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: key,
        code: code || key,
        bubbles: true,
        cancelable: true,
      })
    );
  }

  function focusBodyForIntroKeys() {
    try {
      document.body.setAttribute("tabindex", "-1");
      document.body.focus({ preventScroll: true });
    } catch (e) {
      /* ignore */
    }
  }

  function removeMobileNav() {
    var stale = document.getElementById("journey-intro-nav-mobile");
    if (stale) stale.remove();
  }

  function ensureMobileNav(dots) {
    var mq = typeof matchMedia !== "undefined" && matchMedia("(min-width: 820px)");
    if (mq && mq.matches) {
      removeMobileNav();
      return null;
    }
    if (!dots) return null;
    var existing = document.getElementById("journey-intro-nav-mobile");
    if (existing) return existing;

    var ar = lang() === "ar";
    var wrap = document.createElement("div");
    wrap.id = "journey-intro-nav-mobile";
    wrap.setAttribute("role", "toolbar");
    wrap.setAttribute("dir", ar ? "rtl" : "ltr");
    wrap.setAttribute("aria-label", ar ? "تحكم الشرائح" : "Slide controls");

    function mkBtn(cls, label, glyph, onClick) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "journey-intro-nav-btn " + cls;
      b.setAttribute("aria-label", label);
      b.innerHTML =
        '<span class="journey-intro-nav-glyph" aria-hidden="true">' + glyph + "</span>";
      b.addEventListener("click", function (ev) {
        ev.preventDefault();
        vibrate();
        onClick();
      });
      return b;
    }

    var prevGlyph = ar ? "\u2192" : "\u2190";
    var nextGlyph = ar ? "\u2190" : "\u2192";

    var prev = mkBtn(
      "journey-intro-nav-prev",
      ar ? "\u0627\u0644\u0633\u0627\u0628\u0642" : "Previous slide",
      prevGlyph,
      function () {
        dispatchIntroKey("ArrowLeft", "ArrowLeft");
      }
    );
    var play = mkBtn(
      "journey-intro-nav-play",
      ar ? "\u0625\u064a\u0642\u0627\u0641 \u0623\u0648 \u0645\u062a\u0627\u0628\u0639\u0629" : "Pause or play",
      "\u275a\u275a",
      function () {
        focusBodyForIntroKeys();
        dispatchIntroKey(" ", "Space");
      }
    );
    play.id = "journey-intro-play";

    var next = mkBtn(
      "journey-intro-nav-next",
      ar ? "\u0627\u0644\u062a\u0627\u0644\u064a" : "Next slide",
      nextGlyph,
      function () {
        dispatchIntroKey("ArrowRight", "ArrowRight");
      }
    );

    wrap.appendChild(prev);
    wrap.appendChild(play);
    wrap.appendChild(next);
    document.body.appendChild(wrap);

    if (mq && mq.addEventListener) {
      mq.addEventListener("change", function () {
        if (document.getElementById("journey-intro-dots")) {
          ensureMobileNav(dots);
        } else {
          removeMobileNav();
        }
      });
    }
    return wrap;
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

  function stopRoutePoll() {
    if (routePoll) {
      window.clearInterval(routePoll);
      routePoll = null;
    }
  }

  function teardownIntroPolish() {
    if (teardownTimer) {
      window.clearTimeout(teardownTimer);
      teardownTimer = null;
    }
    removeMobileNav();
    document.body.classList.remove("journey-intro-active");
    if (wiredFrame && wiredFrame.__journeyIntroCleanup) {
      wiredFrame.__journeyIntroCleanup();
      wiredFrame.__journeyIntroPolish = false;
    }
    wiredFrame = null;
    stopRootWatcher();
    if (!shouldWatchForIntro()) {
      stopRoutePoll();
    }
  }

  function stopRootWatcher() {
    if (rootObs) {
      rootObs.disconnect();
      rootObs = null;
    }
  }

  function onRootMutation() {
    if (document.getElementById("journey-intro-dots")) {
      if (teardownTimer) {
        window.clearTimeout(teardownTimer);
        teardownTimer = null;
      }
      scan();
      if (!rootObs && shouldWatchForIntro()) startRootWatcher();
      return;
    }
    if (!wiredFrame && !document.getElementById("journey-intro-nav-mobile")) return;
    if (teardownTimer) return;
    teardownTimer = window.setTimeout(function () {
      teardownTimer = null;
      if (document.getElementById("journey-intro-dots")) {
        scan();
        return;
      }
      if (wiredFrame || document.getElementById("journey-intro-nav-mobile")) {
        teardownIntroPolish();
      }
    }, 280);
  }

  function startRootWatcher() {
    if (rootObs || !shouldWatchForIntro()) return;
    var root = document.getElementById("root");
    if (!root) return;
    rootObs = new MutationObserver(onRootMutation);
    rootObs.observe(root, { childList: true, subtree: true });
  }

  function wireFrame(frame) {
    if (frame.__journeyIntroPolish) return;
    if (!frame.querySelector("#journey-intro-dots")) return;
    if (!shouldApplyPolishChrome()) return;

    frame.__journeyIntroPolish = true;
    wiredFrame = frame;
    document.body.classList.add("journey-intro-active");
    applyIntroDir(frame);

    var dots = frame.querySelector("#journey-intro-dots");
    ensureMobileNav(dots);
    var lastStep = activeDotIndex(dots);

    frame.addEventListener(
      "click",
      function (ev) {
        var t = ev.target && ev.target.closest('[role="button"]');
        if (t && frame.contains(t)) vibrate();
      },
      true
    );

    function resolvePlay() {
      return (
        frame.querySelector("#journey-intro-play") ||
        document.getElementById("journey-intro-play")
      );
    }

    function tick() {
      if (!document.getElementById("journey-intro-dots")) {
        teardownIntroPolish();
        return;
      }
      var play = resolvePlay();
      syncRing(frame, play);
      var step = activeDotIndex(dots);
      if (dots) {
        var dotBtns = dots.querySelectorAll('[role="button"]');
        for (var di = 0; di < dotBtns.length; di++) {
          dotBtns[di].classList.toggle("journey-intro-dot-active", di === step);
        }
        var mobileNav = document.getElementById("journey-intro-nav-mobile");
        if (mobileNav) {
          mobileNav.classList.toggle(
            "journey-intro-nav-last",
            step >= 0 && dotBtns.length > 0 && step === dotBtns.length - 1
          );
        }
      }
      if (step !== lastStep) {
        pulseSlideMotion(frame, lastStep, step);
        lastStep = step;
      }
    }

    var tickRaf = 0;
    var iv = 0;
    function scheduleTick() {
      if (tickRaf) return;
      tickRaf = window.requestAnimationFrame(function () {
        tickRaf = 0;
        tick();
      });
    }

    scheduleTick();
    iv = window.setInterval(scheduleTick, 280);
    var mo = new MutationObserver(scheduleTick);
    mo.observe(frame, {
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class", "aria-label"],
    });

    frame.__journeyIntroCleanup = function () {
      window.clearInterval(iv);
      if (tickRaf) window.cancelAnimationFrame(tickRaf);
      mo.disconnect();
    };
  }

  function locateFrame() {
    var frame = document.querySelector('[data-testid="journey-intro-frame"]');
    if (frame) return frame;
    var anchor = document.getElementById("journey-intro-dots");
    if (!anchor) return null;
    var node = anchor;
    for (var i = 0; i < 12 && node.parentElement; i++) {
      node = node.parentElement;
      if (node.getAttribute && node.getAttribute("data-testid")) return node;
    }
    return anchor.closest ? anchor.closest("#root > div") : null;
  }

  function scan() {
    if (!document.getElementById("journey-intro-dots")) return;
    var frame = locateFrame();
    if (frame) wireFrame(frame);
  }

  function boot() {
    scan();
    if (shouldWatchForIntro()) {
      startRootWatcher();
      window.setTimeout(function () {
        if (!document.getElementById("journey-intro-dots") && !isIntroRoute()) {
          stopRootWatcher();
        }
      }, 8000);
    }

    var lastPath = location.pathname;
    routePoll = window.setInterval(function () {
      if (location.pathname === lastPath) return;
      lastPath = location.pathname;
      if (shouldWatchForIntro()) {
        startRootWatcher();
        scan();
      } else {
        teardownIntroPolish();
        stopRoutePoll();
      }
    }, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
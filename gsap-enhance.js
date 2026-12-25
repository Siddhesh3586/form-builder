/* UNIQUE ANIMATION: Clipboard Form Studio — sheets and fields stamp down
   onto the board: a touch oversize and slightly crooked, then settle flat
   with a small back.out snap, like a rubber stamp hitting the form.
   Safe: no-op without GSAP / reduced-motion, never hides content in CSS,
   transform/opacity only, idempotent. */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__uniqueAnimDone) return;
  window.__uniqueAnimDone = true;

  var gsap = window.gsap;
  if (!gsap) return; // CDN failed: page stays exactly as it was.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  /* Stamp personality: scale 1.04 -> 1, rotation -0.4deg -> 0, quick settle. */
  var CFG = { scale: 1.04, rotation: -0.4, dur: 0.42, stagger: 0.07, ease: "back.out(1.6)" };

  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.closest("[hidden]");
  }
  function stampIn(els, delay) {
    gsap.fromTo(els,
      { scale: CFG.scale, rotation: CFG.rotation, autoAlpha: 0, transformOrigin: "50% 40%" },
      {
        scale: 1, rotation: 0, autoAlpha: 1, duration: CFG.dur,
        stagger: CFG.stagger, ease: CFG.ease, delay: delay || 0,
        overwrite: true, clearProps: "transform,opacity,visibility"
      });
  }

  function run() {
    /* Desk label stamps in first. */
    var header = document.querySelector(".top");
    if (header && visible(header)) stampIn([header], 0);

    /* Printed form header: eyebrow, title, sub, then the stat boxes. */
    var hero = document.querySelector(".hero");
    if (hero && visible(hero)) {
      var bits = [].slice.call(
        hero.querySelectorAll(".eyebrow, h1, .sub, .stat")
      ).filter(visible);
      if (bits.length) stampIn(bits, 0.08);
    }

    /* Folder tabs stamp down onto the board edge. */
    var tabs = [].slice.call(document.querySelectorAll(".tabs .tab")).filter(visible);
    if (tabs.length) stampIn(tabs, 0.28);

    /* Sheets, field slips and palette tick-boxes stamp in on scroll. */
    var sheets = [].slice.call(
      document.querySelectorAll(".card, .field-card, .pal, .resp, .progress-wrap, .shared-banner, .foot")
    ).filter(visible);
    if (hasST && sheets.length) {
      gsap.set(sheets, { scale: CFG.scale, rotation: CFG.rotation, autoAlpha: 0, transformOrigin: "50% 40%" });
      window.ScrollTrigger.batch(sheets, {
        start: "top 94%",
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            scale: 1, rotation: 0, autoAlpha: 1, duration: CFG.dur,
            stagger: CFG.stagger, ease: CFG.ease, overwrite: true,
            clearProps: "transform,opacity,visibility"
          });
        }
      });
      /* Safety net: nothing may stay invisible. */
      setTimeout(function () {
        sheets.forEach(function (el) {
          if (gsap.getProperty(el, "opacity") === 0) {
            gsap.set(el, { clearProps: "transform,opacity,visibility" });
          }
        });
      }, 3500);
    } else if (sheets.length) {
      stampIn(sheets, 0.35);
    }

    /* Switching folder tabs re-stamps the incoming sheet.
       (Runs after the site's own tab handler, so the panel is unhidden.) */
    document.querySelectorAll(".tabs .tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var panel = document.getElementById("panel-" + tab.getAttribute("data-tab"));
        if (!panel) return;
        var cards = [].slice.call(
          panel.querySelectorAll(".card, .progress-wrap")
        ).filter(visible);
        if (cards.length) stampIn(cards, 0);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();

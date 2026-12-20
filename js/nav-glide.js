/* ============================================================
   Hubcreate — sliding nav underline (2026-12).
   One orange bar per header nav (.topnav on the Tobias pages,
   #face2 nav.main on the homepage's board face). The bar rests
   under the current page's link, glides to the link being
   hovered (~300ms ease), and glides back when the mouse leaves
   the nav. Positions are recomputed on load, resize, font load,
   language switch (labels change width) and face switch, via
   MutationObservers plus a resize listener. Touch has no hover:
   taps navigate as before and the bar simply stays on the
   active link. Styles live in css/tobias.css (.topnav) and
   css/face2.css (#face2 nav.main) under .nav-glide.
   ============================================================ */
(function () {
  var NAV_SEL = ".topnav, #face2 nav.main";

  function setup(nav) {
    var links = nav.querySelectorAll("a");
    if (!links.length || nav.querySelector(".nav-glide")) return null;
    var active = nav.querySelector('a[aria-current="page"]') || links[0];
    /* Vertical placement: the bar's top = link bottom + gap.
       .topnav links carry the old underline inside their box, so
       the default gap (-2) overlaps the bottom 2px exactly where
       the static underline sat; Face 2's bare links pass
       data-glide-gap="8" to float the bar just under the text. */
    var gap = parseFloat(nav.getAttribute("data-glide-gap") || "-2");

    var bar = document.createElement("span");
    bar.className = "nav-glide";
    bar.setAttribute("aria-hidden", "true");
    nav.appendChild(bar);

    var placed = false;

    function visible() {
      return !!(nav.offsetWidth || nav.getClientRects().length);
    }

    function moveTo(link, animate) {
      if (!link || !visible()) return;
      if (animate) {
        bar.classList.remove("no-anim");
      } else {
        bar.classList.add("no-anim");
      }
      bar.style.left = link.offsetLeft + "px";
      bar.style.width = link.offsetWidth + "px";
      bar.style.top = link.offsetTop + link.offsetHeight + gap + "px";
      if (!placed) {
        placed = true;
        bar.classList.add("on");
      }
      if (!animate) {
        /* Force the no-transition placement to apply before the
           class comes off, so later moves animate again. */
        void bar.offsetWidth;
        bar.classList.remove("no-anim");
      }
    }

    function toActive(animate) {
      moveTo(active, animate);
    }

    for (var i = 0; i < links.length; i++) {
      (function (link) {
        link.addEventListener("mouseenter", function () {
          moveTo(link, true);
        });
      })(links[i]);
    }
    nav.addEventListener("mouseleave", function () {
      toActive(true);
    });
    /* Keyboard parity: the bar follows focus, returns on blur. */
    nav.addEventListener("focusin", function (e) {
      var a = e.target;
      while (a && a !== nav && a.tagName !== "A") a = a.parentNode;
      if (a && a !== nav) moveTo(a, true);
    });
    nav.addEventListener("focusout", function () {
      toActive(true);
    });

    window.addEventListener("resize", function () {
      toActive(false);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        toActive(false);
      });
    }
    /* A language switch rewrites the link labels (widths change):
       watch the nav's text and re-anchor the bar without animating. */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        toActive(false);
      });
      mo.observe(nav, { childList: true, characterData: true, subtree: true });
    }

    toActive(false);
    return {
      refresh: function () {
        toActive(false);
      }
    };
  }

  function init() {
    var navs = document.querySelectorAll(NAV_SEL);
    var instances = [];
    for (var i = 0; i < navs.length; i++) {
      var inst = setup(navs[i]);
      if (inst) instances.push(inst);
    }
    function refreshAll() {
      for (var j = 0; j < instances.length; j++) instances[j].refresh();
    }
    /* Face switch (homepage) and theme/lang changes on <html>:
       the newly shown nav needs its bar re-anchored. */
    if (window.MutationObserver) {
      var ho = new MutationObserver(refreshAll);
      ho.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-face", "data-theme", "lang"]
      });
    }
    window.addEventListener("load", refreshAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* Topbar offset: the fixed .topbar wraps to a different height on every
   screen width (and language), which used to push it over the first line
   of each page on phones. Measure it live and publish the height as
   --topbar-h; the page tops (tobias.css, tobias-pages.css) add their
   breathing room on top of it at <=860px. */
(function () {
  var bar = document.querySelector(".topbar");
  if (!bar) return;
  function apply() {
    document.documentElement.style.setProperty("--topbar-h", bar.offsetHeight + "px");
  }
  apply();
  if (window.ResizeObserver) new ResizeObserver(apply).observe(bar);
  window.addEventListener("resize", apply);
  window.addEventListener("load", apply);
})();

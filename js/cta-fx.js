/* Hubcreate "Tobias" · Headline letter-rise effect (all three pages).
   Every giant headline gets the same treatment: when it scrolls into
   view (once), its letters rise one by one (translateY + fade, short
   stagger), then the original markup is restored so the settled layout
   is pixel-identical. The contact headline's "↗" additionally keeps a
   gentle infinite nudge loop after rising.
   Targets (auto-detected per page):
   - the homepage contact headline (.cta-huge a) — with arrow loop
   - the Projects page title (h1.page-title)
   - every giant section heading (.sec-title) on all pages
   - the About page form title (.about2-form-title)
   Language safety: headlines are rewritten by the i18n layer on load
   and on every FR/EN pill click (textContent or innerHTML). Splitting
   happens after load; a toggle before the animation re-splits the new
   text (still armed), a toggle during it lets finish() repair, and a
   toggle after it lands on the restored plain markup (the arrow is
   simply re-wrapped). The visible headline is therefore always the
   plain, correct, current-language one.
   prefers-reduced-motion: no animation anywhere, static headlines. */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var STAGGER = 24;    /* ms between letters */
  var DURATION = 550;  /* ms, matches the CSS transition */

  function plainLabel(el) {
    var parts = [];
    el.childNodes.forEach(function (n) {
      parts.push(n.nodeName === "BR" ? " " : n.textContent);
    });
    return parts.join("").replace(/\s+/g, " ").trim();
  }

  /* Recursively split an element's content into word spans > letter
     spans, preserving <br> line breaks and nested elements (their
     classes, e.g. an accent span, are kept; their text is split too).
     Spaces stay plain text nodes so natural wrapping is unchanged. */
  function buildLetters(root) {
    var letters = [];
    var idx = 0;
    function processChildren(source, frag) {
      Array.prototype.slice.call(source.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          node.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span");
            w.className = "fx-word";
            w.setAttribute("aria-hidden", "true");
            part.split("").forEach(function (ch) {
              var s = document.createElement("span");
              s.className = ch === "↗" ? "fx-l fx-arrow" : "fx-l";
              s.textContent = ch;
              s.style.transitionDelay = (idx * STAGGER) + "ms";
              idx++;
              w.appendChild(s);
              letters.push(s);
            });
            frag.appendChild(w);
          });
        } else if (node.nodeName === "BR") {
          frag.appendChild(node.cloneNode(false));
        } else if (node.nodeType === 1) {
          var clone = node.cloneNode(false);
          processChildren(node, clone);
          frag.appendChild(clone);
        }
      });
    }
    var frag = document.createDocumentFragment();
    processChildren(root, frag);
    return { frag: frag, letters: letters, count: idx };
  }

  /* Wrap the arrow of the element's current (plain) content so the
     nudge loop can run on it. Returns the span, or null when absent. */
  function wrapArrow(el, nudge) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      var i = n.textContent.indexOf("↗");
      if (i < 0) continue;
      var ar = document.createElement("span");
      ar.className = "fx-arrow" + (nudge ? " fx-nudge" : "");
      ar.textContent = "↗";
      var arrowNode = n.splitText(i);
      arrowNode.splitText(1);
      n.parentNode.replaceChild(ar, arrowNode);
      return ar;
    }
    return null;
  }

  function createRise(target, opts) {
    var state = "armed"; /* armed -> playing -> done */
    var split = null;
    target.classList.add("fx-rise");

    function doSplit() {
      var originalHTML = target.innerHTML;
      var built = buildLetters(target);
      if (!built.letters.length) return null;
      target.setAttribute("aria-label", plainLabel(target));
      target.innerHTML = "";
      target.appendChild(built.frag);
      return { originalHTML: originalHTML, letters: built.letters, count: built.count };
    }

    /* After the rise: if our spans are still in place, restore the exact
       original markup; if a language toggle already replaced the
       content, it is already plain and correct. Either way, an arrow
       target gets its loop (re)wrapped on the current content. */
    function finish() {
      if (split && split.letters[0] && split.letters[0].isConnected) {
        target.innerHTML = split.originalHTML;
      }
      split = null;
      state = "done";
      if (opts.arrow) wrapArrow(target, true);
      target.setAttribute("aria-label", plainLabel(target));
    }

    function play() {
      if (state !== "armed") return;
      if (!split || !target.querySelector(".fx-l")) {
        split = doSplit(); /* content was rewritten since arming: split fresh */
        if (!split) { state = "done"; return; }
      }
      state = "playing";
      /* Two frames so the pre-state paints before the transition runs. */
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          target.classList.add("fx-play");
          setTimeout(finish, split.count * STAGGER + DURATION + 200);
        });
      });
    }

    function repair() {
      if (state === "playing") return; /* finish() will repair */
      if (state === "done") {
        if (opts.arrow && !target.querySelector(".fx-arrow")) wrapArrow(target, true);
        target.setAttribute("aria-label", plainLabel(target));
      } else if (!target.querySelector(".fx-l")) {
        split = doSplit(); /* re-split the new language, still armed */
      }
    }

    split = doSplit();
    if (!split) return null;

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { io.disconnect(); play(); }
        });
      }, { threshold: 0.35 });
      io.observe(target);
    } else {
      play();
    }
    return { repair: repair };
  }

  function init() {
    var instances = [];
    function add(target, opts) {
      if (!target) return;
      var inst = createRise(target, opts);
      if (inst) instances.push(inst);
    }

    add(document.querySelector(".cta-huge a") || document.querySelector(".cta-huge"), { arrow: true });
    add(document.querySelector("h1.page-title"), { arrow: false });
    document.querySelectorAll(".sec-title").forEach(function (el) { add(el, { arrow: false }); });
    document.querySelectorAll(".about2-form-title").forEach(function (el) { add(el, { arrow: false }); });
    if (!instances.length) return;

    /* A FR/EN toggle rewrites the headlines (the i18n layer applies on
       a 0 ms timeout after the click). Repair on a later tick, once the
       new text is in place. */
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTimeout(function () {
          instances.forEach(function (inst) { inst.repair(); });
        }, 60);
      });
    });
  }

  /* The i18n layer re-applies rich strings on window load; split only
     after that, so a split is never wiped by the load-time pass. This
     script is deferred, so the load listener registered here runs after
     the ones registered by the language files. */
  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener("load", init);
  }
})();

/* Hubcreate "Tobias" homepage · Contact headline effect.
   When the contact section scrolls into view (once), the giant headline's
   letters rise one by one (translateY + fade, short stagger), then the
   original markup is restored and only the "↗" stays wrapped so it can
   nudge gently up-right in an infinite ease-in-out loop.
   - Language safety: the headline is rewritten by js/tobias-lang.js
     ([data-i18n-html]) on load and on every FR/EN pill click. Splitting
     happens after load; if a toggle rewrites the headline before, during
     or after the animation, the effect repairs itself: pre-play it
     re-splits the new text (still armed), post-play it simply re-wraps
     the arrow in the new text. The visible headline is therefore always
     the plain, correct, current-language one.
   - prefers-reduced-motion: no letter animation, no arrow loop. */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var STAGGER = 24;    /* ms between letters */
  var DURATION = 550;  /* ms, matches the CSS transition */

  function init() {
    var h2 = document.querySelector(".cta-huge");
    if (!h2) return;
    var link = h2.querySelector("a") || h2;

    var state = "armed"; /* armed -> playing -> done */
    var split = null;

    function plainLabel() {
      var parts = [];
      link.childNodes.forEach(function (n) {
        parts.push(n.nodeName === "BR" ? " " : n.textContent);
      });
      return parts.join("").replace(/\s+/g, " ").trim();
    }

    /* Split the link's current content into word spans > letter spans.
       The arrow becomes a letter span too (class fx-arrow) so it rises
       last and can be kept for its loop. Returns null if there is
       nothing to split. */
    function doSplit() {
      var originalHTML = link.innerHTML;
      var nodes = Array.prototype.slice.call(link.childNodes);
      var frag = document.createDocumentFragment();
      var letters = [];
      var idx = 0;
      nodes.forEach(function (node) {
        if (node.nodeType !== 3) { frag.appendChild(node.cloneNode(true)); return; }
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
      });
      if (!letters.length) return null;
      link.setAttribute("aria-label", plainLabel());
      link.innerHTML = "";
      link.appendChild(frag);
      return { originalHTML: originalHTML, letters: letters, count: idx };
    }

    /* Wrap the arrow of the link's current (plain) content so the nudge
       loop can run on it. Returns the span, or null when absent. */
    function wrapArrow(nudge) {
      var walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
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

    /* After the rise: if our spans are still in place, restore the exact
       original markup (pixel-identical settled text) and re-wrap only the
       arrow; if a language toggle already replaced the content, just wrap
       the arrow in the new text. Either way the arrow gets its loop. */
    function finish() {
      if (split && split.letters[0] && split.letters[0].isConnected) {
        link.innerHTML = split.originalHTML;
      }
      split = null;
      state = "done";
      wrapArrow(true);
      link.setAttribute("aria-label", plainLabel());
    }

    function play() {
      if (state !== "armed") return;
      if (!split || !link.querySelector(".fx-l")) {
        split = doSplit(); /* content was rewritten since arming: split fresh */
        if (!split) { state = "done"; return; }
      }
      state = "playing";
      /* Two frames so the pre-state paints before the transition runs. */
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          h2.classList.add("fx-play");
          setTimeout(finish, split.count * STAGGER + DURATION + 200);
        });
      });
    }

    /* A FR/EN toggle rewrites the headline via tobias-lang.js
       (its applyHtml runs on a 0 ms timeout after the click). Repair on
       a slightly later tick, once the new text is in place. */
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTimeout(function () {
          if (state === "playing") return; /* finish() will repair */
          if (state === "done") {
            if (!link.querySelector(".fx-arrow")) wrapArrow(true);
            link.setAttribute("aria-label", plainLabel());
          } else {
            /* armed: if the rewrite dropped our spans, re-split the new
               language so the rise still plays when scrolled into view */
            if (!link.querySelector(".fx-l")) split = doSplit();
          }
        }, 60);
      });
    });

    split = doSplit();
    if (!split) return;

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { io.disconnect(); play(); }
        });
      }, { threshold: 0.35 });
      io.observe(h2);
    } else {
      play();
    }
  }

  /* tobias-lang.js re-applies the rich strings on window load; split only
     after that, so the split is never wiped by the load-time pass. This
     script is deferred, so the load listener registered here runs after
     the one in tobias-lang.js. */
  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener("load", init);
  }
})();

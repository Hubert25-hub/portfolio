/* Hubcreate "Tobias" · Titre décodage (hero titles).
   Adapted from the pre-restyle hero decode (js/effects.js, section 05):
   the hero title churns through random letters/digits, then locks
   into the real text, left to right, once, after the opening screen.
   Targets, whichever the page has: the homepage manifesto lines
   (tb.m1/m2/m3) or the About page H1 spans (about.titleA/titleB).
   - Runs after js/lang.js has applied the current language, and reads
     whatever text is on screen at start (EN or FR).
   - If the visitor toggles FR/EN mid-animation, lang.js rewrites the
     lines with textContent: the spans are detached, the animation
     detects it and stops, leaving the plain final text.
   - prefers-reduced-motion: no animation, the final text stays. */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function init() {
    var targets = [
      document.querySelector('[data-i18n="tb.m1"]'),
      document.querySelector('[data-i18n="tb.m2"]'),
      document.querySelector('[data-i18n="tb.m3"]'),
      document.querySelector('[data-i18n="about.titleA"]'),
      document.querySelector('[data-i18n="about.titleB"]')
    ].filter(function (el) { return el && el.textContent.trim(); });
    if (!targets.length) return;

    var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&";

    function buildLine(el) {
      var original = el.textContent;
      var letters = original.split("");
      var spans = letters.map(function (ch) {
        var s = document.createElement("span");
        s.textContent = ch;
        el.appendChild(s);
        return s;
      });
      // Remove the original text node (first child) now that spans exist.
      if (el.firstChild && el.firstChild.nodeType === 3) el.removeChild(el.firstChild);
      return { el: el, original: original, letters: letters, spans: spans, locked: 0, timers: [] };
    }

    function stopLine(line) {
      line.timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
      line.timers = [];
    }

    function startLine(line, delay) {
      var startTimer = setTimeout(function () {
        var iv = setInterval(function () {
          if (!line.spans[0].isConnected) { stopLine(line); return; }
          line.spans.forEach(function (s, idx) {
            var ch = line.letters[idx];
            if (idx < line.locked || ch === " ") { s.textContent = ch; }
            else { s.textContent = GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)); }
          });
        }, 50);
        var lock = setInterval(function () {
          line.locked++;
          if (line.locked >= line.letters.length) {
            stopLine(line);
            line.spans.forEach(function (s, idx) { s.textContent = line.letters[idx]; });
            setTimeout(function () {
              // Restore a single clean text node, exactly like the original,
              // unless a language toggle already replaced the content.
              if (line.spans[0].parentNode === line.el) {
                var restored = document.createTextNode(line.original);
                line.el.insertBefore(restored, line.spans[0]);
                line.spans.forEach(function (s) { s.remove(); });
              }
            }, 350);
          }
        }, 115);
        line.timers.push(iv, lock);
      }, delay);
      line.timers.push(startTimer);
    }

    var started = false;
    function startDecode() {
      if (started) return; started = true;
      targets.map(buildLine).forEach(function (line, i) {
        startLine(line, i * 140);
      });
    }

    /* After the opening screen if it is shown, otherwise quickly. */
    if (document.documentElement.classList.contains("intro-on")) {
      var waitIntro = setInterval(function () {
        if (!document.getElementById("hcIntro")) { clearInterval(waitIntro); setTimeout(startDecode, 150); }
      }, 200);
      setTimeout(function () { clearInterval(waitIntro); startDecode(); }, 4500);
    } else {
      setTimeout(startDecode, 350);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

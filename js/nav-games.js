/* ============================================================
   Hubcreate — "Spaces Games" nav entry (2026-12).
   The header navs of the three main pages carry a "Spaces Games"
   link right after About (href "index.html#spaces-games").
   - On the homepage: the click is intercepted and smooth-scrolls
     to the CURRENT face's games hub (#games1 on Face 1, #games2
     on Face 2) — no reload.
   - Arriving on the homepage from Projects/About with the
     #spaces-games hash: once Face 1's opening screen is gone (it
     locks scrolling while it plays), land on the active face's
     hub section. The face comes from localStorage
     "hubcreate_face", already applied pre-paint by index.html.
   Offsets mirror js/games-hub.js (fixed Face 1 top bar = 92,
   Face 2's in-flow header = 12).
   ============================================================ */
(function () {
  function face() {
    return document.documentElement.getAttribute("data-face") === "face2" ? "face2" : "face1";
  }

  function onHome() {
    return !!document.getElementById("games1");
  }

  function scrollToHub() {
    var el = document.getElementById(face() === "face2" ? "games2" : "games1");
    if (!el) return;
    var offset = face() === "face2" ? 12 : 92;
    var y = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }

  function init() {
    var links = document.querySelectorAll("a.nav-games");
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function (e) {
        if (!onHome()) return; /* Projects/About: follow the link home. */
        e.preventDefault();
        scrollToHub();
      });
    }

    if (onHome() && window.location.hash === "#spaces-games") {
      var tries = 0;
      (function wait() {
        var locked = document.documentElement.classList.contains("intro-on");
        if (!locked || tries > 60) {
          setTimeout(scrollToHub, 60);
          return;
        }
        tries++;
        setTimeout(wait, 100);
      })();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ============================================================
   Hubcreate — homepage face switch (2026-12).
   Both headers carry the same segmented "Face 1 / Face 2" pill;
   tapping it swaps the site's FACE (it no longer flips light/dark
   on the homepage). Face 1 is the Tobias black
   homepage (with its black opening screen); Face 2 is the cream
   "board" design with the playable game (css/face2.css).
   - The face choice lives in localStorage ("hubcreate_face"),
     separate from "preferred_theme", so Projects and About keep
     their own light/dark toggle and behaviour, untouched.
   - The pre-paint inline script in index.html sets
     html[data-face="face2"] before first render when Face 2 was
     chosen; Face 1 is the default (no attribute).
   - Face 1's light/dark still follows "preferred_theme" exactly
     as before (set from Projects/About or a past visit): this
     file only keeps Face 1's three logos matched to it, the same
   job js/tobias-theme.js does on the other pages. Hubert's two
   real lockups only — never a CSS filter invert.
   ============================================================ */
(function () {
  var LIGHT_LOGO = "image/hubcreate_horizontal_yellow.svg";
  var DARK_LOGO = "image/hubcreate_whitehorizontale.svg";

  function isLight() {
    return document.documentElement.getAttribute("data-theme") === "light";
  }

  function applyLogos() {
    var src = isLight() ? LIGHT_LOGO : DARK_LOGO;
    var imgs = document.querySelectorAll("#face1 .brand-logo, #face1 .footer-logo, #face1 .brand-card-logo");
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute("src") !== src) imgs[i].setAttribute("src", src);
    }
  }

  function face() {
    return document.documentElement.getAttribute("data-face") === "face2" ? "face2" : "face1";
  }

  function syncButtons() {
    var f2 = face() === "face2";
    var sws = document.querySelectorAll(".face-switch");
    for (var i = 0; i < sws.length; i++) {
      sws[i].setAttribute("aria-label", f2 ? "Switch to Face 1" : "Switch to Face 2");
    }
  }

  function setFace(f) {
    if (f === "face2") {
      document.documentElement.setAttribute("data-face", "face2");
    } else {
      document.documentElement.removeAttribute("data-face");
    }
    try { localStorage.setItem("hubcreate_face", f); } catch (e) { /* ignore */ }
    syncButtons();
    window.scrollTo(0, 0);
  }

  function init() {
    applyLogos();
    syncButtons();
    /* ".theme-toggle" is not in the current homepage markup; it is
       bound too so a browser still serving the pre-pill cached
       homepage gets a working face switch, not a dead button. */
    var toggles = document.querySelectorAll(".face-switch, .theme-toggle");
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener("click", function () {
        setFace(face() === "face2" ? "face1" : "face2");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

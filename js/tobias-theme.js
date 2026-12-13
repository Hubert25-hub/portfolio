/* ============================================================
   Hubcreate — light / dark theme toggle (header button).
   Dark is the default (no attribute). Light is the visitor's
   choice: html[data-theme="light"], applied pre-paint by the
   inline head script (stored choice, else system preference),
   flipped here and kept in localStorage ("preferred_theme").
   The three logo <img>s swap between Hubert's two real lockups —
   never a CSS filter invert, which would corrupt the orange.
   (Named tobias-theme.js on purpose: the legacy js/theme.js
   still serves the pre-Tobias case-study pages.)
   ============================================================ */
(function () {
  var LIGHT_LOGO = "image/hubcreate_horizontal_yellow.svg";
  var DARK_LOGO = "image/hubcreate_whitehorizontale.svg";

  function isLight() {
    return document.documentElement.getAttribute("data-theme") === "light";
  }

  function applyLogos() {
    var src = isLight() ? LIGHT_LOGO : DARK_LOGO;
    var imgs = document.querySelectorAll(".brand-logo, .footer-logo, .brand-card-logo");
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute("src") !== src) imgs[i].setAttribute("src", src);
    }
    var btn = document.querySelector(".theme-toggle");
    if (btn) btn.setAttribute("aria-pressed", isLight() ? "true" : "false");
  }

  function setTheme(light) {
    if (light) {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try { localStorage.setItem("preferred_theme", light ? "light" : "dark"); } catch (e) { /* ignore */ }
    applyLogos();
  }

  function init() {
    applyLogos();
    var btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () { setTheme(!isLight()); });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

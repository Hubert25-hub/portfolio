/* ============================================================
   Hubcreate — Games hub ("La salle de jeux") navigation.
   Each face carries the same four-card section before Contact.
   A card's Play button takes the visitor straight to the game:
   - same face  -> smooth scroll to the game;
   - other face -> switch the face through the header pill
     (js/face-toggle.js, localStorage "hubcreate_face"), then
     scroll to the game once the target face is shown.
   ============================================================ */
(function () {
  function currentFace() {
    return document.documentElement.getAttribute("data-face") === "face2" ? "face2" : "face1";
  }

  function scrollToEl(el, face) {
    if (!el) return;
    /* Face 1 has a fixed top bar; Face 2's header flows with the page. */
    var offset = face === "face2" ? 12 : 92;
    var y = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }

  function go(face, selector) {
    if (currentFace() === face) {
      scrollToEl(document.querySelector(selector), face);
      return;
    }
    /* Switch faces exactly like the header pill does. */
    var pill = document.querySelector(
      (currentFace() === "face2" ? "#face2" : "#face1") + " .face-switch"
    ) || document.querySelector(".face-switch");
    if (pill) pill.click();
    /* The pill's own handler jumps to the top; wait until the target
       is laid out in the freshly shown face, then scroll to it. */
    var tries = 0;
    (function wait() {
      tries++;
      var el = document.querySelector(selector);
      var laidOut = el && el.getClientRects().length > 0;
      if (laidOut || tries > 60) {
        setTimeout(function () {
          scrollToEl(document.querySelector(selector), face);
        }, 80);
      } else {
        setTimeout(wait, 50);
      }
    })();
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    var btn = t && t.closest ? t.closest(".gh-play") : null;
    if (!btn) return;
    go(btn.getAttribute("data-gh-face"), btn.getAttribute("data-gh-target"));
  });
})();

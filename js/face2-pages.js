/* ============================================================
   Hubcreate — Face 2 · subpages (2026-12).
   Behaviour for the board face on Portfolio.html and
   Aboutme.html, scoped to #face2 so Face 1's own scripts
   (which use page-wide selectors and Face 1 ids) never see
   these elements:
   - the discreet triple-tap door on the Face 2 logos
     (same door as Face 1: suivi-projets.html);
   - Projects: category filters + fullscreen viewer;
   - Projects: prices accordion;
   - both pages: the contact form (WhatsApp / email, prefilled,
     nothing stored), mirroring Face 1's behaviour.
   The language lives in js/lang.js (data-i18n applies to both
   faces). The face switch is bound here rather than in
   js/face-toggle.js: that file (since the 2026-12-15 header
   fix) also binds ".theme-toggle" for stale cached homepages,
   which on these pages would collide with js/tobias-theme.js,
   the theme toggle's owner. Only ".face-switch" is bound here.
   ============================================================ */
(function () {
  var root = document.getElementById("face2");
  if (!root) return;

  /* ---------- face switch (Face 1 / Face 2 pills) ---------- */
  function face() {
    return document.documentElement.getAttribute("data-face") === "face2" ? "face2" : "face1";
  }
  function syncSwitches() {
    var f2 = face() === "face2";
    document.querySelectorAll(".face-switch").forEach(function (sw) {
      sw.setAttribute("aria-label", f2 ? "Switch to Face 1" : "Switch to Face 2");
    });
  }
  function setFace(f) {
    if (f === "face2") {
      document.documentElement.setAttribute("data-face", "face2");
    } else {
      document.documentElement.removeAttribute("data-face");
    }
    try { localStorage.setItem("hubcreate_face", f); } catch (e) { /* ignore */ }
    syncSwitches();
    window.scrollTo(0, 0);
  }
  syncSwitches();
  document.querySelectorAll(".face-switch").forEach(function (sw) {
    sw.addEventListener("click", function () {
      setFace(face() === "face2" ? "face1" : "face2");
    });
  });

  /* ---------- discreet door: triple tap on a Face 2 logo ---------- */
  root.querySelectorAll(".logo-link").forEach(function (link) {
    var taps = 0, lastTap = 0, timer = null;
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var now = Date.now();
      taps = (now - lastTap < 700) ? taps + 1 : 1;
      lastTap = now;
      if (taps >= 3) {
        taps = 0;
        window.location.href = "suivi-projets.html";
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (taps > 0) { taps = 0; window.location.href = link.getAttribute("href"); }
      }, 700);
    });
  });

  function dict(key) {
    try {
      var lang = (document.documentElement.lang || "en").slice(0, 2);
      if (typeof i18nData !== "undefined" && i18nData[lang] && i18nData[lang][key]) return i18nData[lang][key];
    } catch (e) { /* ignore */ }
    return "";
  }

  /* ---------- Projects: filters + fullscreen viewer ---------- */
  var grid = root.querySelector("#f2ProjGrid");
  var viewer = root.querySelector("#f2ProjViewer");
  if (grid && viewer) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".f2tab"));
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".f2-proj-card"));

    function applyFilter(cat) {
      tabs.forEach(function (t) { t.classList.toggle("is-active", t.getAttribute("data-filter") === cat); });
      var k = 0;
      cards.forEach(function (c) {
        var show = (cat === "all" || c.getAttribute("data-cat") === cat);
        if (show) {
          c.style.display = "";
          c.classList.remove("in");
          void c.offsetWidth;
          var d = k++;
          c.style.animationDelay = (d * 45) + "ms";
          c.classList.add("in");
        } else {
          c.classList.remove("in");
          c.style.display = "none";
        }
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { applyFilter(t.getAttribute("data-filter")); });
    });
    var q = new URLSearchParams(location.search).get("vue");
    applyFilter(q && ["sites", "logos", "flyers"].indexOf(q) >= 0 ? q : "all");

    var vIndex = 0;
    function showViewer(i) {
      vIndex = (i + cards.length) % cards.length;
      var card = cards[vIndex];
      var img = root.querySelector("#f2PvImg");
      img.src = card.getAttribute("data-full");
      img.alt = card.getAttribute("data-title") || "";
      root.querySelector("#f2PvTitle").textContent = card.getAttribute("data-title") || "";
      var typeKey = card.getAttribute("data-type-key");
      root.querySelector("#f2PvType").textContent = typeKey ? dict(typeKey) : (card.getAttribute("data-type") || "");
      var descKey = card.getAttribute("data-desc-key");
      var descEl = root.querySelector("#f2PvDesc");
      var desc = descKey ? dict(descKey) : "";
      descEl.textContent = desc;
      descEl.style.display = desc ? "" : "none";
      root.querySelector("#f2PvCount").textContent = card.getAttribute("data-pos") + " / " + cards.length;
      var link = root.querySelector("#f2PvLink");
      var href = card.getAttribute("data-link");
      if (href) {
        link.href = href;
        var lk = card.getAttribute("data-link-key");
        link.textContent = lk ? dict(lk) : href;
        link.style.display = "";
      } else {
        link.style.display = "none";
      }
      viewer.classList.add("open");
      document.documentElement.classList.add("f2-pv-lock");
    }
    function closeViewer() {
      viewer.classList.remove("open");
      document.documentElement.classList.remove("f2-pv-lock");
    }
    cards.forEach(function (card, i) {
      card.addEventListener("click", function () { showViewer(i); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showViewer(i); }
      });
    });
    root.querySelector("#f2PvClose").addEventListener("click", closeViewer);
    root.querySelector("#f2PvPrev").addEventListener("click", function () { showViewer(vIndex - 1); });
    root.querySelector("#f2PvNext").addEventListener("click", function () { showViewer(vIndex + 1); });
    viewer.addEventListener("click", function (e) { if (e.target === viewer) closeViewer(); });
    document.addEventListener("keydown", function (e) {
      if (!viewer.classList.contains("open")) return;
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowLeft") showViewer(vIndex - 1);
      if (e.key === "ArrowRight") showViewer(vIndex + 1);
    });
  }

  /* ---------- Projects: prices accordion ---------- */
  var rows = root.querySelectorAll(".f2-price-row");
  rows.forEach(function (row) {
    var head = row.querySelector(".f2-price-head");
    if (!head) return;
    head.addEventListener("click", function () {
      var wasOpen = row.classList.contains("open");
      rows.forEach(function (r) {
        r.classList.remove("open");
        r.querySelector(".f2-price-head").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        row.classList.add("open");
        head.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Projects form: WhatsApp / email ---------- */
  var svcForm = root.querySelector("#f2SvcForm");
  if (svcForm) {
    function svcLines() {
      var name = svcForm.querySelector('[name="name"]').value.trim();
      var needSel = svcForm.querySelector('[name="need"]');
      var need = needSel.options[needSel.selectedIndex].text;
      var budSel = svcForm.querySelector('[name="budget"]');
      var budget = budSel.options[budSel.selectedIndex].text;
      var msg = svcForm.querySelector('[name="message"]').value.trim();
      return { name: name, lines: ["Name: " + name, "Service or package: " + need, "Budget: " + budget, "Message: " + msg] };
    }
    svcForm.addEventListener("submit", function (e) {
      e.preventDefault();
      window.open("https://wa.me/17789521823?text=" + encodeURIComponent(svcLines().lines.join("\n")), "_blank");
    });
    var svcEmailBtn = root.querySelector("#f2SvcEmailBtn");
    if (svcEmailBtn) {
      svcEmailBtn.addEventListener("click", function () {
        if (!svcForm.reportValidity()) return;
        var data = svcLines();
        var subject = "Project inquiry from " + data.name;
        window.location.href = "mailto:hubertdjobokou3@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(data.lines.join("\n"));
      });
    }
  }

  /* ---------- About form: WhatsApp / email ---------- */
  var aboutForm = root.querySelector("#f2AboutForm");
  if (aboutForm) {
    function aboutLines() {
      var lang = (document.documentElement.lang || "en").slice(0, 2);
      var labels = lang === "fr"
        ? { name: "Nom", email: "E-mail", budget: "Budget", message: "Message" }
        : { name: "Name", email: "Email", budget: "Budget", message: "Message" };
      var budSel = aboutForm.querySelector('[name="budget"]');
      var lines = [
        labels.name + ": " + aboutForm.querySelector('[name="name"]').value.trim(),
        labels.email + ": " + aboutForm.querySelector('[name="email"]').value.trim()
      ];
      if (budSel.value) lines.push(labels.budget + ": " + budSel.options[budSel.selectedIndex].text);
      lines.push(labels.message + ": " + aboutForm.querySelector('[name="message"]').value.trim());
      return lines;
    }
    aboutForm.addEventListener("submit", function (e) {
      e.preventDefault();
      window.open("https://wa.me/17789521823?text=" + encodeURIComponent(aboutLines().join("\n")), "_blank");
    });
    var aboutEmailBtn = root.querySelector("#f2AboutEmailBtn");
    if (aboutEmailBtn) {
      aboutEmailBtn.addEventListener("click", function () {
        if (!aboutForm.reportValidity()) return;
        var name = aboutForm.querySelector('[name="name"]').value.trim();
        var subject = "Project inquiry from " + name;
        window.location.href = "mailto:hubertdjobokou3@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(aboutLines().join("\n"));
      });
    }
  }
})();

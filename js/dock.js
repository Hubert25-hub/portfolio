/* Hubcreate mobile navigation dock (added 2026-12-20)
   Active page highlight, bilingual labels, plus quick menu. */
(function () {
  'use strict';

  var dock = document.getElementById('navDock');
  if (!dock) return;

  /* --- active page --- */
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var key = page.indexOf('portfolio') === 0 ? 'projects'
          : page.indexOf('aboutme') === 0 ? 'about'
          : 'home';
  var items = dock.querySelectorAll('.nd-item[data-page]');
  for (var i = 0; i < items.length; i++) {
    if (items[i].getAttribute('data-page') === key) {
      items[i].classList.add('active');
      items[i].setAttribute('aria-current', 'page');
    }
  }

  /* --- language: follow the site's own choice --- */
  function currentLang() {
    var l = null;
    try { l = localStorage.getItem('preferred_lang'); } catch (e) { /* ignore */ }
    if (!l) l = (document.documentElement.lang || 'en').slice(0, 2);
    return l.toLowerCase() === 'fr' ? 'fr' : 'en';
  }
  function applyLang() {
    var l = currentLang();
    var nodes = dock.querySelectorAll('[data-' + l + ']');
    for (var j = 0; j < nodes.length; j++) {
      nodes[j].textContent = nodes[j].getAttribute('data-' + l);
    }
  }
  applyLang();
  if (window.MutationObserver) {
    new MutationObserver(applyLang).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang']
    });
  }

  /* --- plus quick menu --- */
  var plus = document.getElementById('ndPlus');
  var menu = document.getElementById('ndMenu');
  if (!plus || !menu) return;

  function closeMenu() {
    menu.classList.remove('open');
    plus.setAttribute('aria-expanded', 'false');
  }
  plus.addEventListener('click', function (ev) {
    ev.stopPropagation();
    var open = menu.classList.toggle('open');
    plus.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  menu.addEventListener('click', function (ev) { ev.stopPropagation(); });
  document.addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') closeMenu();
  });
})();

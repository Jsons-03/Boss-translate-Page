/* Boss Translator · site menu & language navigation helpers (no external requests) */
(function () {
  'use strict';

  // Static bilingual pages: switching language navigates to the matching URL.
  function isEnPath(p) { return /\/en(\/|$)/.test(p); }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ui-lang]') : null;
    if (!b) return;
    var lang = b.getAttribute('data-ui-lang');
    var p = location.pathname;
    var en = isEnPath(p);
    if (lang === 'en' && !en) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var base = p.replace(/[^/]*$/, '');
      var file = p.slice(base.length);
      var target = base + 'en/' + (file === '' || file === 'index.html' ? '' : file);
      location.href = target + location.search + location.hash;
    } else if (lang === 'zh' && en) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var prefix = p.replace(/en\/[^/]*$/, '');
      var file2 = p.slice(prefix.length + 3);
      var target2 = prefix + (file2 === '' || file2 === 'index.html' ? '' : file2);
      location.href = target2 + location.search + location.hash;
    }
  }, true);

  var menu = document.querySelector('.mnav');
  if (!menu) return;
  var panel = menu.querySelector('.mnav-panel');
  if (panel) {
    panel.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a')) menu.removeAttribute('open');
    });
  }
  document.addEventListener('click', function (e) {
    if (menu.hasAttribute('open') && !menu.contains(e.target)) menu.removeAttribute('open');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.hasAttribute('open')) {
      menu.removeAttribute('open');
      var s = menu.querySelector('summary');
      if (s) s.focus();
    }
  });
})();
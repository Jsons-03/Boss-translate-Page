/* Boss Translator · site menu helpers (no external requests) */
(function () {
  'use strict';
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
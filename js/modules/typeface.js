/* =========================================================
   typeface.js · alterna tipografia convencional / monoespaçada
   Botão: [data-type-toggle] (aria-pressed = mono ligada)
   ========================================================= */
(function (P) {
  var KEY = 'gmr-type';

  P.register('typeface', function () {
    var root = document.documentElement;
    var buttons = document.querySelectorAll('[data-type-toggle]');

    function apply(type, persist) {
      root.setAttribute('data-type', type);
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(type === 'mono')); });
      if (persist) P.store.set(KEY, type);
      P.emit('typechange', type);
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        apply(root.getAttribute('data-type') === 'mono' ? 'sans' : 'mono', true);
      });
    });

    apply(root.getAttribute('data-type') || 'sans', false);
  });
})(window.Portfolio);

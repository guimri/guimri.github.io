/* =========================================================
   theme.js · alterna entre tema claro e escuro
   Botões: [data-theme-set="light|dark"]
   Salva a escolha; sem escolha salva, segue o sistema.
   Emite "portfolio:themechange".
   ========================================================= */
(function (P) {
  var KEY = 'gmr-theme';

  P.register('theme', function () {
    var root = document.documentElement;
    var buttons = document.querySelectorAll('[data-theme-set]');
    var system = window.matchMedia('(prefers-color-scheme: dark)');

    function apply(theme, persist) {
      root.setAttribute('data-theme', theme);
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === theme));
      });
      if (persist) P.store.set(KEY, theme);
      P.emit('themechange', theme);
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-theme-set'), true); });
    });

    system.addEventListener('change', function (e) {
      if (!P.store.get(KEY)) apply(e.matches ? 'dark' : 'light', false);
    });

    apply(root.getAttribute('data-theme') || 'light', false);
  });

  /* barra do topo ganha fundo depois que a página rola */
  P.register('topbar', function () {
    var bar = document.querySelector('.topbar');
    if (!bar) return;
    var update = function () { bar.classList.toggle('is-scrolled', scrollY > 40); };
    window.addEventListener('scroll', update, { passive: true });
    update();
  });
})(window.Portfolio);

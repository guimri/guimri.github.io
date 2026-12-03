/* =========================================================
   reveal.js · entrada dos elementos na rolagem
   [data-reveal]          → recebe .is-visible ao entrar na tela
   [data-reveal-stagger]  → idem, e numera os filhos (--i)
   Com redução de movimento, o CSS já mostra tudo de imediato.
   ========================================================= */
(function (P) {
  P.register('reveal', function () {
    var targets = document.querySelectorAll('[data-reveal], [data-reveal-stagger]');

    document.querySelectorAll('[data-reveal-stagger]').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty('--i', i);
      });
    });

    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    targets.forEach(function (el) { io.observe(el); });
  });
})(window.Portfolio);

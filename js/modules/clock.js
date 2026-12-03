/* =========================================================
   clock.js · hora local de Brasília em [data-clock]
   ========================================================= */
(function (P) {
  P.register('clock', function () {
    var els = document.querySelectorAll('[data-clock]');
    if (!els.length) return;
    var fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

    function tick() {
      var now = new Date();
      els.forEach(function (el) {
        el.textContent = fmt.format(now);
        el.setAttribute('datetime', now.toISOString());
      });
    }
    tick();
    setInterval(tick, 15000);
  });
})(window.Portfolio);

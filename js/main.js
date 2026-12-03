/* =========================================================
   main.js · inicializa os módulos registrados
   Um módulo com erro não derruba os outros.
   ========================================================= */
(function (P) {
  P.modules.forEach(function (m) {
    try { m.init(); }
    catch (err) { console.error('[portfolio] falha no módulo "' + m.name + '"', err); }
  });
})(window.Portfolio);

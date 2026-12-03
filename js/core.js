/* =========================================================
   core.js · namespace e utilitários compartilhados
   Cada módulo se registra com Portfolio.register(nome, init).
   main.js chama init() de todos na ordem de registro.
   Scripts clássicos (sem import/export) para funcionar
   também abrindo o arquivo direto do disco (file://).
   ========================================================= */
(function () {
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  var Portfolio = {
    modules: [],

    register: function (name, init) {
      this.modules.push({ name: name, init: init });
    },

    /* preferências do usuário */
    reducedMotion: function () { return reduceQuery.matches; },
    canHover: function () { return hoverQuery.matches; },
    onReducedMotionChange: function (fn) { reduceQuery.addEventListener('change', fn); },

    /* localStorage protegido (modo privado pode bloquear) */
    store: {
      get: function (key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
      set: function (key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
    },

    /* eventos internos entre módulos */
    emit: function (name, detail) {
      document.dispatchEvent(new CustomEvent('portfolio:' + name, { detail: detail }));
    },
    on: function (name, fn) {
      document.addEventListener('portfolio:' + name, function (e) { fn(e.detail); });
    },

    /* utilitários */
    lerp: function (a, b, t) { return a + (b - a) * t; },
    clamp: function (v, min, max) { return Math.min(max, Math.max(min, v)); },
    debounce: function (fn, ms) {
      var id;
      return function () { clearTimeout(id); id = setTimeout(fn, ms); };
    },
    cssVar: function (name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }
  };

  window.Portfolio = Portfolio;
})();

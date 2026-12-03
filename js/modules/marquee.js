/* =========================================================
   marquee.js · prepara as faixas de texto em movimento
   [data-marquee]         container
   [data-speed]           pixels por segundo (padrão 50)
   [data-direction=right] inverte o sentido
   Duplica o .marquee__group até cobrir a largura e calcula a
   duração para manter a velocidade constante. A animação em si
   é CSS (e fica parada com redução de movimento).
   ========================================================= */
(function (P) {
  function setup(el) {
    var track = el.querySelector('.marquee__track');
    var original = track.querySelector('.marquee__group');
    if (!track || !original) return;

    /* remove clones anteriores (resize) */
    track.querySelectorAll('[data-clone]').forEach(function (c) { c.remove(); });

    var groupWidth = original.getBoundingClientRect().width;
    if (!groupWidth) return;
    var copies = Math.max(1, Math.ceil(el.clientWidth / groupWidth));

    /* metade A (original + cópias) e metade B idêntica → loop sem emenda */
    var half = [original];
    for (var i = 0; i < copies - 1; i++) half.push(clone(original, track));
    half.forEach(function (g) { clone(g, track); });

    var shift = groupWidth * copies;
    var speed = parseFloat(el.getAttribute('data-speed')) || 50;
    el.style.setProperty('--marquee-shift', shift + 'px');
    el.style.setProperty('--marquee-duration', (shift / speed) + 's');
    el.classList.add('is-running');
  }

  function clone(group, track) {
    var c = group.cloneNode(true);
    c.setAttribute('data-clone', '');
    c.setAttribute('aria-hidden', 'true');
    track.appendChild(c);
    return c;
  }

  P.register('marquee', function () {
    var items = document.querySelectorAll('[data-marquee]');
    if (!items.length) return;
    var run = function () { items.forEach(setup); };

    /* espera as fontes para medir a largura certa */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
    window.addEventListener('resize', P.debounce(run, 200));
    P.on('typechange', function () { requestAnimationFrame(run); });
  });
})(window.Portfolio);

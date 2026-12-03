/* =========================================================
   cursor.js · cursor personalizado
   - Só liga com mouse/trackpad (hover + pointer fino).
   - Ponto segue o mouse na hora; o anel segue com atraso
     (sem atraso quando há redução de movimento).
   - a, button, [data-cursor] → anel cresce
   - [data-cursor="texto"]    → anel vira disco com o texto
   ========================================================= */
(function (P) {
  var INTERACTIVE = 'a, button, [data-cursor], summary, label';

  P.register('cursor', function () {
    if (!P.canHover()) return;

    var dot = document.createElement('div');
    var ring = document.createElement('div');
    var label = document.createElement('span');
    dot.className = 'cursor is-hidden';
    ring.className = 'cursor-ring is-hidden';
    label.className = 'cursor-ring__label';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');
    ring.appendChild(label);
    document.body.append(dot, ring);
    document.documentElement.classList.add('has-cursor');

    var mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    var pos = { x: mouse.x, y: mouse.y };
    var running = false;

    function loop() {
      var k = P.reducedMotion() ? 1 : 0.2;
      pos.x = P.lerp(pos.x, mouse.x, k);
      pos.y = P.lerp(pos.y, mouse.y, k);
      ring.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';
      if (Math.abs(pos.x - mouse.x) > 0.1 || Math.abs(pos.y - mouse.y) > 0.1) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mouse.x = e.clientX; mouse.y = e.clientY;
      dot.style.transform = 'translate3d(' + mouse.x + 'px,' + mouse.y + 'px,0)';
      dot.classList.remove('is-hidden'); ring.classList.remove('is-hidden');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });

    document.addEventListener('pointerover', function (e) {
      var el = e.target.closest(INTERACTIVE);
      setState(el);
    });
    document.addEventListener('pointerout', function (e) {
      var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(INTERACTIVE) : null;
      setState(to);
    });

    /* o rótulo pode mudar enquanto o mouse está em cima (ex.: abrir → fechar) */
    var current = null;
    function setState(el) {
      current = el;
      var text = el ? el.getAttribute('data-cursor') : '';
      ring.classList.toggle('is-link', !!el && !text);
      ring.classList.toggle('has-label', !!text);
      label.textContent = text || '';
    }
    P.on('cursorrefresh', function () { setState(current); });

    document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
    document.documentElement.addEventListener('pointerleave', function () {
      dot.classList.add('is-hidden'); ring.classList.add('is-hidden');
    });
  });
})(window.Portfolio);

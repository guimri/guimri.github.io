/* =========================================================
   gallery.js · lista interativa de projetos
   - Clique/Enter no cabeçalho abre e fecha os detalhes
     (aria-expanded + inert no conteúdo fechado).
   - Com mouse: prévia flutuante segue o cursor, inclinando
     conforme a velocidade (sem inclinação com redução de movimento).
   - Prévia vem de <template id="preview-{id}"> ou de
     data-preview-src="caminho/da/imagem" no li.project.
   ========================================================= */
(function (P) {
  function previewNode(item) {
    var src = item.getAttribute('data-preview-src');
    if (src) {
      var img = document.createElement('img');
      img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      return img;
    }
    var tpl = document.getElementById('preview-' + item.getAttribute('data-preview'));
    return tpl ? tpl.content.cloneNode(true) : null;
  }

  P.register('gallery', function () {
    document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
      var items = gallery.querySelectorAll('.project');

      /* ---------- abrir / fechar ---------- */
      items.forEach(function (item) {
        var head = item.querySelector('.project__head');
        var body = item.querySelector('.project__body');
        var media = item.querySelector('[data-media]');
        body.inert = true;

        head.addEventListener('click', function () {
          var open = !item.classList.contains('is-open');
          item.classList.toggle('is-open', open);
          head.setAttribute('aria-expanded', String(open));
          head.setAttribute('data-cursor', open ? 'fechar' : 'abrir');
          body.inert = !open;
          if (open && media && !media.hasChildNodes()) {
            var node = previewNode(item);
            if (node) media.appendChild(node);
          }
          P.emit('cursorrefresh');
          hidePreview();
        });
      });

      /* ---------- prévia flutuante ---------- */
      var preview = gallery.parentElement.querySelector('[data-gallery-preview]');
      if (!preview || !P.canHover()) return;
      var slot = preview.querySelector('[data-preview-slot]');
      var caption = preview.querySelector('[data-preview-caption]');
      var cache = {};
      var mouse = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, rot = 0;
      var active = false, running = false;

      function show(item) {
        var id = item.getAttribute('data-preview');
        if (!cache[id]) {
          var wrap = document.createElement('div');
          wrap.style.cssText = 'width:100%;height:100%';
          var node = previewNode(item);
          if (node) wrap.appendChild(node);
          cache[id] = wrap;
        }
        slot.replaceChildren(cache[id]);
        caption.textContent = item.querySelector('.project__kind').textContent;
        if (!active) { pos.x = mouse.x; pos.y = mouse.y; }
        active = true;
        preview.classList.add('is-visible');
        if (!running) { running = true; requestAnimationFrame(loop); }
      }
      function hidePreview() {
        if (!preview) return;
        active = false;
        preview.classList.remove('is-visible');
      }

      function loop() {
        var reduce = P.reducedMotion();
        var k = reduce ? 1 : 0.14;
        var dx = mouse.x - pos.x;
        pos.x += dx * k;
        pos.y += (mouse.y - pos.y) * k;
        rot = reduce ? 0 : P.lerp(rot, P.clamp(dx * 0.06, -9, 9), 0.12);
        /* fica à direita do cursor; perto da borda, passa para a esquerda */
        var w = preview.offsetWidth;
        var x = pos.x + 28 + w > innerWidth - 12 ? pos.x - 28 - w : pos.x + 28;
        preview.style.transform =
          'translate3d(' + x + 'px,' + pos.y + 'px,0) translate(0,-50%) rotate(' + rot.toFixed(2) + 'deg)';
        if (active || Math.abs(dx) > 0.5) requestAnimationFrame(loop); else running = false;
      }

      items.forEach(function (item) {
        var head = item.querySelector('.project__head');
        head.addEventListener('pointerenter', function (e) {
          if (e.pointerType !== 'mouse') return;
          mouse.x = e.clientX; mouse.y = e.clientY;
          if (!item.classList.contains('is-open')) show(item);
        });
        head.addEventListener('pointerleave', hidePreview);
      });
      gallery.addEventListener('pointermove', function (e) {
        mouse.x = e.clientX; mouse.y = e.clientY;
      }, { passive: true });
      window.addEventListener('scroll', hidePreview, { passive: true });
    });
  });
})(window.Portfolio);

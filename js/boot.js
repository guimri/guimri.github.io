/* Aplica tema e tipografia salvos antes da pintura (evita piscar).
   Carregado no <head> sem defer; fica em arquivo próprio por causa da CSP. */
(function () {
  var d = document.documentElement, t = null, f = null;
  d.classList.add('js');
  try { t = localStorage.getItem('gmr-theme'); f = localStorage.getItem('gmr-type'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  d.setAttribute('data-theme', t);
  d.setAttribute('data-type', f === 'mono' ? 'mono' : 'sans');
})();

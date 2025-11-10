// Carga parciales de header y footer y los inyecta en el DOM.
// Después de insertar el header, inicializa el efecto de lluvia binaria si está disponible.
(function () {
  function basePath() {
    // Si estamos en /posts/... subimos un nivel
    return location.pathname.includes('/posts/') ? '..' : '.';
  }

  function include(selector, url, done) {
    const el = document.querySelector(selector);
    if (!el) return done && done();
    fetch(url)
      .then(r => r.text())
      .then(html => {
        el.innerHTML = html;
        done && done();
      })
      .catch(() => {
        // Fallback para entorno file:// 
        const isHeader = /\/partials\/header\.html$/.test(url);
        const isFooter = /\/partials\/footer\.html$/.test(url);
        if (isHeader) {
          el.innerHTML = [
            '<header class="site-header header-rain">',
            '  <div class="container header-inner">',
            '    <h1 class="site-title"><a href="#" data-home-link>Informático de Pueblo</a></h1>',
            '    <p class="site-subtitle">Proyectos sencillos de JavaScript</p>',
            '  </div>',
            '  <canvas id="header-rain" aria-hidden="true"></canvas>',
            '</header>'
          ].join('');
        } else if (isFooter) {
          el.innerHTML = [
            '<footer class="site-footer">',
            '  <div class="container">',
            '    <small>© <span id="year"></span> Trabajo Realizado por Pablo Javier Jaimez Cobos para UNIR </small>',
            '  </div>',
            '</footer>'
          ].join('');
        }
        if (done) done();
        try {
          console.warn('[partials] No se pudo cargar', url, '— usando contenido de fallback. Para evitarlo, sirve el sitio con http.');
        } catch {}
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const base = basePath();
    include('#site-header', base + '/partials/header.html', function () {
      if (typeof window.initHeaderRain === 'function') {
        const canvas = document.getElementById('header-rain');
        window.initHeaderRain(canvas);
      }
      // Arreglar enlace del logo a la portada según la ruta actual
      const homeLink = document.querySelector('[data-home-link]');
      if (homeLink) {
        homeLink.setAttribute('href', base + '/index.html');
      }
      document.dispatchEvent(new CustomEvent('partials:header'));
    });
    include('#site-footer', base + '/partials/footer.html', function () {
      document.dispatchEvent(new CustomEvent('partials:footer'));
    });
  });
})();

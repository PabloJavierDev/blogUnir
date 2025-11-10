// Carga la lista de posts desde posts/posts.json y renderiza tarjetas en el índice
(function () {
  function basePath() {
    return location.pathname.includes('/posts/') ? '..' : '.';
  }

  function fmtDate(iso) {
    try {
      const d = new Date(iso + 'T00:00:00');
      return d.toLocaleDateString('es-ES');
    } catch { return iso; }
  }

  function renderPosts(list, container) {
    // Ordenar por fecha descendente si existe
    list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const base = basePath();
    const frag = document.createDocumentFragment();
    list.forEach(p => {
      const art = document.createElement('article');
      const hasImg = !!p.image;
      art.className = hasImg ? 'post-card post-with-thumb' : 'post-card';
      const url = base + '/posts/' + p.slug;
      // Resolver URL de imagen (relativa al sitio)
      let imgUrl = '';
      if (p.image) {
        imgUrl = /^https?:/i.test(p.image) ? p.image : (base + '/' + p.image);
      }
      const imgHTML = hasImg ? `<a class="thumb-link" href="${url}" aria-label="Abrir ${p.title}"><img class="thumb" src="${imgUrl}" alt="${p.imageAlt || ''}" loading="lazy" width="400" height="200"></a>` : '';
      const bodyHTML = [
        `<h2><a href="${url}">${p.title}</a></h2>`,
        `<p class="meta">Publicado el ${fmtDate(p.date)}</p>`,
        p.description ? `<p>${p.description}</p>` : '',
        `<p><a class="read-more" href="${url}">Leer más →</a></p>`
      ].join('');
      art.innerHTML = hasImg ? (imgHTML + `<div class="card-body">${bodyHTML}</div>`) : bodyHTML;
      frag.appendChild(art);
    });
    container.innerHTML = '';
    container.appendChild(frag);
  }

  document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('post-list');
    if (!container) return;
    const base = basePath();
    fetch(base + '/posts/posts.json')
      .then(r => r.json())
      .then(list => renderPosts(list, container))
      .catch(err => {
        console.warn('[blog] No se pudo cargar posts.json. Mostrando mensaje de fallback.', err);
        container.innerHTML = '<p class="meta">No se pudo cargar la lista de posts. Asegúrate de servir el sitio con http.</p>';
      });
  });
})();

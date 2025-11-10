// Script mínimo: actualiza el año en el footer incluso cuando se inyecta vía parciales
(function () {
  function setYear() {
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setYear);
  } else {
    setYear();
  }
  // Cuando se cargue el footer por parciales
  document.addEventListener('partials:footer', setYear);
})();

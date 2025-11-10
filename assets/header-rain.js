/*
  Efecto "lluvia binaria" (Matrix rain) para el header.
  Inspirado en el patrón popularizado por "The Coding Train – Matrix Rain in JavaScript"
  Fuente (inspiración): https://www.youtube.com/watch?v=S1TQCi9axzg
*/
(function () {
  function initHeaderRain(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, cols = 0, yPos = [], fontSize = 16, animId;

    const chars = '01';
    const color = '#20ff6a';

    function resize() {
      const header = canvas.parentElement;
      if (!header) return;
      width = header.clientWidth;
      height = header.clientHeight;
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fontSize = Math.max(14, Math.min(20, Math.floor(width / 60)));
      cols = Math.ceil(width / fontSize);
      yPos = Array(cols).fill(0);
      ctx.font = fontSize + 'px ui-monospace, Menlo, Consolas, monospace';
    }

    function draw() {
      // Semitransparente para crear estela
      ctx.fillStyle = 'rgba(10, 17, 16, 0.25)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (let i = 0; i < cols; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = yPos[i] * fontSize;
        ctx.fillText(text, x, y);
        // Reinicio aleatorio para variar las columnas
        if (y > height && Math.random() > 0.975) yPos[i] = 0;
        else yPos[i]++;
      }
      animId = requestAnimationFrame(draw);
    }

    function start() {
      cancelAnimationFrame(animId);
      resize();
      ctx.fillStyle = '#0c1112';
      ctx.fillRect(0, 0, width, height);
      draw();
    }

    window.addEventListener('resize', () => {
      resize();
    });

    start();
  }

  // Exponer función para usar después de inyectar el header
  window.initHeaderRain = initHeaderRain;
})();


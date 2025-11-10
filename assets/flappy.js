// Flappy Bird sencillo en Canvas
(function () {
  const canvas = document.getElementById('flappy');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

  // Escala HiDPI
  (function setupHiDPI() {
    const cssW = canvas.width;
    const cssH = canvas.height;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  })();

  const W = canvas.width / dpr;
  const H = canvas.height / dpr;

  // Juego
  let bird, pipes, running, started, lastTime, score, best;
  const G = 0.38;           // gravedad
  const FLAP = -6.8;        // impulso de aleteo
  const PIPE_W = 56;        // ancho del tubo
  const PIPE_GAP = 120;     // hueco entre tubos
  const PIPE_MIN = 60;      // altura mínima de tubo superior
  const SPEED = 2.2;        // velocidad de tubos
  const SPAWN_MS = 1400;    // cadencia de tubos

  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const resetBtn = document.getElementById('reset');
  best = Number(localStorage.getItem('flappyBest') || 0);
  if (bestEl) bestEl.textContent = String(best);

  function reset() {
    bird = { x: 100, y: H * 0.45, vy: 0, r: 12 };
    pipes = [];
    running = true;
    started = false;
    lastTime = performance.now();
    score = 0;
    if (scoreEl) scoreEl.textContent = '0';
  }

  function spawnPipe() {
    const maxTop = H - PIPE_MIN - PIPE_GAP;
    const topH = Math.floor(Math.random() * (maxTop - PIPE_MIN + 1)) + PIPE_MIN;
    pipes.push({ x: W + PIPE_W, top: topH, passed: false });
  }

  let spawnTimer = 0;
  function update(dt) {
    if (!running) return;
    if (!started) return; // esperar primer aleteo

    // Bird física
    bird.vy += G * dt * 60 / 1000; // normalizar un poco
    bird.y += bird.vy * dt * 60 / 1000;

    // Generar tubos
    spawnTimer += dt;
    if (spawnTimer > SPAWN_MS) {
      spawnTimer = 0;
      spawnPipe();
    }

    // Mover tubos
    for (const p of pipes) p.x -= SPEED * dt * 60 / 1000;
    // Quitar tubos fuera
    while (pipes.length && pipes[0].x + PIPE_W < -2) pipes.shift();

    // Colisiones y puntuación
    for (const p of pipes) {
      const inX = bird.x + bird.r > p.x && bird.x - bird.r < p.x + PIPE_W;
      const gapTop = p.top;
      const gapBot = p.top + PIPE_GAP;
      const hitTop = bird.y - bird.r < gapTop;
      const hitBot = bird.y + bird.r > gapBot;
      if (inX && (hitTop || hitBot)) {
        gameOver();
        return;
      }
      if (!p.passed && p.x + PIPE_W < bird.x - bird.r) {
        p.passed = true;
        score += 1;
        if (scoreEl) scoreEl.textContent = String(score);
        if (score > best) {
          best = score;
          localStorage.setItem('flappyBest', String(best));
          if (bestEl) bestEl.textContent = String(best);
        }
      }
    }

    // Suelo y techo
    if (bird.y + bird.r >= H || bird.y - bird.r <= 0) {
      gameOver();
      return;
    }
  }

  function draw() {
    // Fondo
    ctx.fillStyle = '#0a1110';
    ctx.fillRect(0, 0, W, H);

    // Suelo imaginario (línea)
    ctx.strokeStyle = 'rgba(32,255,106,0.15)';
    ctx.beginPath();
    ctx.moveTo(0, H - 0.5);
    ctx.lineTo(W, H - 0.5);
    ctx.stroke();

    // Tubos
    for (const p of pipes) {
      ctx.fillStyle = '#20ff6a';
      // superior
      ctx.fillRect(p.x, 0, PIPE_W, p.top);
      // inferior
      ctx.fillRect(p.x, p.top + PIPE_GAP, PIPE_W, H - (p.top + PIPE_GAP));
      // bordes
      ctx.strokeStyle = '#1b2a22';
      ctx.strokeRect(p.x + 0.5, 0.5, PIPE_W - 1, p.top - 1);
      ctx.strokeRect(p.x + 0.5, p.top + PIPE_GAP + 0.5, PIPE_W - 1, H - (p.top + PIPE_GAP) - 1);
    }

    // Pájaro
    ctx.fillStyle = '#a0ffbf';
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI * 2);
    ctx.fill();
    // pico/ojito simple
    ctx.fillStyle = '#0f1417';
    ctx.fillRect(bird.x + bird.r * 0.1, bird.y - 2, 4, 4);
  }

  function loop(t) {
    const dt = t - lastTime; // ms
    lastTime = t;
    if (running) update(dt);
    draw();
    if (!running) drawGameOver();
    requestAnimationFrame(loop);
  }

  function drawGameOver() {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#cde3c9';
    ctx.textAlign = 'center';
    ctx.font = '20px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText('Game Over', W / 2, H / 2 - 10);
    ctx.fillStyle = '#20ff6a';
    ctx.fillText('Pulsa R o Botón Reiniciar', W / 2, H / 2 + 18);
  }

  function flap() {
    started = true;
    bird.vy = FLAP;
  }

  function gameOver() {
    running = false;
  }

  // Controles
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'spacebar' || k === 'arrowup' || k === 'w') {
      e.preventDefault();
      flap();
    } else if (k === 'r') {
      reset();
    }
  });
  canvas.addEventListener('mousedown', flap);
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); }, { passive: false });
  if (resetBtn) resetBtn.addEventListener('click', reset);

  // Inicio y bucle
  reset();
  requestAnimationFrame((t) => { lastTime = t; requestAnimationFrame(loop); });
})();


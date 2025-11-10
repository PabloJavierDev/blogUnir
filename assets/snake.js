// Juego Snake sencillo (Canvas)
// Controles: Flechas o WASD. Reinicio: R o botón.
(function () {
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const canvas = document.getElementById('game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Configuración de grilla
  const cell = 20; // tamaño de celda lógica (px CSS)
  const cols = Math.floor(canvas.width / cell);
  const rows = Math.floor(canvas.height / cell);

  // Escala para pantallas HiDPI
  function setupHiDPI() {
    const cssW = canvas.width;
    const cssH = canvas.height;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupHiDPI();

  // Estados del juego
  let snake, dir, nextDir, food, score, best, alive, tickMs, timer;

  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const resetBtn = document.getElementById('reset');
  best = Number(localStorage.getItem('snakeBest') || 0);
  if (bestEl) bestEl.textContent = String(best);

  function randInt(max) { return Math.floor(Math.random() * max); }

  function placeFood() {
    let fx, fy, conflict;
    do {
      fx = randInt(cols);
      fy = randInt(rows);
      conflict = snake.some(p => p.x === fx && p.y === fy);
    } while (conflict);
    food = { x: fx, y: fy };
  }

  function reset() {
    snake = [ { x: Math.floor(cols/2), y: Math.floor(rows/2) } ];
    dir = { x: 1, y: 0 }; // derecha
    nextDir = { x: 1, y: 0 };
    score = 0;
    if (scoreEl) scoreEl.textContent = '0';
    alive = true;
    tickMs = 130; // velocidad inicial
    placeFood();
    if (timer) { clearInterval(timer); }
    timer = setInterval(tick, tickMs);
    draw();
  }

  function setDir(nx, ny) {
    // Evitar reversa directa
    if (nx === -dir.x && ny === -dir.y) return;
    nextDir = { x: nx, y: ny };
  }

  // Entrada de teclado
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') setDir(0, -1);
    else if (k === 'arrowdown' || k === 's') setDir(0, 1);
    else if (k === 'arrowleft' || k === 'a') setDir(-1, 0);
    else if (k === 'arrowright' || k === 'd') setDir(1, 0);
    else if (k === 'r') { reset(); }
  });
  if (resetBtn) resetBtn.addEventListener('click', reset);

  function tick() {
    if (!alive) return;
    dir = nextDir;

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    // Colisiones con bordes
    if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows) {
      alive = false; gameOver(); return;
    }
    // Colisión consigo mismo
    if (snake.some(p => p.x === head.x && p.y === head.y)) {
      alive = false; gameOver(); return;
    }

    snake.unshift(head);
    // Comer
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      if (scoreEl) scoreEl.textContent = String(score);
      if (score > best) {
        best = score; localStorage.setItem('snakeBest', String(best));
        if (bestEl) bestEl.textContent = String(best);
      }
      // Aumentar leve la velocidad cada 5 puntos
      if (score % 5 === 0 && tickMs > 70) {
        tickMs -= 8;
        clearInterval(timer);
        timer = setInterval(tick, tickMs);
      }
      placeFood();
    } else {
      snake.pop(); // avanzar
    }
    draw();
  }

  // Dibujo
  function clear() {
    // fondo acorde al tema
    ctx.fillStyle = '#0a1110';
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);
  }
  function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
  }
  function drawGrid() {
    ctx.strokeStyle = 'rgba(32,255,106,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= cols; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cell + 0.5, 0);
      ctx.lineTo(x * cell + 0.5, rows * cell);
      ctx.stroke();
    }
    for (let y = 0; y <= rows; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cell + 0.5);
      ctx.lineTo(cols * cell, y * cell + 0.5);
      ctx.stroke();
    }
  }
  function draw() {
    clear();
    drawGrid();
    // comida
    drawCell(food.x, food.y, '#20ff6a');
    // serpiente
    for (let i = 0; i < snake.length; i++) {
      const c = i === 0 ? '#a0ffbf' : '#63ffa0';
      drawCell(snake[i].x, snake[i].y, c);
    }
  }

  function gameOver() {
    draw();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, cols * cell, rows * cell);
    ctx.fillStyle = '#cde3c9';
    ctx.textAlign = 'center';
    ctx.font = '20px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText('Game Over', (cols * cell) / 2, (rows * cell) / 2 - 10);
    ctx.fillStyle = '#20ff6a';
    ctx.fillText('Pulsa R para reiniciar', (cols * cell) / 2, (rows * cell) / 2 + 18);
  }

  // Iniciar
  reset();
})();


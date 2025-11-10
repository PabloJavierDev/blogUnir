// 2048 sencillo (DOM). Controles: flechas o WASD. Reinicio: R o botón.
(function () {
  const boardEl = document.getElementById('board-2048');
  if (!boardEl) return;

  const N = 4; // 4x4
  let grid; // matriz NxN con números o 0
  let score = 0;
  let best = Number(localStorage.getItem('best2048') || 0);
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const resetBtn = document.getElementById('reset');
  if (bestEl) bestEl.textContent = String(best);

  function emptyCells() {
    const cells = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) if (grid[r][c] === 0) cells.push({ r, c });
    }
    return cells;
  }

  function spawn() {
    const empties = emptyCells();
    if (!empties.length) return false;
    const { r, c } = empties[Math.floor(Math.random() * empties.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    return true;
  }

  function init() {
    grid = Array.from({ length: N }, () => Array(N).fill(0));
    score = 0;
    if (scoreEl) scoreEl.textContent = '0';
    spawn();
    spawn();
    render();
  }

  function canMove() {
    if (emptyCells().length) return true;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const v = grid[r][c];
        if (r + 1 < N && grid[r + 1][c] === v) return true;
        if (c + 1 < N && grid[r][c + 1] === v) return true;
      }
    }
    return false;
  }

  function slideRowLeft(row) {
    const arr = row.filter(v => v !== 0);
    let gained = 0;
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] === arr[i + 1]) {
        arr[i] *= 2;
        gained += arr[i];
        arr.splice(i + 1, 1);
      }
    }
    while (arr.length < N) arr.push(0);
    return { row: arr, gained };
  }

  function rotateClockwise(mat) {
    const out = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        out[c][N - 1 - r] = mat[r][c];
      }
    }
    return out;
  }

  function rotateCounter(mat) {
    const out = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        out[N - 1 - c][r] = mat[r][c];
      }
    }
    return out;
  }

  function clone(mat) { return mat.map(r => r.slice()); }

  function equals(a, b) {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (a[r][c] !== b[r][c]) return false;
    return true;
  }

  function move(dir) {
    // dir: 'left'|'right'|'up'|'down'
    let g = clone(grid);
    // Normalizar: convertimos cualquier dirección en una operación de "izquierda"
    if (dir === 'up') g = rotateCounter(g);
    else if (dir === 'down') g = rotateClockwise(g);
    else if (dir === 'right') g = g.map(row => row.slice().reverse());

    let totalGained = 0;
    const out = [];
    for (let r = 0; r < N; r++) {
      const { row, gained } = slideRowLeft(g[r]);
      out.push(row);
      totalGained += gained;
    }

    // Deshacer normalización
    let restored = out;
    if (dir === 'up') restored = rotateClockwise(restored);
    else if (dir === 'down') restored = rotateCounter(restored);
    else if (dir === 'right') restored = restored.map(row => row.slice().reverse());

    if (equals(grid, restored)) return false; // no hubo movimiento
    grid = restored;
    score += totalGained;
    if (scoreEl) scoreEl.textContent = String(score);
    if (score > best) { best = score; if (bestEl) bestEl.textContent = String(best); localStorage.setItem('best2048', String(best)); }
    spawn();
    render();
    if (!canMove()) gameOver();
    return true;
  }

  function tileClass(v) {
    if (v <= 4) return 't-low';
    if (v <= 16) return 't-med';
    if (v <= 64) return 't-high';
    if (v <= 256) return 't-xhigh';
    return 't-ultimate';
  }

  function render() {
    boardEl.innerHTML = '';
    // Celdas de fondo
    for (let i = 0; i < N * N; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell-2048';
      boardEl.appendChild(cell);
    }
    // Fichas
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const v = grid[r][c];
        if (!v) continue;
        const t = document.createElement('div');
        t.className = 'tile-2048 ' + tileClass(v);
        t.textContent = String(v);
        t.style.setProperty('--r', r);
        t.style.setProperty('--c', c);
        boardEl.appendChild(t);
      }
    }
  }

  function overlay(msgPrimary, msgSecondary) {
    const ov = document.createElement('div');
    ov.className = 'ovl-2048';
    ov.innerHTML = `<div class="box"><div class="p">${msgPrimary}</div><div class="s">${msgSecondary}</div></div>`;
    boardEl.appendChild(ov);
  }

  function gameOver() {
    overlay('Game Over', 'Pulsa R para reiniciar');
  }

  // Controles
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'a'].includes(k)) { e.preventDefault(); move('left'); }
    else if (['arrowright', 'd'].includes(k)) { e.preventDefault(); move('right'); }
    else if (['arrowup', 'w'].includes(k)) { e.preventDefault(); move('up'); }
    else if (['arrowdown', 's'].includes(k)) { e.preventDefault(); move('down'); }
    else if (k === 'r') { e.preventDefault(); init(); }
  });
  if (resetBtn) resetBtn.addEventListener('click', init);

  init();
})();


/*
  Pac‑Man Retro em HTML5 Canvas
  - JS puro, sem dependências
  - Controles: A,S,P,L | Space (pausa) | Enter (novo jogo)
  - Colisões tile-based
  - Fantasmas com AI simples
  - Power-pellets e estado vulnerável
  - requestAnimationFrame loop
  - Código comentado
*/

(() => {
  "use strict";

  // =====================
  // Configurações gerais
  // =====================
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const scoreEl = document.getElementById("score");
  const livesEl = document.getElementById("lives");
  const panel = document.getElementById("panel");

  const TILE = 16; // tamanho do tile em px (canvas interno)
  // O canvas está em 28 x 31 tiles (clássico) => 448x496
  const COLS = 28;
  const ROWS = 31;
  canvas.width = COLS * TILE;
  canvas.height = ROWS * TILE;

  // Cores
  const COLORS = {
    bg: "#000714",
    wall: "#1d3af0",
    pellet: "#f1f5ff",
    power: "#ffd22e",
    pacman: "#ffd22e",
    ghostRed: "#ff4b4b",
    ghostPink: "#ff7fbf",
    ghostCyan: "#44e1ff",
    ghostOrange: "#ffb347",
    ghostEyes: "#f5f9ff",
    vulnerableBody: "#2ee6ff",
    vulnerableFace: "#001b44",
  };

  // Estados de jogo
  const STATE = {
    START: "start",
    PLAYING: "playing",
    PAUSED: "paused",
    GAMEOVER: "gameover",
    WIN: "win",
  };

  // Mapa: 0 vazio, 1 parede, 2 pellet, 3 power-pellet
  // Este layout é inspirado no Pac-Man original, simplificado e fechado
  const LEVEL_LAYOUT = [
    // 28 colunas por linha, 31 linhas
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1,
    ],
    [
      1, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 3, 1,
    ],
    [
      1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 1, 1, 2, 1, 0, 1, 0, 1, 2, 1, 1, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 1, 1, 2, 1, 0, 1, 0, 1, 2, 1, 1, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1,
      2, 2, 1,
    ],
    [
      1, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 3, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 1, 1, 2, 1, 0, 1, 0, 1, 2, 1, 1, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1,
    ],
    // casa dos fantasmas e corredor
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 1,
    ],
    [
      1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 0, 1,
    ],
    [
      1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 2, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 3, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 2, 1, 0, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 0, 1, 2, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 2, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 2, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      1, 0, 1,
    ],
    [
      1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 0, 1,
    ],
    [
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 1,
    ],
    // parte de baixo com pellets densos
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 1, 1, 2, 1, 0, 1, 0, 1, 2, 1, 1, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 3, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 1, 1, 2, 1, 0, 1, 0, 1, 2, 1, 1, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 1,
      2, 2, 1,
    ],
    [
      1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1,
      2, 2, 1,
    ],
    [
      1, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 3, 1,
    ],
    [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      1, 1, 1,
    ],
  ];

  // Helper: clonar matriz
  const cloneGrid = (grid) => grid.map((row) => row.slice());

  // Direções
  const DIR = {
    NONE: { x: 0, y: 0 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 },
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
  };

  // Conversão de teclas para direções (A,S,P,L)
  const KEY_TO_DIR = {
    a: DIR.LEFT,
    s: DIR.RIGHT,
    p: DIR.UP,
    l: DIR.DOWN,
  };

  // Físicas e tempos
  const BASE_SPEED = 60; // px/seg para Pac-Man
  const GHOST_SPEED = 56; // px/seg
  const FRIGHT_SPEED = 44; // quando vulnerável
  const POWER_TIME = 6000; // ms vulnerável

  // Estruturas de jogo
  let state = STATE.START;
  let grid = cloneGrid(LEVEL_LAYOUT);
  let score = 0;
  let lives = 3;
  let pelletsLeft = 0;
  let lastTime = 0;
  let paused = false;

  // Pac-Man
  const pacman = {
    x: 14 * TILE + TILE / 2,
    y: 23 * TILE + TILE / 2,
    dir: DIR.LEFT,
    nextDir: DIR.LEFT,
    radius: 7,
    mouthAngle: 0,
    mouthOpening: true,
    speed: BASE_SPEED,
  };

  // Fantasmas
  function createGhost(xTiles, yTiles, color) {
    return {
      x: xTiles * TILE + TILE / 2,
      y: yTiles * TILE + TILE / 2,
      dir: DIR.LEFT,
      color,
      vulnerable: false,
      vulnerableUntil: 0,
      scatterTimer: 0,
    };
  }

  const ghosts = [
    createGhost(13, 17, COLORS.ghostRed),
    createGhost(14, 17, COLORS.ghostPink),
    createGhost(15, 17, COLORS.ghostCyan),
    // opcional quarto
    createGhost(14, 15, COLORS.ghostOrange),
  ];

  // =====================
  // Inicialização
  // =====================
  function resetLevel() {
    grid = cloneGrid(LEVEL_LAYOUT);
    score = 0;
    lives = 3;
    pelletsLeft = countPellets(grid);
    resetActors();
  }

  function resetActors() {
    pacman.x = 14 * TILE + TILE / 2;
    pacman.y = 23 * TILE + TILE / 2;
    pacman.dir = DIR.LEFT;
    pacman.nextDir = DIR.LEFT;
    pacman.mouthAngle = 0;
    pacman.mouthOpening = true;

    ghosts[0].x = 13 * TILE + TILE / 2;
    ghosts[0].y = 17 * TILE + TILE / 2;
    ghosts[0].dir = DIR.LEFT;
    ghosts[0].vulnerable = false;
    ghosts[1].x = 14 * TILE + TILE / 2;
    ghosts[1].y = 17 * TILE + TILE / 2;
    ghosts[1].dir = DIR.RIGHT;
    ghosts[1].vulnerable = false;
    ghosts[2].x = 15 * TILE + TILE / 2;
    ghosts[2].y = 17 * TILE + TILE / 2;
    ghosts[2].dir = DIR.UP;
    ghosts[2].vulnerable = false;
    ghosts[3].x = 14 * TILE + TILE / 2;
    ghosts[3].y = 15 * TILE + TILE / 2;
    ghosts[3].dir = DIR.DOWN;
    ghosts[3].vulnerable = false;
  }

  function countPellets(g) {
    let c = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c2 = 0; c2 < COLS; c2++) {
        if (g[r][c2] === 2 || g[r][c2] === 3) c++;
      }
    }
    return c;
  }

  // =====================
  // Entrada de teclado
  // =====================
  window.addEventListener(
    "keydown",
    (e) => {
      const k = e.key.toLowerCase();

      if (k === " ") {
        // Space → pausa
        if (state === STATE.PLAYING) {
          paused = !paused;
          overlay.textContent = paused ? "PAUSE" : "";
          overlay.classList.toggle("hidden", !paused);
          overlay.classList.toggle("blink", paused);
          e.preventDefault();
        }
        return;
      }

      if (k === "enter") {
        // Enter → novo jogo
        startNewGame();
        return;
      }

      // direções A,S,P,L
      if (KEY_TO_DIR[k]) {
        pacman.nextDir = KEY_TO_DIR[k];
        // impedir scroll em algumas teclas?
        e.preventDefault();
      }
    },
    { passive: false }
  );

  function startNewGame() {
    resetLevel();
    state = STATE.PLAYING;
    panel.classList.add("hidden");
    overlay.classList.add("hidden");
    paused = false;
    scoreEl.textContent = String(score);
    livesEl.textContent = String(lives);
  }

  // =====================
  // Utilidades de grid/tiles
  // =====================
  function tileAt(x, y) {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return 1; // parede fora
    return grid[ty][tx];
  }

  function isWallAtTile(tx, ty) {
    if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return true;
    return grid[ty][tx] === 1;
  }

  function wrapTunnel(entity) {
    // Teletransporte nas laterais
    if (entity.x < -TILE / 2) entity.x = COLS * TILE + TILE / 2 - 1;
    if (entity.x > COLS * TILE + TILE / 2) entity.x = -TILE / 2 + 1;
  }

  function canMove(x, y, dir, speed, dt) {
    // Verifica colisão futura contra paredes com um raio
    const nx = x + dir.x * speed * dt;
    const ny = y + dir.y * speed * dt;
    const r = pacman.radius - 1; // usar raio do pacman como limite (ghosts OK também)

    // amostrar 4 pontos ao redor
    const points = [
      { x: nx - r, y: ny - r },
      { x: nx + r, y: ny - r },
      { x: nx - r, y: ny + r },
      { x: nx + r, y: ny + r },
    ];
    for (const p of points) {
      const tx = Math.floor(p.x / TILE);
      const ty = Math.floor(p.y / TILE);
      if (isWallAtTile(tx, ty)) return false;
    }
    return true;
  }

  function alignToCenter(x) {
    return Math.round(x / TILE) * TILE + TILE / 2;
  }

  // =====================
  // Atualização (física)
  // =====================
  function update(dt) {
    if (state !== STATE.PLAYING || paused) return;

    // Tentar virar para a próxima direção quando alinhado à grade
    const ax = Math.abs((pacman.x - TILE / 2) % TILE);
    const ay = Math.abs((pacman.y - TILE / 2) % TILE);
    const alignedX = ax < 0.5 || ax > TILE - 0.5;
    const alignedY = ay < 0.5 || ay > TILE - 0.5;

    if (
      (pacman.nextDir === DIR.LEFT || pacman.nextDir === DIR.RIGHT) &&
      alignedY
    ) {
      if (canMove(pacman.x, pacman.y, pacman.nextDir, pacman.speed, dt)) {
        pacman.dir = pacman.nextDir;
        pacman.y = alignToCenter(pacman.y);
      }
    } else if (
      (pacman.nextDir === DIR.UP || pacman.nextDir === DIR.DOWN) &&
      alignedX
    ) {
      if (canMove(pacman.x, pacman.y, pacman.nextDir, pacman.speed, dt)) {
        pacman.dir = pacman.nextDir;
        pacman.x = alignToCenter(pacman.x);
      }
    }

    // Move Pac-Man
    if (canMove(pacman.x, pacman.y, pacman.dir, pacman.speed, dt)) {
      pacman.x += pacman.dir.x * pacman.speed * dt;
      pacman.y += pacman.dir.y * pacman.speed * dt;
    } else {
      // alinhar ao centro do tile para evitar jitter
      if (pacman.dir.x !== 0) pacman.x = alignToCenter(pacman.x);
      if (pacman.dir.y !== 0) pacman.y = alignToCenter(pacman.y);
    }
    wrapTunnel(pacman);

    // Comer pellets
    eatPellets();

    // Atualizar fantasmas
    updateGhosts(dt);

    // Checar vitória
    if (pelletsLeft <= 0) {
      state = STATE.WIN;
      overlay.textContent = "VOCÊ VENCEU! Pressione Enter";
      overlay.classList.remove("hidden");
      paused = true;
    }

    // Animar boca
    animateMouth(dt);
  }

  function animateMouth(dt) {
    const speed = 8; // frequência
    const maxAngle = Math.PI / 4;
    const delta = speed * dt;
    if (pacman.mouthOpening) {
      pacman.mouthAngle += delta;
      if (pacman.mouthAngle >= maxAngle) {
        pacman.mouthAngle = maxAngle;
        pacman.mouthOpening = false;
      }
    } else {
      pacman.mouthAngle -= delta;
      if (pacman.mouthAngle <= 0) {
        pacman.mouthAngle = 0;
        pacman.mouthOpening = true;
      }
    }
  }

  function eatPellets() {
    const tx = Math.floor(pacman.x / TILE);
    const ty = Math.floor(pacman.y / TILE);
    const cell = grid[ty][tx];
    if (cell === 2) {
      // pellet normal
      grid[ty][tx] = 0;
      score += 10;
      pelletsLeft--;
      scoreEl.textContent = score;
    } else if (cell === 3) {
      // power pellet
      grid[ty][tx] = 0;
      score += 50;
      pelletsLeft--;
      scoreEl.textContent = score;
      frightenGhosts();
    }
  }

  function frightenGhosts() {
    const now = performance.now();
    for (const g of ghosts) {
      g.vulnerable = true;
      g.vulnerableUntil = now + POWER_TIME;
    }
  }

  function updateGhosts(dt) {
    const now = performance.now();
    for (const g of ghosts) {
      // ajustar velocidade se vulnerável
      const speed = g.vulnerable ? FRIGHT_SPEED : GHOST_SPEED;

      // expirar vulnerabilidade
      if (g.vulnerable && now > g.vulnerableUntil) {
        g.vulnerable = false;
      }

      // Decidir trocar direção ocasionalmente quando alinhado à grade
      const ax = Math.abs((g.x - TILE / 2) % TILE);
      const ay = Math.abs((g.y - TILE / 2) % TILE);
      const aligned =
        (ax < 0.5 || ax > TILE - 0.5) && (ay < 0.5 || ay > TILE - 0.5);
      if (aligned) {
        // AI simples: às vezes persegue, às vezes aleatório evitando reversa
        const dirs = [DIR.LEFT, DIR.RIGHT, DIR.UP, DIR.DOWN];
        let best = g.dir;
        let bestScore = -Infinity;
        for (const d of dirs) {
          if (d.x === -g.dir.x && d.y === -g.dir.y) continue; // evita reverter sempre
          if (!canMove(g.x, g.y, d, speed, dt)) continue;
          // Heurística: preferir aproximar (ou afastar se vulnerável) o Pac-Man
          const nx = g.x + d.x * TILE;
          const ny = g.y + d.y * TILE;
          const dx = Math.abs(nx - pacman.x);
          const dy = Math.abs(ny - pacman.y);
          const dist = dx + dy;
          const scoreDir = g.vulnerable ? dist : -dist; // perseguir ou fugir
          const noise = (Math.random() - 0.5) * TILE; // aleatoriedade leve
          const s = scoreDir + noise;
          if (s > bestScore) {
            bestScore = s;
            best = d;
          }
        }
        g.dir = best;
      }

      // mover
      if (canMove(g.x, g.y, g.dir, speed, dt)) {
        g.x += g.dir.x * speed * dt;
        g.y += g.dir.y * speed * dt;
      }

      wrapTunnel(g);

      // colisão com Pac-Man
      const dx = g.x - pacman.x;
      const dy = g.y - pacman.y;
      const dist2 = dx * dx + dy * dy;
      const r = pacman.radius + 7; // raio aproximado do fantasma
      if (dist2 < r * r) {
        if (g.vulnerable) {
          // comer fantasma
          score += 200;
          scoreEl.textContent = score;
          // reset fantasma para a casa
          g.x = 14 * TILE + TILE / 2;
          g.y = 17 * TILE + TILE / 2;
          g.vulnerable = false;
        } else {
          loseLife();
          return; // pausa breve no update após perder vida
        }
      }
    }
  }

  function loseLife() {
    lives--;
    livesEl.textContent = String(lives);
    if (lives <= 0) {
      state = STATE.GAMEOVER;
      overlay.textContent = "GAME OVER — Pressione Enter";
      overlay.classList.remove("hidden");
      panel.classList.add("hidden");
      paused = true;
    } else {
      // respawn atores e breve pausa
      resetActors();
    }
  }

  // =====================
  // Renderização
  // =====================
  function render() {
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawLevel();
    drawPellets();
    drawPacman();
    drawGhosts();
  }

  function drawLevel() {
    ctx.strokeStyle = COLORS.wall;
    ctx.lineWidth = 2;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === 1) {
          const x = c * TILE;
          const y = r * TILE;
          ctx.fillStyle = COLORS.bg;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = COLORS.wall;
          ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
        }
      }
    }
  }

  function drawPellets() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        const cx = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        if (cell === 2) {
          ctx.fillStyle = COLORS.pellet;
          ctx.beginPath();
          ctx.arc(cx, cy, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (cell === 3) {
          ctx.fillStyle = COLORS.power;
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawPacman() {
    const angleOffset =
      pacman.dir === DIR.RIGHT
        ? 0
        : pacman.dir === DIR.LEFT
        ? Math.PI
        : pacman.dir === DIR.UP
        ? -Math.PI / 2
        : Math.PI / 2;

    ctx.fillStyle = COLORS.pacman;
    ctx.beginPath();
    ctx.moveTo(pacman.x, pacman.y);
    ctx.arc(
      pacman.x,
      pacman.y,
      pacman.radius,
      angleOffset + pacman.mouthAngle,
      angleOffset + Math.PI * 2 - pacman.mouthAngle
    );
    ctx.closePath();
    ctx.fill();
  }

  function drawGhosts() {
    for (const g of ghosts) {
      const bodyColor = g.vulnerable ? COLORS.vulnerableBody : g.color;
      const eyeColor = g.vulnerable ? COLORS.vulnerableFace : COLORS.ghostEyes;

      // corpo arredondado estilo fantasma
      const x = g.x,
        y = g.y;
      const w = 14,
        h = 14;
      const top = y - h / 2,
        left = x - w / 2;

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(x, top + h * 0.5, h * 0.5, Math.PI, 0);
      ctx.lineTo(left + w, top + h);
      // ondulações embaixo
      const bumps = 3;
      for (let i = bumps; i >= 0; i--) {
        const bx = left + (i / bumps) * w;
        ctx.quadraticCurveTo(
          bx - w / (bumps * 2),
          top + h + 4,
          bx - w / bumps,
          top + h
        );
      }
      ctx.closePath();
      ctx.fill();

      // olhos simples
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.arc(x - 3, top + h * 0.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 3, top + h * 0.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // =====================
  // Game loop
  // =====================
  function loop(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, (ts - lastTime) / 1000); // clamp a 50ms
    lastTime = ts;

    update(dt);
    render();

    requestAnimationFrame(loop);
  }

  // =====================
  // Inicialização final
  // =====================
  function init() {
    // contar pellets iniciais
    pelletsLeft = countPellets(grid);
    scoreEl.textContent = String(score);
    livesEl.textContent = String(lives);

    // mostrar painel inicial
    state = STATE.START;
    panel.classList.remove("hidden");
    overlay.textContent = "";
    overlay.classList.add("hidden");

    requestAnimationFrame(loop);
  }

  init();
})();

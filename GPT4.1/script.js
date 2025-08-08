// Pac-Man Retro - JavaScript
// Código principal do jogo
// Desenvolvido para rodar em navegadores modernos

// --- Configurações do jogo ---
const TILE_SIZE = 24;
const MAP_COLS = 17;
const MAP_ROWS = 20;
const CANVAS_W = TILE_SIZE * MAP_COLS;
const CANVAS_H = TILE_SIZE * MAP_ROWS;
const PACMAN_SPEED = 2.2;
const GHOST_SPEED = 2.0;
const FPS = 60;
const START_LIVES = 3;
const COLORS = ["#ff4b4b", "#4bffea", "#ffb14b", "#b14bff"];

// --- Mapas ---
// 0 = vazio, 1 = parede, 2 = pellet, 3 = power-pellet
const MAP = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1],
  [1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 1],
  [1, 3, 1, 2, 1, 2, 2, 2, 2, 2, 1, 2, 1, 2, 1, 3, 1],
  [1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 1],
  [1, 3, 1, 2, 1, 2, 2, 2, 2, 2, 1, 2, 1, 2, 1, 3, 1],
  [1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// --- Estado do jogo ---
let gameState = "init"; // init, playing, pause, win, gameover
let score = 0;
let lives = START_LIVES;
let pelletsLeft = 0;
let pacman = {};
let ghosts = [];
let keys = {};
let mouthAnim = 0;
let mouthDir = 1;
let canvas, ctx;

// --- Utilitários ---
function resetMap() {
  pelletsLeft = 0;
  pacman = {
    x: 8 * TILE_SIZE + TILE_SIZE / 2,
    y: 13 * TILE_SIZE + TILE_SIZE / 2,
    dir: "left",
    nextDir: "left",
    speed: PACMAN_SPEED,
    mouth: 0,
  };
  ghosts = [];
  for (let i = 0; i < 3; i++) {
    ghosts.push({
      x: (8 + i) * TILE_SIZE + TILE_SIZE / 2,
      y: 9 * TILE_SIZE + TILE_SIZE / 2,
      dir: "up",
      color: COLORS[i],
      vulnerable: false,
      vulnTimer: 0,
    });
  }
  // Conta pellets
  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      if (MAP[r][c] === 2 || MAP[r][c] === 3) pelletsLeft++;
    }
  }
}

function resetGame() {
  score = 0;
  lives = START_LIVES;
  gameState = "playing";
  resetMap();
  document.getElementById("ui").style.display = "flex";
  document.getElementById("gameCanvas").style.display = "block";
  document.getElementById("instructions").style.display = "none";
  document.getElementById("pause").style.display = "none";
  updateUI();
}

function updateUI() {
  document.getElementById("score").textContent = `Pontuação: ${score}`;
  document.getElementById("lives").textContent = `Vidas: ${lives}`;
}

// --- Input ---
document.addEventListener("keydown", function (e) {
  const k = e.key.toLowerCase();
  if (["a", "s", "p", "l", " ", "enter"].includes(k)) e.preventDefault();
  if (gameState === "init" && k === "enter") {
    resetGame();
    return;
  }
  if (gameState === "gameover" && k === "enter") {
    resetGame();
    return;
  }
  if (gameState === "win" && k === "enter") {
    resetGame();
    return;
  }
  if (gameState === "playing") {
    if (k === " ") {
      gameState = "pause";
      document.getElementById("pause").style.display = "block";
      return;
    }
    if (["a", "s", "p", "l"].includes(k)) {
      pacman.nextDir = k;
    }
  } else if (gameState === "pause" && k === " ") {
    gameState = "playing";
    document.getElementById("pause").style.display = "none";
  }
  if (["enter"].includes(k) && ["pause"].includes(gameState)) {
    resetGame();
  }
});

// --- Colisões ---
function isWall(x, y) {
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  if (r < 0 || r >= MAP_ROWS || c < 0 || c >= MAP_COLS) return true;
  return MAP[r][c] === 1;
}
function eatPellet() {
  const c = Math.floor(pacman.x / TILE_SIZE);
  const r = Math.floor(pacman.y / TILE_SIZE);
  if (MAP[r][c] === 2) {
    MAP[r][c] = 0;
    score += 10;
    pelletsLeft--;
    updateUI();
  } else if (MAP[r][c] === 3) {
    MAP[r][c] = 0;
    score += 50;
    pelletsLeft--;
    ghosts.forEach((g) => {
      g.vulnerable = true;
      g.vulnTimer = FPS * 6;
    });
    updateUI();
  }
  if (pelletsLeft === 0) {
    gameState = "win";
    showEndPanel("Você venceu! Pressione Enter para novo jogo.");
  }
}
function collideGhost() {
  for (let g of ghosts) {
    const dx = pacman.x - g.x;
    const dy = pacman.y - g.y;
    if (Math.abs(dx) < TILE_SIZE * 0.7 && Math.abs(dy) < TILE_SIZE * 0.7) {
      if (g.vulnerable) {
        score += 200;
        g.x = (8 + Math.floor(Math.random() * 2)) * TILE_SIZE + TILE_SIZE / 2;
        g.y = 9 * TILE_SIZE + TILE_SIZE / 2;
        g.vulnerable = false;
        g.vulnTimer = 0;
        updateUI();
      } else {
        lives--;
        updateUI();
        if (lives <= 0) {
          gameState = "gameover";
          showEndPanel("Game Over! Pressione Enter para novo jogo.");
        } else {
          pacman.x = 8 * TILE_SIZE + TILE_SIZE / 2;
          pacman.y = 13 * TILE_SIZE + TILE_SIZE / 2;
          pacman.dir = "left";
          pacman.nextDir = "left";
        }
      }
    }
  }
}

function showEndPanel(msg) {
  document.getElementById("pause").style.display = "none";
  document.getElementById("instructions").style.display = "block";
  document.getElementById(
    "instructions"
  ).innerHTML = `<h2>${msg}</h2><b>Controles:</b><ul><li><b>A</b> → Esquerda</li><li><b>S</b> → Direita</li><li><b>P</b> → Cima</li><li><b>L</b> → Baixo</li><li><b>Space</b> → Pausa</li><li><b>Enter</b> → Novo Jogo</li></ul>`;
  document.getElementById("ui").style.display = "none";
  document.getElementById("gameCanvas").style.display = "none";
}

// --- Movimento Pac-Man ---
function movePacman() {
  let dx = 0,
    dy = 0;
  let dir = pacman.dir;
  let next = pacman.nextDir;
  // Direção
  if (next === "a" && !isWall(pacman.x - pacman.speed, pacman.y)) dir = "a";
  if (next === "s" && !isWall(pacman.x + pacman.speed, pacman.y)) dir = "s";
  if (next === "p" && !isWall(pacman.x, pacman.y - pacman.speed)) dir = "p";
  if (next === "l" && !isWall(pacman.x, pacman.y + pacman.speed)) dir = "l";
  pacman.dir = dir;
  // Movimento
  if (dir === "a" && !isWall(pacman.x - pacman.speed, pacman.y))
    dx = -pacman.speed;
  if (dir === "s" && !isWall(pacman.x + pacman.speed, pacman.y))
    dx = pacman.speed;
  if (dir === "p" && !isWall(pacman.x, pacman.y - pacman.speed))
    dy = -pacman.speed;
  if (dir === "l" && !isWall(pacman.x, pacman.y + pacman.speed))
    dy = pacman.speed;
  pacman.x += dx;
  pacman.y += dy;
  eatPellet();
  collideGhost();
  // Animação boca
  mouthAnim += mouthDir * 0.18;
  if (mouthAnim > 1.1) mouthDir = -1;
  if (mouthAnim < 0.2) mouthDir = 1;
}

// --- Movimento Fantasmas ---
function moveGhosts() {
  for (let g of ghosts) {
    // Vulnerabilidade
    if (g.vulnerable) {
      g.vulnTimer--;
      if (g.vulnTimer <= 0) g.vulnerable = false;
    }
    // AI simples: aleatório ou segue Pac-Man
    let dirs = [];
    if (!isWall(g.x - GHOST_SPEED, g.y)) dirs.push(["a", -GHOST_SPEED, 0]);
    if (!isWall(g.x + GHOST_SPEED, g.y)) dirs.push(["s", GHOST_SPEED, 0]);
    if (!isWall(g.x, g.y - GHOST_SPEED)) dirs.push(["p", 0, -GHOST_SPEED]);
    if (!isWall(g.x, g.y + GHOST_SPEED)) dirs.push(["l", 0, GHOST_SPEED]);
    let targetDir = g.dir;
    if (Math.random() < 0.3) {
      // Aleatório
      let d = dirs[Math.floor(Math.random() * dirs.length)];
      targetDir = d[0];
      g.x += d[1];
      g.y += d[2];
    } else {
      // Segue Pac-Man
      let best = null,
        minDist = 99999;
      for (let d of dirs) {
        let nx = g.x + d[1];
        let ny = g.y + d[2];
        let dist = Math.abs(nx - pacman.x) + Math.abs(ny - pacman.y);
        if (dist < minDist) {
          minDist = dist;
          best = d;
        }
      }
      if (best) {
        targetDir = best[0];
        g.x += best[1];
        g.y += best[2];
      }
    }
    g.dir = targetDir;
  }
}

// --- Renderização ---
function draw() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  // Labirinto
  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      let v = MAP[r][c];
      if (v === 1) {
        ctx.fillStyle = "#2a2a2a";
        ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = "#ffe600";
        ctx.strokeRect(
          c * TILE_SIZE + 2,
          r * TILE_SIZE + 2,
          TILE_SIZE - 4,
          TILE_SIZE - 4
        );
      } else if (v === 2) {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(
          c * TILE_SIZE + TILE_SIZE / 2,
          r * TILE_SIZE + TILE_SIZE / 2,
          4,
          0,
          2 * Math.PI
        );
        ctx.fill();
      } else if (v === 3) {
        ctx.fillStyle = "#ffe600";
        ctx.beginPath();
        ctx.arc(
          c * TILE_SIZE + TILE_SIZE / 2,
          r * TILE_SIZE + TILE_SIZE / 2,
          8,
          0,
          2 * Math.PI
        );
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.stroke();
      }
    }
  }
  // Pac-Man
  ctx.save();
  ctx.translate(pacman.x, pacman.y);
  let angle = 0;
  if (pacman.dir === "a") angle = Math.PI;
  if (pacman.dir === "p") angle = -Math.PI / 2;
  if (pacman.dir === "l") angle = Math.PI / 2;
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, TILE_SIZE / 2 - 2, mouthAnim, 2 * Math.PI - mouthAnim);
  ctx.lineTo(0, 0);
  ctx.fillStyle = "#ffe600";
  ctx.fill();
  ctx.restore();
  // Fantasmas
  for (let i = 0; i < ghosts.length; i++) {
    let g = ghosts[i];
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.beginPath();
    ctx.arc(0, 0, TILE_SIZE / 2 - 3, Math.PI, 0);
    ctx.lineTo(TILE_SIZE / 2 - 3, TILE_SIZE / 2 - 6);
    ctx.lineTo(-TILE_SIZE / 2 + 3, TILE_SIZE / 2 - 6);
    ctx.closePath();
    ctx.fillStyle = g.vulnerable ? "#4b6cff" : g.color;
    ctx.fill();
    // Olhos
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-6, -4, 4, 0, 2 * Math.PI);
    ctx.arc(6, -4, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(-6, -4, 2, 0, 2 * Math.PI);
    ctx.arc(6, -4, 2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }
}

// --- Loop principal ---
function gameLoop() {
  if (gameState === "playing") {
    movePacman();
    moveGhosts();
    draw();
  }
  requestAnimationFrame(gameLoop);
}

// --- Inicialização ---
window.onload = function () {
  canvas = document.getElementById("gameCanvas");
  ctx = canvas.getContext("2d");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  resetMap();
  draw();
};

// --- Responsividade ---
window.addEventListener("resize", function () {
  let w = Math.min(window.innerWidth * 0.9, CANVAS_W);
  let h = Math.min(window.innerHeight * 0.8, CANVAS_H);
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
});

// --- Inicia loop ---
gameLoop();

/**
 * PAC-MAN RETRO GAME
 * Jogo Pac-Man completo em JavaScript puro
 */

// Configurações do jogo
const GAME_CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  TILE_SIZE: 20,
  PACMAN_SPEED: 2,
  GHOST_SPEED: 1.5,
  PELLET_SCORE: 10,
  POWER_PELLET_SCORE: 50,
  POWER_PELLET_DURATION: 5000, // 5 segundos
  INITIAL_LIVES: 3,
};

// Estados do jogo
const GAME_STATES = {
  START: "start",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "gameOver",
  VICTORY: "victory",
};

// Direções
const DIRECTIONS = {
  UP: { x: 0, y: -1, key: "p" },
  DOWN: { x: 0, y: 1, key: "l" },
  LEFT: { x: -1, y: 0, key: "a" },
  RIGHT: { x: 1, y: 0, key: "s" },
};

// Classe principal do jogo
class PacManGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.gameState = GAME_STATES.START;

    // Elementos da UI
    this.startScreen = document.getElementById("startScreen");
    this.gameScreen = document.getElementById("gameScreen");
    this.gameOverScreen = document.getElementById("gameOverScreen");
    this.victoryScreen = document.getElementById("victoryScreen");
    this.pauseIndicator = document.getElementById("pauseIndicator");
    this.scoreElement = document.getElementById("scoreValue");
    this.livesElement = document.getElementById("livesValue");
    this.finalScoreElement = document.getElementById("finalScore");
    this.victoryScoreElement = document.getElementById("victoryScore");

    // Estado do jogo
    this.score = 0;
    this.lives = GAME_CONFIG.INITIAL_LIVES;
    this.pelletsRemaining = 0;
    this.powerPelletActive = false;
    this.powerPelletTimer = 0;

    // Mapa do labirinto (1 = parede, 0 = vazio, 2 = pellet, 3 = power pellet)
    this.maze = this.createMaze();

    // Inicializar entidades
    this.pacman = new Pacman(400, 300);
    this.ghosts = [
      new Ghost(360, 260, "#ff0000"), // Vermelho
      new Ghost(400, 260, "#ff69b4"), // Rosa
      new Ghost(440, 260, "#00ffff"), // Ciano
    ];

    this.init();
  }

  // Inicializar o jogo
  init() {
    this.setupEventListeners();
    this.showScreen("start");
    this.gameLoop();
  }

  // Configurar event listeners
  setupEventListeners() {
    document.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();

      switch (key) {
        case "enter":
          if (
            this.gameState === GAME_STATES.START ||
            this.gameState === GAME_STATES.GAME_OVER ||
            this.gameState === GAME_STATES.VICTORY
          ) {
            this.startNewGame();
          }
          break;

        case " ":
          e.preventDefault();
          if (this.gameState === GAME_STATES.PLAYING) {
            this.togglePause();
          }
          break;

        case "a":
        case "s":
        case "p":
        case "l":
          if (this.gameState === GAME_STATES.PLAYING) {
            this.handleMovement(key);
          }
          break;
      }
    });
  }

  // Lidar com movimento do Pac-Man
  handleMovement(key) {
    const direction = Object.values(DIRECTIONS).find((dir) => dir.key === key);
    if (direction) {
      this.pacman.setDirection(direction);
    }
  }

  // Alternar pausa
  togglePause() {
    if (this.gameState === GAME_STATES.PLAYING) {
      this.gameState = GAME_STATES.PAUSED;
      this.pauseIndicator.classList.remove("hidden");
    } else if (this.gameState === GAME_STATES.PAUSED) {
      this.gameState = GAME_STATES.PLAYING;
      this.pauseIndicator.classList.add("hidden");
    }
  }

  // Iniciar novo jogo
  startNewGame() {
    this.score = 0;
    this.lives = GAME_CONFIG.INITIAL_LIVES;
    this.powerPelletActive = false;
    this.powerPelletTimer = 0;

    // Resetar mapa
    this.maze = this.createMaze();
    this.countPellets();

    // Resetar entidades
    this.pacman.reset(400, 300);
    this.ghosts.forEach((ghost, index) => {
      ghost.reset(360 + index * 40, 260);
    });

    this.updateUI();
    this.showScreen("game");
    this.gameState = GAME_STATES.PLAYING;
  }

  // Mostrar tela específica
  showScreen(screen) {
    // Esconder todas as telas
    this.startScreen.classList.add("hidden");
    this.gameScreen.classList.add("hidden");
    this.gameOverScreen.classList.add("hidden");
    this.victoryScreen.classList.add("hidden");

    // Mostrar tela específica
    switch (screen) {
      case "start":
        this.startScreen.classList.remove("hidden");
        break;
      case "game":
        this.gameScreen.classList.remove("hidden");
        break;
      case "gameOver":
        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.classList.remove("hidden");
        break;
      case "victory":
        this.victoryScoreElement.textContent = this.score;
        this.victoryScreen.classList.remove("hidden");
        break;
    }
  }

  // Criar labirinto
  createMaze() {
    const rows = Math.floor(GAME_CONFIG.CANVAS_HEIGHT / GAME_CONFIG.TILE_SIZE);
    const cols = Math.floor(GAME_CONFIG.CANVAS_WIDTH / GAME_CONFIG.TILE_SIZE);
    const maze = [];

    // Inicializar com pellets
    for (let y = 0; y < rows; y++) {
      maze[y] = [];
      for (let x = 0; x < cols; x++) {
        maze[y][x] = 2; // Pellet
      }
    }

    // Criar paredes nas bordas
    for (let x = 0; x < cols; x++) {
      maze[0][x] = 1; // Parede superior
      maze[rows - 1][x] = 1; // Parede inferior
    }
    for (let y = 0; y < rows; y++) {
      maze[y][0] = 1; // Parede esquerda
      maze[y][cols - 1] = 1; // Parede direita
    }

    // Adicionar paredes internas (padrão simples)
    for (let y = 2; y < rows - 2; y += 4) {
      for (let x = 2; x < cols - 2; x += 6) {
        // Bloco de parede 2x2
        maze[y][x] = 1;
        maze[y][x + 1] = 1;
        maze[y + 1][x] = 1;
        maze[y + 1][x + 1] = 1;
      }
    }

    // Adicionar mais paredes para criar corredores
    for (let y = 5; y < rows - 5; y += 8) {
      for (let x = 5; x < cols - 5; x += 3) {
        if (Math.random() > 0.3) {
          maze[y][x] = 1;
        }
      }
    }

    // Limpar área inicial do Pac-Man e fantasmas
    const centerX = Math.floor(cols / 2);
    const centerY = Math.floor(rows / 2);

    for (let y = centerY - 2; y <= centerY + 2; y++) {
      for (let x = centerX - 3; x <= centerX + 3; x++) {
        if (y >= 0 && y < rows && x >= 0 && x < cols) {
          maze[y][x] = 0; // Vazio
        }
      }
    }

    // Adicionar power pellets nos cantos
    maze[2][2] = 3;
    maze[2][cols - 3] = 3;
    maze[rows - 3][2] = 3;
    maze[rows - 3][cols - 3] = 3;

    return maze;
  }

  // Contar pellets no mapa
  countPellets() {
    this.pelletsRemaining = 0;
    for (let y = 0; y < this.maze.length; y++) {
      for (let x = 0; x < this.maze[y].length; x++) {
        if (this.maze[y][x] === 2 || this.maze[y][x] === 3) {
          this.pelletsRemaining++;
        }
      }
    }
  }

  // Verificar colisão com parede
  isWall(x, y) {
    const tileX = Math.floor(x / GAME_CONFIG.TILE_SIZE);
    const tileY = Math.floor(y / GAME_CONFIG.TILE_SIZE);

    if (
      tileY < 0 ||
      tileY >= this.maze.length ||
      tileX < 0 ||
      tileX >= this.maze[0].length
    ) {
      return true;
    }

    return this.maze[tileY][tileX] === 1;
  }

  // Verificar colisão com pellet
  checkPelletCollision() {
    const tileX = Math.floor(this.pacman.x / GAME_CONFIG.TILE_SIZE);
    const tileY = Math.floor(this.pacman.y / GAME_CONFIG.TILE_SIZE);

    if (
      tileY >= 0 &&
      tileY < this.maze.length &&
      tileX >= 0 &&
      tileX < this.maze[0].length
    ) {
      const tile = this.maze[tileY][tileX];

      if (tile === 2) {
        // Pellet normal
        this.maze[tileY][tileX] = 0;
        this.score += GAME_CONFIG.PELLET_SCORE;
        this.pelletsRemaining--;
      } else if (tile === 3) {
        // Power pellet
        this.maze[tileY][tileX] = 0;
        this.score += GAME_CONFIG.POWER_PELLET_SCORE;
        this.pelletsRemaining--;
        this.activatePowerPellet();
      }
    }
  }

  // Ativar power pellet
  activatePowerPellet() {
    this.powerPelletActive = true;
    this.powerPelletTimer = GAME_CONFIG.POWER_PELLET_DURATION;

    // Fazer fantasmas ficarem vulneráveis
    this.ghosts.forEach((ghost) => {
      ghost.makeVulnerable();
    });
  }

  // Verificar colisão com fantasmas
  checkGhostCollisions() {
    this.ghosts.forEach((ghost, index) => {
      const distance = Math.sqrt(
        Math.pow(this.pacman.x - ghost.x, 2) +
          Math.pow(this.pacman.y - ghost.y, 2)
      );

      if (distance < GAME_CONFIG.TILE_SIZE) {
        if (ghost.isVulnerable) {
          // Pac-Man come o fantasma
          this.score += 200;
          ghost.reset(360 + index * 40, 260);
        } else {
          // Pac-Man perde uma vida
          this.lives--;
          this.pacman.reset(400, 300);

          if (this.lives <= 0) {
            this.gameState = GAME_STATES.GAME_OVER;
            this.showScreen("gameOver");
          }
        }
      }
    });
  }

  // Atualizar jogo
  update(deltaTime) {
    if (this.gameState !== GAME_STATES.PLAYING) {
      return;
    }

    // Atualizar power pellet timer
    if (this.powerPelletActive) {
      this.powerPelletTimer -= deltaTime;
      if (this.powerPelletTimer <= 0) {
        this.powerPelletActive = false;
        this.ghosts.forEach((ghost) => {
          ghost.makeNormal();
        });
      }
    }

    // Atualizar Pac-Man
    this.pacman.update(this);

    // Atualizar fantasmas
    this.ghosts.forEach((ghost) => {
      ghost.update(this);
    });

    // Verificar colisões
    this.checkPelletCollision();
    this.checkGhostCollisions();

    // Verificar vitória
    if (this.pelletsRemaining <= 0) {
      this.gameState = GAME_STATES.VICTORY;
      this.showScreen("victory");
    }

    // Atualizar UI
    this.updateUI();
  }

  // Atualizar interface
  updateUI() {
    this.scoreElement.textContent = this.score;
    this.livesElement.textContent = this.lives;
  }

  // Renderizar jogo
  render() {
    // Limpar canvas
    this.ctx.fillStyle = "#000";
    this.ctx.fillRect(
      0,
      0,
      GAME_CONFIG.CANVAS_WIDTH,
      GAME_CONFIG.CANVAS_HEIGHT
    );

    // Renderizar labirinto
    this.renderMaze();

    // Renderizar entidades
    this.pacman.render(this.ctx);
    this.ghosts.forEach((ghost) => {
      ghost.render(this.ctx);
    });
  }

  // Renderizar labirinto
  renderMaze() {
    for (let y = 0; y < this.maze.length; y++) {
      for (let x = 0; x < this.maze[y].length; x++) {
        const tile = this.maze[y][x];
        const pixelX = x * GAME_CONFIG.TILE_SIZE;
        const pixelY = y * GAME_CONFIG.TILE_SIZE;

        switch (tile) {
          case 1: // Parede
            this.ctx.fillStyle = "#0000ff";
            this.ctx.fillRect(
              pixelX,
              pixelY,
              GAME_CONFIG.TILE_SIZE,
              GAME_CONFIG.TILE_SIZE
            );
            break;

          case 2: // Pellet
            this.ctx.fillStyle = "#ffff00";
            this.ctx.beginPath();
            this.ctx.arc(
              pixelX + GAME_CONFIG.TILE_SIZE / 2,
              pixelY + GAME_CONFIG.TILE_SIZE / 2,
              3,
              0,
              Math.PI * 2
            );
            this.ctx.fill();
            break;

          case 3: // Power pellet
            this.ctx.fillStyle = "#ffff00";
            this.ctx.beginPath();
            this.ctx.arc(
              pixelX + GAME_CONFIG.TILE_SIZE / 2,
              pixelY + GAME_CONFIG.TILE_SIZE / 2,
              8,
              0,
              Math.PI * 2
            );
            this.ctx.fill();
            break;
        }
      }
    }
  }

  // Loop principal do jogo
  gameLoop() {
    const now = performance.now();
    const deltaTime = now - (this.lastTime || now);
    this.lastTime = now;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(() => this.gameLoop());
  }
}

// Classe Pac-Man
class Pacman {
  constructor(x, y) {
    this.startX = x;
    this.startY = y;
    this.reset(x, y);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.direction = { x: 0, y: 0 };
    this.nextDirection = { x: 0, y: 0 };
    this.mouthAngle = 0;
    this.mouthDirection = 1;
  }

  setDirection(newDirection) {
    this.nextDirection = { x: newDirection.x, y: newDirection.y };
  }

  update(game) {
    // Verificar se pode mudar de direção
    const nextX = this.x + this.nextDirection.x * GAME_CONFIG.PACMAN_SPEED;
    const nextY = this.y + this.nextDirection.y * GAME_CONFIG.PACMAN_SPEED;

    if (!game.isWall(nextX, nextY)) {
      this.direction = { ...this.nextDirection };
    }

    // Mover na direção atual
    const newX = this.x + this.direction.x * GAME_CONFIG.PACMAN_SPEED;
    const newY = this.y + this.direction.y * GAME_CONFIG.PACMAN_SPEED;

    if (!game.isWall(newX, newY)) {
      this.x = newX;
      this.y = newY;
    }

    // Wrap around nas bordas
    if (this.x < 0) this.x = GAME_CONFIG.CANVAS_WIDTH;
    if (this.x > GAME_CONFIG.CANVAS_WIDTH) this.x = 0;

    // Animar boca
    this.mouthAngle += this.mouthDirection * 0.3;
    if (this.mouthAngle > 0.8 || this.mouthAngle < 0) {
      this.mouthDirection *= -1;
    }
  }

  render(ctx) {
    ctx.save();

    // Posicionar e rotacionar baseado na direção
    ctx.translate(this.x, this.y);

    if (this.direction.x > 0) ctx.rotate(0); // Direita
    else if (this.direction.x < 0) ctx.rotate(Math.PI); // Esquerda
    else if (this.direction.y < 0) ctx.rotate(-Math.PI / 2); // Cima
    else if (this.direction.y > 0) ctx.rotate(Math.PI / 2); // Baixo

    // Desenhar Pac-Man
    ctx.fillStyle = "#ffff00";
    ctx.beginPath();
    ctx.arc(0, 0, 10, this.mouthAngle, 2 * Math.PI - this.mouthAngle);
    ctx.lineTo(0, 0);
    ctx.fill();

    ctx.restore();
  }
}

// Classe Fantasma
class Ghost {
  constructor(x, y, color) {
    this.startX = x;
    this.startY = y;
    this.color = color;
    this.reset(x, y);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.direction = { x: 1, y: 0 };
    this.isVulnerable = false;
    this.changeDirectionTimer = 0;
  }

  makeVulnerable() {
    this.isVulnerable = true;
  }

  makeNormal() {
    this.isVulnerable = false;
  }

  update(game) {
    // Mudar direção ocasionalmente ou quando bater numa parede
    this.changeDirectionTimer++;

    const newX = this.x + this.direction.x * GAME_CONFIG.GHOST_SPEED;
    const newY = this.y + this.direction.y * GAME_CONFIG.GHOST_SPEED;

    if (game.isWall(newX, newY) || this.changeDirectionTimer > 60) {
      this.changeDirection(game);
      this.changeDirectionTimer = 0;
    }

    // Mover
    const moveX = this.x + this.direction.x * GAME_CONFIG.GHOST_SPEED;
    const moveY = this.y + this.direction.y * GAME_CONFIG.GHOST_SPEED;

    if (!game.isWall(moveX, moveY)) {
      this.x = moveX;
      this.y = moveY;
    }

    // Wrap around nas bordas
    if (this.x < 0) this.x = GAME_CONFIG.CANVAS_WIDTH;
    if (this.x > GAME_CONFIG.CANVAS_WIDTH) this.x = 0;
  }

  changeDirection(game) {
    const directions = [
      { x: 0, y: -1 }, // Cima
      { x: 0, y: 1 }, // Baixo
      { x: -1, y: 0 }, // Esquerda
      { x: 1, y: 0 }, // Direita
    ];

    // Filtrar direções válidas
    const validDirections = directions.filter((dir) => {
      const testX = this.x + dir.x * GAME_CONFIG.GHOST_SPEED * 2;
      const testY = this.y + dir.y * GAME_CONFIG.GHOST_SPEED * 2;
      return !game.isWall(testX, testY);
    });

    if (validDirections.length > 0) {
      const randomDir =
        validDirections[Math.floor(Math.random() * validDirections.length)];
      this.direction = randomDir;
    }
  }

  render(ctx) {
    const color = this.isVulnerable ? "#0000ff" : this.color;

    // Corpo do fantasma
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(this.x, this.y - 5, 10, Math.PI, 0);
    ctx.rect(this.x - 10, this.y - 5, 20, 15);
    ctx.fill();

    // "Ondas" na parte inferior
    ctx.beginPath();
    ctx.moveTo(this.x - 10, this.y + 10);
    ctx.lineTo(this.x - 5, this.y + 5);
    ctx.lineTo(this.x, this.y + 10);
    ctx.lineTo(this.x + 5, this.y + 5);
    ctx.lineTo(this.x + 10, this.y + 10);
    ctx.lineTo(this.x + 10, this.y - 5);
    ctx.lineTo(this.x - 10, this.y - 5);
    ctx.closePath();
    ctx.fill();

    // Olhos
    ctx.fillStyle = "#fff";
    ctx.fillRect(this.x - 8, this.y - 8, 4, 6);
    ctx.fillRect(this.x + 4, this.y - 8, 4, 6);

    ctx.fillStyle = "#000";
    ctx.fillRect(this.x - 7, this.y - 7, 2, 3);
    ctx.fillRect(this.x + 5, this.y - 7, 2, 3);
  }
}

// Inicializar jogo quando a página carregar
window.addEventListener("load", () => {
  new PacManGame();
});

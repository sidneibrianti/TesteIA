// Configurações do jogo
const CELL_SIZE = 20;
const COLS = 28;
const ROWS = 31;
const CANVAS_WIDTH = CELL_SIZE * COLS;
const CANVAS_HEIGHT = CELL_SIZE * ROWS;

// Estados do jogo
const GAME_STATES = {
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "gameOver",
  VICTORY: "victory",
};

// Classe principal do jogo
class PacmanGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;

    this.score = 0;
    this.lives = 3;
    this.gameState = GAME_STATES.MENU;
    this.pellets = [];
    this.walls = [];
    this.ghosts = [];

    this.pacman = {
      x: CELL_SIZE * 14,
      y: CELL_SIZE * 23,
      direction: null,
      nextDirection: null,
      speed: 2,
      mouthOpen: true,
      mouthAngle: 0.2,
    };

    this.setupEventListeners();
    this.initializeGame();
    this.gameLoop();
  }

  // Inicialização do jogo
  initializeGame() {
    this.createMaze();
    this.createPellets();
    this.createGhosts();
    this.updateScore(0);
    this.updateLives(3);
  }

  // Criação do labirinto
  createMaze() {
    // Layout básico do labirinto (1 = parede, 0 = caminho)
    const mazeLayout = [
      [
        1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        1, 1, 1, 1,
      ],
      [
        1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 1,
      ],
      [
        1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1,
        1, 1, 0, 1,
      ],
      [
        1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1,
        1, 1, 0, 1,
      ],
      [
        1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 1,
      ],
      [
        1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1,
        1, 1, 0, 1,
      ],
      [
        1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0,
        0, 0, 0, 1,
      ],
      [
        1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1,
        1, 1, 1, 1,
      ],
      [
        1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1,
        1, 1, 1, 1,
      ],
      [
        1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1,
        1, 1, 1, 1,
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0,
      ],
      [
        1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1,
        1, 1, 1, 1,
      ],
      [
        1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1,
        1, 1, 1, 1,
      ],
      [
        1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1,
        1, 1, 1, 1,
      ],
      [
        1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 1,
      ],
      [
        1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 1, 1,
        1, 1, 0, 1,
      ],
      [
        1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1,
        0, 0, 0, 1,
      ],
      [
        1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1,
        0, 1, 1, 1,
      ],
      [
        1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 1,
      ],
      [
        1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1,
        1, 1, 0, 1,
      ],
      [
        1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 1,
      ],
      [
        1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        1, 1, 1, 1,
      ],
    ];

    this.walls = [];
    for (let row = 0; row < mazeLayout.length; row++) {
      for (let col = 0; col < mazeLayout[row].length; col++) {
        if (mazeLayout[row][col] === 1) {
          this.walls.push({
            x: col * CELL_SIZE,
            y: row * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
          });
        }
      }
    }
  }

  // Criação dos pellets
  createPellets() {
    this.pellets = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (!this.isWall(col * CELL_SIZE, row * CELL_SIZE)) {
          this.pellets.push({
            x: col * CELL_SIZE + CELL_SIZE / 2,
            y: row * CELL_SIZE + CELL_SIZE / 2,
            radius: 2,
          });
        }
      }
    }
  }

  // Criação dos fantasmas
  createGhosts() {
    const ghostColors = ["#ff0000", "#00ffff", "#ff69b4", "#ffa500"];
    this.ghosts = [];

    for (let i = 0; i < 4; i++) {
      this.ghosts.push({
        x: CELL_SIZE * (13 + i),
        y: CELL_SIZE * 11,
        direction: "left",
        speed: 1.5,
        color: ghostColors[i],
      });
    }
  }

  // Verifica se há parede em uma posição
  isWall(x, y) {
    return this.walls.some((wall) => {
      return (
        x >= wall.x &&
        x < wall.x + wall.width &&
        y >= wall.y &&
        y < wall.y + wall.height
      );
    });
  }

  // Atualização da pontuação
  updateScore(newScore) {
    this.score = newScore;
    document.getElementById("score").textContent = `Pontos: ${this.score}`;
  }

  // Atualização das vidas
  updateLives(newLives) {
    this.lives = newLives;
    document.getElementById("lives").textContent = `Vidas: ${this.lives}`;
  }

  // Configuração dos eventos de teclado
  setupEventListeners() {
    document.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();

      if (this.gameState === GAME_STATES.PLAYING) {
        switch (key) {
          case "a":
            this.pacman.nextDirection = "left";
            break;
          case "s":
            this.pacman.nextDirection = "right";
            break;
          case "p":
            this.pacman.nextDirection = "up";
            break;
          case "l":
            this.pacman.nextDirection = "down";
            break;
          case " ":
            this.pauseGame();
            break;
        }
      } else if (key === "enter") {
        this.startNewGame();
      } else if (this.gameState === GAME_STATES.PAUSED && key === " ") {
        this.resumeGame();
      }
    });
  }

  // Início de um novo jogo
  startNewGame() {
    this.gameState = GAME_STATES.PLAYING;
    this.score = 0;
    this.lives = 3;
    this.initializeGame();
    document.getElementById("instructions").classList.add("hidden");
    document.getElementById("game-over").classList.add("hidden");
    document.getElementById("victory").classList.add("hidden");
    document.getElementById("pause-screen").classList.add("hidden");
  }

  // Pausa do jogo
  pauseGame() {
    if (this.gameState === GAME_STATES.PLAYING) {
      this.gameState = GAME_STATES.PAUSED;
      document.getElementById("pause-screen").classList.remove("hidden");
    }
  }

  // Retomada do jogo
  resumeGame() {
    if (this.gameState === GAME_STATES.PAUSED) {
      this.gameState = GAME_STATES.PLAYING;
      document.getElementById("pause-screen").classList.add("hidden");
    }
  }

  // Loop principal do jogo
  gameLoop() {
    const loop = () => {
      this.update();
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // Atualização do estado do jogo
  update() {
    if (this.gameState !== GAME_STATES.PLAYING) return;

    this.updatePacman();
    this.updateGhosts();
    this.checkCollisions();

    // Verifica vitória (todos os pellets comidos)
    if (this.pellets.length === 0) {
      this.gameState = GAME_STATES.VICTORY;
      document.getElementById("victory").classList.remove("hidden");
    }
  }

  // Atualização da posição do Pac-Man
  updatePacman() {
    if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.nextDirection)) {
      this.pacman.direction = this.pacman.nextDirection;
    }

    if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.direction)) {
      switch (this.pacman.direction) {
        case "left":
          this.pacman.x -= this.pacman.speed;
          break;
        case "right":
          this.pacman.x += this.pacman.speed;
          break;
        case "up":
          this.pacman.y -= this.pacman.speed;
          break;
        case "down":
          this.pacman.y += this.pacman.speed;
          break;
      }
    }

    // Animação da boca
    this.pacman.mouthAngle = Math.abs(Math.sin(Date.now() * 0.1)) * 0.5;
  }

  // Verifica se é possível mover em uma direção
  canMove(x, y, direction) {
    if (!direction) return false;

    const nextX =
      x + (direction === "left" ? -1 : direction === "right" ? 1 : 0);
    const nextY = y + (direction === "up" ? -1 : direction === "down" ? 1 : 0);

    return !this.isWall(nextX, nextY);
  }

  // Atualização dos fantasmas
  updateGhosts() {
    this.ghosts.forEach((ghost) => {
      // Movimento aleatório simples
      if (
        Math.random() < 0.02 ||
        !this.canMove(ghost.x, ghost.y, ghost.direction)
      ) {
        const directions = ["left", "right", "up", "down"];
        ghost.direction =
          directions[Math.floor(Math.random() * directions.length)];
      }

      if (this.canMove(ghost.x, ghost.y, ghost.direction)) {
        switch (ghost.direction) {
          case "left":
            ghost.x -= ghost.speed;
            break;
          case "right":
            ghost.x += ghost.speed;
            break;
          case "up":
            ghost.y -= ghost.speed;
            break;
          case "down":
            ghost.y += ghost.speed;
            break;
        }
      }
    });
  }

  // Verificação de colisões
  checkCollisions() {
    // Colisão com pellets
    this.pellets = this.pellets.filter((pellet) => {
      const dx = this.pacman.x + CELL_SIZE / 2 - pellet.x;
      const dy = this.pacman.y + CELL_SIZE / 2 - pellet.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < CELL_SIZE / 2) {
        this.updateScore(this.score + 10);
        return false;
      }
      return true;
    });

    // Colisão com fantasmas
    this.ghosts.forEach((ghost) => {
      const dx = this.pacman.x - ghost.x;
      const dy = this.pacman.y - ghost.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < CELL_SIZE) {
        this.lives--;
        this.updateLives(this.lives);

        if (this.lives <= 0) {
          this.gameState = GAME_STATES.GAME_OVER;
          document.getElementById("game-over").classList.remove("hidden");
        } else {
          // Reseta posição do Pac-Man
          this.pacman.x = CELL_SIZE * 14;
          this.pacman.y = CELL_SIZE * 23;
          this.pacman.direction = null;
          this.pacman.nextDirection = null;
        }
      }
    });
  }

  // Renderização do jogo
  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Renderiza paredes
    this.ctx.fillStyle = "#2121de";
    this.walls.forEach((wall) => {
      this.ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    });

    // Renderiza pellets
    this.ctx.fillStyle = "#ffffff";
    this.pellets.forEach((pellet) => {
      this.ctx.beginPath();
      this.ctx.arc(pellet.x, pellet.y, pellet.radius, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Renderiza Pac-Man
    this.ctx.fillStyle = "#ffff00";
    this.ctx.beginPath();
    this.ctx.arc(
      this.pacman.x + CELL_SIZE / 2,
      this.pacman.y + CELL_SIZE / 2,
      CELL_SIZE / 2,
      this.pacman.mouthAngle,
      Math.PI * 2 - this.pacman.mouthAngle
    );
    this.ctx.lineTo(
      this.pacman.x + CELL_SIZE / 2,
      this.pacman.y + CELL_SIZE / 2
    );
    this.ctx.fill();

    // Renderiza fantasmas
    this.ghosts.forEach((ghost) => {
      this.ctx.fillStyle = ghost.color;
      this.ctx.beginPath();
      this.ctx.arc(
        ghost.x + CELL_SIZE / 2,
        ghost.y + CELL_SIZE / 2,
        CELL_SIZE / 2,
        0,
        Math.PI * 2
      );
      this.ctx.fill();
    });
  }
}

// Inicia o jogo quando a página carregar
window.onload = () => {
  new PacmanGame();
};

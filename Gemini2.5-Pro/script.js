// Espera o DOM carregar completamente antes de executar o script
document.addEventListener("DOMContentLoaded", () => {
  // --- ELEMENTOS DO DOM ---
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scoreElement = document.getElementById("score");
  const livesElement = document.getElementById("lives");
  const startScreen = document.getElementById("start-screen");
  const pauseScreen = document.getElementById("pause-screen");
  const gameOverScreen = document.getElementById("game-over-screen");
  const victoryScreen = document.getElementById("victory-screen");

  // --- CONFIGURAÇÕES DO JOGO ---
  const tileSize = 20; // Tamanho de cada "bloco" do labirinto
  let score = 0;
  let lives = 3;
  let isPaused = false;
  let isGameOver = true; // Começa como "game over" para mostrar a tela inicial
  let animationFrameId;

  // --- LABIRINTO ---
  // 0 = Vazio, 1 = Parede, 2 = Pellet, 3 = Power Pellet
  const map = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 3, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 3, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 2, 1, 1, 1, 0, 1, 0, 1, 1, 1, 2, 1, 1, 1, 1],
    [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
    [1, 1, 1, 1, 2, 1, 0, 1, 1, 0, 1, 1, 0, 1, 2, 1, 1, 1, 1],
    [2, 2, 2, 2, 2, 0, 0, 1, 0, 0, 0, 1, 0, 0, 2, 2, 2, 2, 2],
    [1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1],
    [0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0],
    [1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 2, 1],
    [1, 3, 2, 2, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 2, 2, 3, 1],
    [1, 1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 1, 1],
    [1, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];
  const mapWidth = map[0].length;
  const mapHeight = map.length;
  canvas.width = mapWidth * tileSize;
  canvas.height = mapHeight * tileSize;
  let totalPellets = 0;

  // --- JOGADOR (PAC-MAN) ---
  const player = {
    x: tileSize * 9,
    y: tileSize * 15,
    radius: tileSize / 2 - 2,
    speed: 2,
    dx: 0,
    dy: 0,
    mouthOpen: 0, // Controla a animação da boca
  };

  // --- FANTASMAS ---
  const ghosts = [];
  const ghostColors = ["#FF0000", "#FFB8FF", "#00FFFF"]; // Vermelho, Rosa, Ciano
  let powerPelletActive = false;
  let powerPelletTimer = 0;

  // --- FUNÇÕES DE INICIALIZAÇÃO E RESET ---

  /**
   * Inicializa ou reinicia o estado do jogo.
   */
  function init() {
    isGameOver = false;
    isPaused = false;
    score = 0;
    lives = 3;
    totalPellets = 0;
    powerPelletActive = false;
    powerPelletTimer = 0;

    // Conta o total de pellets no mapa
    map.forEach((row) => {
      row.forEach((tile) => {
        if (tile === 2) totalPellets++;
      });
    });

    updateUI();
    resetPlayerAndGhosts();
    hideOverlays();

    // Inicia o loop do jogo
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    gameLoop();
  }

  /**
   * Reseta a posição do jogador e dos fantasmas.
   */
  function resetPlayerAndGhosts() {
    // Posição inicial do jogador
    player.x = tileSize * 9.5;
    player.y = tileSize * 15.5;
    player.dx = 0;
    player.dy = 0;

    // Posições iniciais dos fantasmas
    ghosts.length = 0; // Limpa o array
    ghosts.push({
      x: tileSize * 9.5,
      y: tileSize * 9.5,
      color: ghostColors[0],
      dx: 0,
      dy: -1,
    });
    ghosts.push({
      x: tileSize * 8.5,
      y: tileSize * 9.5,
      color: ghostColors[1],
      dx: 1,
      dy: 0,
    });
    ghosts.push({
      x: tileSize * 10.5,
      y: tileSize * 9.5,
      color: ghostColors[2],
      dx: -1,
      dy: 0,
    });
  }

  // --- LÓGICA DE CONTROLE ---

  /**
   * Lida com os inputs do teclado.
   * @param {KeyboardEvent} e - O evento do teclado.
   */
  function handleKeydown(e) {
    const key = e.key.toLowerCase();

    if (isGameOver) {
      if (key === "enter") {
        init();
      }
      return;
    }

    if (key === " " || key === "spacebar") {
      togglePause();
      return;
    }
    if (key === "enter") {
      init();
      return;
    }

    if (isPaused) return;

    // Mapeamento de teclas (incluindo setas)
    switch (key) {
      case "p":
      case "arrowup":
        player.dy = -player.speed;
        player.dx = 0;
        break;
      case "l":
      case "arrowdown":
        player.dy = player.speed;
        player.dx = 0;
        break;
      case "a":
      case "arrowleft":
        player.dx = -player.speed;
        player.dy = 0;
        break;
      case "s":
      case "arrowright":
        player.dx = player.speed;
        player.dy = 0;
        break;
    }
  }

  /**
   * Alterna o estado de pausa do jogo.
   */
  function togglePause() {
    isPaused = !isPaused;
    pauseScreen.style.display = isPaused ? "flex" : "none";
    if (!isPaused) {
      gameLoop(); // Retoma o loop do jogo
    }
  }

  // --- LÓGICA DE ATUALIZAÇÃO (UPDATE) ---

  /**
   * O loop principal do jogo, chamado a cada frame.
   */
  function gameLoop() {
    if (isPaused || isGameOver) {
      return;
    }
    update();
    draw();
    animationFrameId = requestAnimationFrame(gameLoop);
  }

  /**
   * Atualiza o estado de todos os elementos do jogo.
   */
  function update() {
    updatePlayer();
    updateGhosts();
    checkCollisions();
    updatePowerPellet();
  }

  /**
   * Atualiza a posição do jogador e lida com colisões com paredes.
   */
  function updatePlayer() {
    const nextX = player.x + player.dx;
    const nextY = player.y + player.dy;

    if (!checkWallCollision(nextX, nextY, player.radius)) {
      player.x = nextX;
      player.y = nextY;
    }

    // Animação da boca
    player.mouthOpen += 0.05;
  }

  /**
   * Atualiza a posição dos fantasmas.
   */
  function updateGhosts() {
    ghosts.forEach((ghost) => {
      // Lógica de IA simples: tenta se mover na direção atual, se bater, escolhe uma nova.
      const nextX = ghost.x + ghost.dx;
      const nextY = ghost.y + ghost.dy;

      if (checkWallCollision(nextX, nextY, tileSize / 2 - 1)) {
        // Bateu na parede, escolhe uma nova direção aleatória
        const directions = [
          { dx: 1, dy: 0 },
          { dx: -1, dy: 0 },
          { dx: 0, dy: 1 },
          { dx: 0, dy: -1 },
        ];
        const newDir =
          directions[Math.floor(Math.random() * directions.length)];
        ghost.dx = newDir.dx;
        ghost.dy = newDir.dy;
      } else {
        ghost.x = nextX;
        ghost.y = nextY;
      }
    });
  }

  /**
   * Verifica se uma posição colide com uma parede.
   * @param {number} x - Posição X a ser verificada.
   * @param {number} y - Posição Y a ser verificada.
   * @param {number} radius - O raio do objeto para calcular os limites.
   * @returns {boolean} - True se houver colisão, false caso contrário.
   */
  function checkWallCollision(x, y, radius) {
    // Verifica os 4 cantos da hitbox do círculo
    const checks = [
      { x: x - radius, y: y - radius },
      { x: x + radius, y: y - radius },
      { x: x - radius, y: y + radius },
      { x: x + radius, y: y + radius },
    ];

    for (const check of checks) {
      const gridX = Math.floor(check.x / tileSize);
      const gridY = Math.floor(check.y / tileSize);
      if (map[gridY] && map[gridY][gridX] === 1) {
        return true; // Colisão
      }
    }
    return false;
  }

  /**
   * Verifica colisões entre jogador, pellets e fantasmas.
   */
  function checkCollisions() {
    // Colisão com Pellets
    const gridX = Math.floor(player.x / tileSize);
    const gridY = Math.floor(player.y / tileSize);

    if (map[gridY] && map[gridY][gridX] === 2) {
      // Pellet normal
      map[gridY][gridX] = 0; // Remove o pellet
      score += 10;
      totalPellets--;
      updateUI();
    } else if (map[gridY] && map[gridY][gridX] === 3) {
      // Power Pellet
      map[gridY][gridX] = 0;
      score += 50;
      activatePowerPellet();
      updateUI();
    }

    // Verifica condição de vitória
    if (totalPellets === 0) {
      winGame();
      return;
    }

    // Colisão com Fantasmas
    ghosts.forEach((ghost) => {
      const dist = Math.hypot(player.x - ghost.x, player.y - ghost.y);
      if (dist < player.radius + tileSize / 2) {
        if (powerPelletActive) {
          // Come o fantasma
          score += 200;
          updateUI();
          resetGhost(ghost);
        } else {
          // Perde uma vida
          loseLife();
        }
      }
    });
  }

  /**
   * Ativa o modo "Power Pellet".
   */
  function activatePowerPellet() {
    powerPelletActive = true;
    powerPelletTimer = 300; // 5 segundos (60fps * 5)
  }

  /**
   * Atualiza o timer do Power Pellet.
   */
  function updatePowerPellet() {
    if (powerPelletActive) {
      powerPelletTimer--;
      if (powerPelletTimer <= 0) {
        powerPelletActive = false;
      }
    }
  }

  /**
   * Reseta a posição de um fantasma comido.
   * @param {object} ghost - O fantasma a ser resetado.
   */
  function resetGhost(ghost) {
    ghost.x = tileSize * 9.5;
    ghost.y = tileSize * 9.5;
  }

  // --- LÓGICA DE ESTADO DO JOGO ---

  /**
   * Lida com a perda de uma vida.
   */
  function loseLife() {
    lives--;
    updateUI();
    if (lives <= 0) {
      endGame();
    } else {
      resetPlayerAndGhosts();
    }
  }

  /**
   * Termina o jogo (Game Over).
   */
  function endGame() {
    isGameOver = true;
    gameOverScreen.style.display = "flex";
    cancelAnimationFrame(animationFrameId);
  }

  /**
   * Lida com a vitória no jogo.
   */
  function winGame() {
    isGameOver = true;
    victoryScreen.style.display = "flex";
    cancelAnimationFrame(animationFrameId);
  }

  // --- FUNÇÕES DE RENDERIZAÇÃO (DRAW) ---

  /**
   * Limpa e desenha todos os elementos no canvas.
   */
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMap();
    drawPlayer();
    drawGhosts();
  }

  /**
   * Desenha o labirinto (paredes e pellets).
   */
  function drawMap() {
    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const tile = map[y][x];
        if (tile === 1) {
          // Parede
          ctx.fillStyle = "#0000FF"; // Azul
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        } else if (tile === 2) {
          // Pellet
          ctx.fillStyle = "#FFFFFF"; // Branco
          ctx.beginPath();
          ctx.arc(
            x * tileSize + tileSize / 2,
            y * tileSize + tileSize / 2,
            2,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else if (tile === 3) {
          // Power Pellet
          ctx.fillStyle = "#FFFF00"; // Amarelo
          ctx.beginPath();
          ctx.arc(
            x * tileSize + tileSize / 2,
            y * tileSize + tileSize / 2,
            5,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }
  }

  /**
   * Desenha o jogador (Pac-Man).
   */
  function drawPlayer() {
    const angle = Math.atan2(player.dy, player.dx);
    const mouthAngle = Math.abs(Math.sin(player.mouthOpen * Math.PI)) * 0.4; // Varia entre 0 e 0.4

    ctx.fillStyle = "#FFFF00"; // Amarelo
    ctx.beginPath();
    if (player.dx === 0 && player.dy === 0) {
      // Parado, desenha círculo completo
      ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    } else {
      // Movendo, desenha com boca
      ctx.arc(
        player.x,
        player.y,
        player.radius,
        angle + mouthAngle,
        angle - mouthAngle
      );
    }
    ctx.lineTo(player.x, player.y);
    ctx.fill();
  }

  /**
   * Desenha os fantasmas.
   */
  function drawGhosts() {
    ghosts.forEach((ghost) => {
      ctx.fillStyle = powerPelletActive ? "#0000AA" : ghost.color; // Azul se vulnerável
      ctx.beginPath();
      ctx.arc(ghost.x, ghost.y, tileSize / 2 - 1, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // --- FUNÇÕES DE UI ---

  /**
   * Atualiza os elementos da UI (pontos e vidas).
   */
  function updateUI() {
    scoreElement.textContent = score;
    livesElement.textContent = lives;
  }

  /**
   * Esconde todas as telas de overlay.
   */
  function hideOverlays() {
    startScreen.style.display = "none";
    pauseScreen.style.display = "none";
    gameOverScreen.style.display = "none";
    victoryScreen.style.display = "none";
  }

  // --- EVENT LISTENER ---
  window.addEventListener("keydown", handleKeydown);

  // --- INÍCIO ---
  // O jogo começa mostrando a tela inicial. O primeiro `init()` será chamado
  // quando o usuário pressionar Enter.
});

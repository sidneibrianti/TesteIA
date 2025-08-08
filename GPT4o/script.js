// Configuração inicial do jogo
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Dimensões do canvas
canvas.width = 600;
canvas.height = 400;

// Variáveis do jogo
let isPaused = false;
let score = 0;
let lives = 3;

// Função para desenhar o Pac-Man
function drawPacMan(x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 15, 0.2 * Math.PI, 1.8 * Math.PI); // Círculo com "boca"
  ctx.lineTo(x, y);
  ctx.fillStyle = "yellow";
  ctx.fill();
  ctx.closePath();
}

// Função para desenhar o labirinto
function drawMaze() {
  ctx.fillStyle = "blue";
  ctx.fillRect(50, 50, 500, 300); // Exemplo de parede
}

// Função principal de atualização
function updateGame() {
  if (isPaused) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawMaze();
  drawPacMan(100, 100); // Exemplo de posição inicial

  requestAnimationFrame(updateGame);
}

// Controle de teclado
document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === " ") {
    isPaused = !isPaused;
  } else if (key === "enter") {
    // Reiniciar o jogo
    score = 0;
    lives = 3;
    isPaused = false;
  }
});

// Iniciar o jogo
updateGame();

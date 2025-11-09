const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");
const statusDisplay = document.getElementById("status");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const keys = ["Q", "W", "E", "R"];
const colors = ["#ff0033", "#00aaff", "#00ff66", "#ffcc00"];
let targets = [];
let score = 0;
let lives = 3;
let spawnRate = 1500;
let gameRunning = true;

class Target {
  constructor(x, y, colorIndex) {
    this.x = x;
    this.y = y;
    this.colorIndex = colorIndex;
    this.alpha = 1;
    this.size = 35;
    this.life = 1800; // ms lifespan
    this.spawnTime = Date.now();
  }

  draw() {
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = colors[this.colorIndex];
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  update() {
    const elapsed = Date.now() - this.spawnTime;
    this.alpha = 1 - elapsed / this.life;
    if (elapsed > this.life) {
      loseLife();
      return false;
    }
    return true;
  }
}

function spawnTarget() {
  const x = Math.random() * (canvas.width - 100) + 50;
  const y = Math.random() * (canvas.height - 200) + 100;
  const colorIndex = Math.floor(Math.random() * colors.length);
  targets.push(new Target(x, y, colorIndex));
}

function loseLife() {
  lives--;
  statusDisplay.textContent = "Missed!";
  statusDisplay.style.color = "#ff004c";
  if (lives <= 0) gameOver();
}

function gameOver() {
  gameRunning = false;
  statusDisplay.textContent = `Game Over — Final Score: ${score}`;
  statusDisplay.style.color = "#ff004c";
}

function update() {
  if (!gameRunning) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  targets = targets.filter(t => {
    const alive = t.update();
    if (alive) t.draw();
    return alive;
  });

  scoreDisplay.textContent = `Score: ${score}  |  Lives: ${lives}`;
  requestAnimationFrame(update);
}

function handleInput(key) {
  if (!gameRunning) return;

  const index = keys.indexOf(key.toUpperCase());
  if (index === -1) return;

  const hit = targets.find(t => t.colorIndex === index);
  if (hit) {
    score += 10;
    targets = targets.filter(t => t !== hit);
    statusDisplay.textContent = "Nice!";
    statusDisplay.style.color = "#00ffaa";

    if (score % 50 === 0 && spawnRate > 600) {
      spawnRate -= 100; // speed up spawn
    }
  } else {
    loseLife();
  }
}

window.addEventListener("keydown", e => handleInput(e.key));

update();
spawnTarget();
setInterval(() => {
  if (gameRunning) spawnTarget();
}, spawnRate);

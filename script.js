
let gameStarted = false;
let gameOver = false;
let score = 0;
let highScore = 0;
let health = 100;
let playerX = window.innerWidth / 2;
let bullets = [];
let enemies = [];
let animationInterval;
let spawnInterval;


const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const finalScoreDisplay = document.getElementById('finalScore');
const healthFill = document.getElementById('healthFill');
const gameOverMessage = document.getElementById('gameOverMessage');


const shapeTypes = ['circle', 'square', 'triangle', 'diamond'];

const funnyMessages = [
  "Damn, do better bro",
  "So embarassing.",
  "BROOOO!!!, LOCK IN!!!",
  "I could do that in my sleep loser",
  "6 7 6 7 6 7 6 7 dumbass",
  "how can you lose like that?",
  "You lasted about as long as a goldfish's attention span.",
  "I've seen better reflexes from a sloth on sedatives.",
  "Did you close your eyes or something?",
  "Achievement Unlocked: Professional Loser!!!"
];


function createStars() {
  for (let i = 0; i < 100; i++) {
    const star = document.createElement('div');
    star.className = 'stars';
    star.style.left = Math.random() * window.innerWidth + 'px';
    star.style.top = Math.random() * window.innerHeight + 'px';
    star.style.animationDelay = Math.random() * 2 + 's';
    gameArea.appendChild(star);
  }
}
createStars();


gameArea.addEventListener('mousemove', (event) => {
  if (!gameStarted || gameOver) return;
  
  playerX = Math.max(30, Math.min(event.clientX, window.innerWidth - 30));
  player.style.left = (playerX - 30) + 'px';
});

// Click to shoot
gameArea.addEventListener('click', (event) => {
  if (!gameStarted || gameOver) return;
  shootBullet();
});


window.addEventListener('resize', () => {
  if (gameStarted && !gameOver) {
    playerX = Math.min(playerX, window.innerWidth - 30);
    player.style.left = (playerX - 30) + 'px';
  }
});


function startGame() {
  gameStarted = true;
  gameOver = false;
  score = 0;
  health = 100;
  

  bullets.forEach(bullet => bullet.element.remove());
  enemies.forEach(enemy => enemy.element.remove());
  bullets = [];
  enemies = [];

  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  

  player.style.display = 'block';
  player.style.left = (window.innerWidth / 2 - 30) + 'px';
  player.style.top = (window.innerHeight - 80) + 'px';


  scoreDisplay.textContent = '0';
  healthFill.style.width = '100%';
  healthFill.style.background = '#dc143c';

  spawnInterval = setInterval(spawnEnemy, 1000);
  animationInterval = setInterval(updateGame, 20);
}

function shootBullet() {
  const bullet = document.createElement('div');
  bullet.className = 'bullet';
  bullet.style.left = (playerX - 2) + 'px';
  bullet.style.top = (window.innerHeight - 95) + 'px';

  const bulletObject = {
    element: bullet,
    x: playerX,
    y: window.innerHeight - 95
  };

  bullets.push(bulletObject);
  gameArea.appendChild(bullet);
}

function spawnEnemy() {
  if (!gameStarted || gameOver) return;


  const enemy = document.createElement('div');
  enemy.className = 'enemy';

  const shapeType = shapeTypes[Math.floor(Math.random() * shapeTypes.length)];
  const size = 35 + Math.random() * 20;
  
  const shape = document.createElement('div');
  shape.className = 'shape ' + shapeType;
  
  if (shapeType !== 'triangle') {
    shape.style.width = size + 'px';
    shape.style.height = size + 'px';
  }
  
  enemy.appendChild(shape);
  enemy.style.left = Math.random() * (window.innerWidth - 60) + 'px';
  enemy.style.top = '-60px';

  const enemyObject = {
    element: enemy,
    x: parseFloat(enemy.style.left) + size / 2,
    y: -60,
    speed: 2 + Math.random() * 3,
    size: size
  };

  enemies.push(enemyObject);
  gameArea.appendChild(enemy);
}

function updateGame() {
  if (!gameStarted || gameOver) return;

  for (let i = bullets.length - 1; i >= 0; i--) {
    const bullet = bullets[i];
    bullet.y -= 12;
    bullet.element.style.top = bullet.y + 'px';

    if (bullet.y < 0) {
      bullet.element.remove();
      bullets.splice(i, 1);
    }
  }


  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    enemy.y += enemy.speed;
    enemy.element.style.top = enemy.y + 'px';

    if (enemy.y > window.innerHeight) {
      enemy.element.remove();
      enemies.splice(i, 1);
      takeDamage(10);
      continue;
    }

    for (let j = bullets.length - 1; j >= 0; j--) {
      const bullet = bullets[j];
      const distance = Math.sqrt(
        Math.pow(bullet.x - enemy.x, 2) + 
        Math.pow(bullet.y - enemy.y, 2)
      );

      if (distance < enemy.size) {
        createExplosion(enemy.x, enemy.y);
        enemy.element.remove();
        enemies.splice(i, 1);
        bullet.element.remove();
        bullets.splice(j, 1);
        
        score += 10;
        scoreDisplay.textContent = score;
        break;
      }
    }
  }
}

function createExplosion(x, y) {
  const explosion = document.createElement('div');
  explosion.className = 'explosion';
  explosion.style.left = (x - 25) + 'px';
  explosion.style.top = (y - 25) + 'px';
  gameArea.appendChild(explosion);

  setTimeout(() => explosion.remove(), 500);
}

function takeDamage(amount) {
  health -= amount;
  health = Math.max(0, health);
  healthFill.style.width = health + '%';

  if (health <= 30) {
    healthFill.style.background = '#8b0000';
  }

  if (health <= 0) {
    endGame();
  }
}

function endGame() {
  gameOver = true;
  gameStarted = false;
  
  clearInterval(spawnInterval);
  clearInterval(animationInterval);

  if (score > highScore) {
    highScore = score;
    highScoreDisplay.textContent = highScore;
  }

  const randomMessage = funnyMessages[Math.floor(Math.random() * funnyMessages.length)];
  gameOverMessage.textContent = randomMessage;

  finalScoreDisplay.textContent = score;
  gameOverScreen.classList.remove('hidden');
}
const gameArea = document.getElementById('gameArea');
const car = document.getElementById('car');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const progressEl = document.getElementById('progress');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const restartBtn = document.getElementById('restartBtn');

const lanePositions = [180, 360, 540];
let playerLane = 1;
let score = 0;
let lives = 3;
let homeProgress = 0;
let gameActive = false;
let lastTime = 0;
let spawnTimer = 0;
let items = [];
let animationFrameId = null;

function updateHud() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  progressEl.textContent = `${Math.round(homeProgress)}%`;
}

function setOverlay(title, text, buttonLabel) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  restartBtn.textContent = buttonLabel;
  overlay.classList.remove('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function resetGame() {
  score = 0;
  lives = 3;
  homeProgress = 0;
  playerLane = 1;
  spawnTimer = 0;
  items.forEach((item) => item.element.remove());
  items = [];
  updateCarPosition();
  updateHud();
}

function updateCarPosition() {
  car.style.left = `${lanePositions[playerLane] - 45}px`;
}

function spawnItem() {
  const lane = Math.floor(Math.random() * lanePositions.length);
  const roll = Math.random();
  let type = 'banana';

  if (roll < 0.55) {
    type = 'banana';
  } else if (roll < 0.85) {
    type = 'cone';
  } else {
    type = 'star';
  }

  const element = document.createElement('div');
  element.className = `item ${type}`;
  element.textContent = type === 'star' ? '⭐' : type === 'banana' ? '🍌' : '🚧';
  element.style.left = `${lanePositions[lane]}px`;
  element.style.top = `-30px`;
  gameArea.appendChild(element);

  items.push({
    element,
    type,
    lane,
    y: -30,
    speed: type === 'star' ? 220 : 240 + Math.random() * 80,
  });
}

function removeItem(item) {
  item.element.remove();
  items = items.filter((entry) => entry !== item);
}

function checkCollisions() {
  const carRect = car.getBoundingClientRect();
  const gameRect = gameArea.getBoundingClientRect();

  for (const item of items) {
    const itemRect = item.element.getBoundingClientRect();

    const isColliding =
      carRect.left < itemRect.right &&
      carRect.right > itemRect.left &&
      carRect.top < itemRect.bottom &&
      carRect.bottom > itemRect.top;

    if (!isColliding) {
      continue;
    }

    if (item.type === 'star') {
      score += 1;
      updateHud();
      removeItem(item);
    } else {
      lives -= 1;
      updateHud();
      removeItem(item);

      if (lives <= 0) {
        endGame(false);
        return;
      }
    }
  }
}

function updateItems(delta) {
  for (const item of [...items]) {
    item.y += item.speed * delta;
    item.element.style.top = `${item.y}px`;

    if (item.y > gameArea.clientHeight - 160) {
      removeItem(item);
    }
  }
}

function updateGame(delta) {
  homeProgress = Math.min(100, homeProgress + delta * 6.5);
  spawnTimer += delta;

  if (spawnTimer > 0.9) {
    spawnTimer = 0;
    spawnItem();
  }

  updateItems(delta);
  checkCollisions();
  updateHud();

  if (homeProgress >= 100) {
    endGame(true);
  }
}

function gameLoop(timestamp) {
  if (!gameActive) {
    return;
  }

  if (!lastTime) {
    lastTime = timestamp;
  }

  const delta = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  updateGame(delta);

  if (gameActive) {
    animationFrameId = window.requestAnimationFrame(gameLoop);
  }
}

function startGame() {
  resetGame();
  hideOverlay();
  gameActive = true;
  lastTime = 0;
  if (animationFrameId) {
    window.cancelAnimationFrame(animationFrameId);
  }
  animationFrameId = window.requestAnimationFrame(gameLoop);
}

function endGame(won) {
  gameActive = false;
  if (animationFrameId) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  if (won) {
    setOverlay('You Made It Home!', 'Your car reached the house safely. Great job!', 'Play Again');
  } else {
    setOverlay('Game Over', 'The road was too tough this time. Try again!', 'Try Again');
  }
}

function handleKeydown(event) {
  if (!gameActive && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'r') {
    return;
  }

  if (event.key === 'ArrowLeft') {
    playerLane = Math.max(0, playerLane - 1);
    updateCarPosition();
  } else if (event.key === 'ArrowRight') {
    playerLane = Math.min(lanePositions.length - 1, playerLane + 1);
    updateCarPosition();
  } else if (event.key === 'r' || event.key === 'R') {
    startGame();
  }
}

restartBtn.addEventListener('click', startGame);
document.addEventListener('keydown', handleKeydown);

setOverlay('Drive Home!', 'Use the left and right arrow keys to switch lanes. Collect stars, dodge banana peels and cones, and make it to your house.', 'Start Game');
updateHud();
updateCarPosition();

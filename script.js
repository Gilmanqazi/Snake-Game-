
const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");
const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

const blockHeight = 50;
const blockWidth = 50;

let highScore = localStorage.getItem("highScore") || 0
let score = 0;
let time = `00-00`;

highScoreElement.innerText = highScore;
timeElement.innerText=time;
highScoreElement.innerText = highScore

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId = null;
let timerIntervalId = null;
let direction = "down";
let snake = [{ x: 1, y: 3 }];
let food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };

const blocks = [];

// Create board grid
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

// Game render function
function render() {
  let head = null;

  // Food draw
  blocks[`${food.x}-${food.y}`].classList.add("food");

  // Movement
  if (direction === "left") head = { x: snake[0].x, y: snake[0].y - 1 };
  else if (direction === "right") head = { x: snake[0].x, y: snake[0].y + 1 };
  else if (direction === "up") head = { x: snake[0].x - 1, y: snake[0].y };
  else if (direction === "down") head = { x: snake[0].x + 1, y: snake[0].y };

  // Wall hit check
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    clearInterval(intervalId);
    intervalId = null;

    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
    return;
  }

  // Food eat check
  if (head.x === food.x && head.y === food.y) {
    blocks[`${food.x}-${food.y}`].classList.remove("food");
    food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };
    snake.unshift(head);
    score +=10
    scoreElement.innerText = score
   

    if(score > highScore){
      highScore = score;
      localStorage.setItem("highScore", highScore.toString())
    }
  } else {
    snake.forEach(seg => blocks[`${seg.x}-${seg.y}`].classList.remove("fill"));

    snake.unshift(head);
    snake.pop();


  }

  snake.forEach(seg => blocks[`${seg.x}-${seg.y}`].classList.add("fill"));
}

// Start Game
startButton.addEventListener("click", () => {
  modal.style.display = "none";
  startGameModal.style.display = "none";
  gameOverModal.style.display = "none";

  clearInterval(intervalId);
  intervalId = setInterval(render, 300);
  timerIntervalId = setInterval(() => {
    let [min,sec] = time.split("-") .map(Number)

    if(sec==59){
      min+=1;
      sec=0
    }else{sec+=1}

time = `${min}-${sec}`
timeElement.innerText = time;

  },1000);
});

// Restart Game
restartButton.addEventListener("click", () => {
  clearInterval(intervalId);
  intervalId = null;

  // Clear old snake + food
  blocks[`${food.x}-${food.y}`].classList.remove("food");
  snake.forEach(seg => blocks[`${seg.x}-${seg.y}`].classList.remove("fill"));
  score = 0;
  scoreElement.innerText = score; 
  time = `00-00`
  timeElement.innerText = time;

  // Reset values
  snake = [{ x: 1, y: 3 }];
  direction = "down";
  food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };

  // Hide modal
  modal.style.display = "none";
  startGameModal.style.display = "none";
  gameOverModal.style.display = "none";

  // Start again
  intervalId = setInterval(render, 300);
});



// Arrow key controls
addEventListener("keydown", event => {
  if (event.key === "ArrowUp" && direction !== "down") direction = "up";
  else if (event.key === "ArrowLeft" && direction !== "right") direction = "left";
  else if (event.key === "ArrowDown" && direction !== "up") direction = "down";
  else if (event.key === "ArrowRight" && direction !== "left") direction = "right";
});

let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

document.addEventListener("touchstart" ,function(e){
touchStartX = e.touches[0].clientX;
touchStartY = e.touches[0].clientY;
}, { passive: false });


document.addEventListener("touchmove", function (e) {
  // Prevent page from scrolling or refreshing
  e.preventDefault();
}, { passive: false });

document.addEventListener("touchend" ,function(e){
  touchEndX = e.changedTouches[0].clientX;
  touchEndY = e.changedTouches[0].clientY;
  handleSwipe();
  }, {passive: false})

  function handleSwipe(){
    const dx = touchEndX-touchStartX;
    const dy = touchEndY-touchStartY


 // Ignore tiny swipes
 if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;

 // Horizontal vs Vertical swipe check
 if (Math.abs(dx) > Math.abs(dy)) {
   // Left or Right
   if (dx > 0 && direction !== "left") direction = "right";
   else if (dx < 0 && direction !== "right") direction = "left";
 } else {
   // Up or Down (FIXED inversion)
   if (dy > 0 && direction !== "up") direction = "down";
   else if (dy < 0 && direction !== "down") direction = "up";
 }
}

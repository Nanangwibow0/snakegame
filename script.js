let canvas = document.getElementById("game");
let ctx = canvas.getContext("2d");

let box = 20;
let score = 0;

let snake = [{ x: 9 * box, y: 10 * box }];
let direction = "RIGHT";

let frogImage = new Image();
frogImage.src = "logo.jpg";

let food = {
  x: Math.floor(Math.random() * 19) * box,
  y: Math.floor(Math.random() * 19) * box,
};

document.addEventListener("keydown", directionHandler);

function directionHandler(event) {
  if (event.keyCode === 37 && direction !== "RIGHT") direction = "LEFT";
  else if (event.keyCode === 38 && direction !== "DOWN") direction = "UP";
  else if (event.keyCode === 39 && direction !== "LEFT") direction = "RIGHT";
  else if (event.keyCode === 40 && direction !== "UP") direction = "DOWN";
}

function draw() {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? "#00FF00" : "#006400";
    ctx.fillRect(snake[i].x, snake[i].y, box, box);
  }

  ctx.drawImage(frogImage, food.x, food.y, box, box);

  let snakeX = snake[0].x;
  let snakeY = snake[0].y;

  if (direction === "LEFT") snakeX -= box;
  if (direction === "UP") snakeY -= box;
  if (direction === "RIGHT") snakeX += box;
  if (direction === "DOWN") snakeY += box;

  // Menembus tembok
  if (snakeX < 0) snakeX = canvas.width - box;
  else if (snakeX >= canvas.width) snakeX = 0;
  if (snakeY < 0) snakeY = canvas.height - box;
  else if (snakeY >= canvas.height) snakeY = 0;

  if (snakeX === food.x && snakeY === food.y) {
    score++;
    food = {
      x: Math.floor(Math.random() * 19) * box,
      y: Math.floor(Math.random() * 19) * box,
    };
    document.getElementById("score").textContent = "Score: " + score;
    document.getElementById("mint").disabled = false;
  } else {
    snake.pop();
  }

  let newHead = { x: snakeX, y: snakeY };

  for (let i = 0; i < snake.length; i++) {
    if (snakeX === snake[i].x && snakeY === snake[i].y) clearInterval(game);
  }

  snake.unshift(newHead);
}

let game = setInterval(draw, 100);

// Web3 integration
let provider;
let signer;
let contract;

document.getElementById("connect").onclick = async () => {
  if (window.ethereum) {
    await ethereum.request({ method: "eth_requestAccounts" });
    provider = new ethers.providers.Web3Provider(window.ethereum);
    signer = provider.getSigner();

    contract = new ethers.Contract(
      "0xdCeBdb365A1E67587E86fe1B9485Ac2266f4160b", // Replace with your contract address
      [
        "function mintScore(uint256 _score) public"
      ],
      signer
    );

    document.getElementById("connect").textContent = "Connected";
  }
};

document.getElementById("mint").onclick = async () => {
  if (!contract || !signer) {
    alert("Connect wallet first!");
    return;
  }

  try {
    let tx = await contract.mintScore(score);
    await tx.wait();
    alert("Score minted successfully!");
    document.getElementById("mint").disabled = true;
  } catch (error) {
    console.error(error);
    alert("Mint failed.");
  }
};

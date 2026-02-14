const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");

let highScore = localStorage.getItem("matrixHigh") || 0;
highScoreEl.textContent = highScore;

let gameState = "start"; // start | playing | gameover

// PLAYER
let player = {
    x: 100,
    y: 300,
    width: 40,
    height: 40,
    velocityY: 0,
    gravity: 0.8,
    jumpPower: -15,
    grounded: true
};

// GAME DATA
let obstacles = [];
let particles = [];
let score = 0;
let speed = 6;

// CONTROLS
document.addEventListener("keydown", e => {
    if (e.code === "Space") {
        if (gameState === "start") {
            gameState = "playing";
        }

        if (player.grounded && gameState === "playing") {
            player.velocityY = player.jumpPower;
            player.grounded = false;

            // spawn particles
            for (let i = 0; i < 10; i++) {
                particles.push({
                    x: player.x,
                    y: player.y + player.height,
                    size: Math.random() * 5,
                    speedX: (Math.random() - 0.5) * 4,
                    speedY: Math.random() * -3
                });
            }
        }

        if (gameState === "gameover") {
            resetGame();
        }
    }
});

function spawnObstacle() {
    obstacles.push({
        x: canvas.width,
        y: 320,
        width: 30,
        height: 60
    });
}

setInterval(() => {
    if (gameState === "playing") spawnObstacle();
}, 1500);

function update() {
    if (gameState !== "playing") return;

    // PLAYER PHYSICS
    player.velocityY += player.gravity;
    player.y += player.velocityY;

    if (player.y >= 300) {
        player.y = 300;
        player.grounded = true;
    }

    // OBSTACLES
    obstacles.forEach(obs => {
        obs.x -= speed;

        // COLLISION
        if (
            player.x < obs.x + obs.width &&
            player.x + player.width > obs.x &&
            player.y < obs.y + obs.height &&
            player.y + player.height > obs.y
        ) {
            gameState = "gameover";
        }

        if (obs.x + obs.width < player.x) {
            score++;
            scoreEl.textContent = score;

            if (score > highScore) {
                highScore = score;
                localStorage.setItem("matrixHigh", highScore);
                highScoreEl.textContent = highScore;
            }
        }
    });

    obstacles = obstacles.filter(obs => obs.x > -50);

    // PARTICLES
    particles.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.size *= 0.95;
    });

    particles = particles.filter(p => p.size > 0.5);

    // SPEED INCREASE
    speed += 0.001;
}

function drawMatrixBackground() {
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#00ff88";
    for (let i = 0; i < 50; i++) {
        ctx.fillText(
            String.fromCharCode(0x30A0 + Math.random() * 96),
            Math.random() * canvas.width,
            Math.random() * canvas.height
        );
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawMatrixBackground();

    // GROUND
    ctx.fillStyle = "#003300";
    ctx.fillRect(0, 360, canvas.width, 40);

    // PLAYER
    ctx.fillStyle = "#00ff88";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // EYE GLOW
    ctx.fillStyle = "black";
    ctx.fillRect(player.x + 25, player.y + 10, 6, 6);

    // OBSTACLES
    ctx.fillStyle = "red";
    obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    });

    // PARTICLES
    ctx.fillStyle = "#00ff88";
    particles.forEach(p => {
        ctx.fillRect(p.x, p.y, p.size, p.size);
    });

    if (gameState === "start") {
        ctx.fillStyle = "#00ff88";
        ctx.font = "30px monospace";
        ctx.fillText("PRESS SPACE TO START", 200, 200);
    }

    if (gameState === "gameover") {
        ctx.fillStyle = "red";
        ctx.font = "40px monospace";
        ctx.fillText("GAME OVER", 300, 200);
        ctx.font = "20px monospace";
        ctx.fillText("Press SPACE to Restart", 280, 250);
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function resetGame() {
    obstacles = [];
    particles = [];
    score = 0;
    speed = 6;
    player.y = 300;
    gameState = "playing";
    scoreEl.textContent = score;
}

gameLoop();

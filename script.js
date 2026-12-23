/* Game Starter Kit — canvas Pong */
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const scorePlayerEl = document.getElementById('score-player');
  const scoreCpuEl = document.getElementById('score-cpu');
  const startBtn = document.getElementById('start-btn');
  const restartBtn = document.getElementById('restart-btn');

  const WIN_SCORE = 7;

  // Game state
  let state = 'menu'; // 'menu' | 'playing' | 'gameover'
  let scorePlayer = 0;
  let scoreCpu = 0;

  // Entities
  const paddle = { w: 10, h: 80, speed: 6 };
  const player = { x: 20, y: canvas.height / 2 - paddle.h / 2, dy: 0 };
  const cpu = { x: canvas.width - 30, y: canvas.height / 2 - paddle.h / 2, dy: 0 };
  const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 7, speed: 5 };

  const keys = {};

  window.addEventListener('keydown', (e) => { keys[e.key] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key] = false; });

  function resetBall(direction) {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    const angle = (Math.random() * Math.PI / 3) - Math.PI / 6; // -30..+30 deg
    ball.vx = direction * ball.speed * Math.cos(angle);
    ball.vy = ball.speed * Math.sin(angle);
  }

  function resetRound() {
    player.y = canvas.height / 2 - paddle.h / 2;
    cpu.y = canvas.height / 2 - paddle.h / 2;
    resetBall(1);
  }

  function startGame() {
    scorePlayer = 0;
    scoreCpu = 0;
    scorePlayerEl.textContent = '0';
    scoreCpuEl.textContent = '0';
    state = 'playing';
    startBtn.disabled = true;
    restartBtn.disabled = false;
    resetRound();
    requestAnimationFrame(loop);
  }

  function restartGame() {
    startGame();
  }

  function endGame(winner) {
    state = 'gameover';
    startBtn.disabled = false;
    restartBtn.disabled = true;
    draw();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(`${winner} wins!`, canvas.width / 2, canvas.height / 2 - 12);
    ctx.font = '18px system-ui';
    ctx.fillStyle = '#ccc';
    ctx.fillText('Press Start to play again', canvas.width / 2, canvas.height / 2 + 28);
    ctx.textAlign = 'start';
  }

  function update() {
    if (state !== 'playing') return;

    // Player paddle
    if (keys['ArrowUp'] || keys['w'] || keys['W']) player.dy = -paddle.speed;
    else if (keys['ArrowDown'] || keys['s'] || keys['S']) player.dy = paddle.speed;
    else player.dy = 0;
    player.y += player.dy;
    clamp(player);

    // CPU paddle (simple tracking AI)
    const cpuCenter = cpu.y + paddle.h / 2;
    if (ball.y < cpuCenter - 8) cpu.dy = -paddle.speed * 0.9;
    else if (ball.y > cpuCenter + 8) cpu.dy = paddle.speed * 0.9;
    else cpu.dy = 0;
    cpu.y += cpu.dy;
    clamp(cpu);

    // Ball
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Top/bottom walls
    if (ball.y - ball.r < 0) {
      ball.y = ball.r;
      ball.vy *= -1;
    }
    if (ball.y + ball.r > canvas.height) {
      ball.y = canvas.height - ball.r;
      ball.vy *= -1;
    }

    // Paddle collisions
    const playerRight = player.x + paddle.w;
    const cpuLeft = cpu.x;
    if (
      ball.vx < 0 &&
      ball.x - ball.r <= playerRight &&
      ball.x + ball.r >= player.x &&
      ball.y + ball.r >= player.y &&
      ball.y - ball.r <= player.y + paddle.h
    ) {
      ball.x = playerRight + ball.r;
      ball.vx *= -1.08;
      ball.vy += (ball.y - (player.y + paddle.h / 2)) * 0.15;
    } else if (
      ball.vx > 0 &&
      ball.x + ball.r >= cpuLeft &&
      ball.x - ball.r <= cpu.x + paddle.w &&
      ball.y + ball.r >= cpu.y &&
      ball.y - ball.r <= cpu.y + paddle.h
    ) {
      ball.x = cpuLeft - ball.r;
      ball.vx *= -1.08;
      ball.vy += (ball.y - (cpu.y + paddle.h / 2)) * 0.15;
    }

    // Scoring
    if (ball.x < 0) {
      scoreCpu++;
      scoreCpuEl.textContent = String(scoreCpu);
      if (scoreCpu >= WIN_SCORE) { endGame('CPU'); return; }
      resetBall(1);
    } else if (ball.x > canvas.width) {
      scorePlayer++;
      scorePlayerEl.textContent = String(scorePlayer);
      if (scorePlayer >= WIN_SCORE) { endGame('Player'); return; }
      resetBall(-1);
    }
  }

  function clamp(p) {
    if (p.y < 0) p.y = 0;
    if (p.y + paddle.h > canvas.height) p.y = canvas.height - paddle.h;
  }

  function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.closePath();
  }

  function drawNet() {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 14]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawNet();
    drawRect(player.x, player.y, paddle.w, paddle.h, '#66fcf1');
    drawRect(cpu.x, cpu.y, paddle.w, paddle.h, '#fca65a');
    drawBall();
  }

  function loop() {
    update();
    draw();
    if (state === 'playing') requestAnimationFrame(loop);
  }

  // Wiring
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', restartGame);

  // Initial paint
  draw();
  ctx.fillStyle = '#888';
  ctx.font = '20px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Press Start to play', canvas.width / 2, canvas.height / 2);
  ctx.textAlign = 'start';
})();

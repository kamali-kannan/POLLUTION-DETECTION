(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const statusText = document.getElementById("statusText");
  const fpsCounter = document.getElementById("fpsCounter");

  // UI elements
  const titleScreen = document.getElementById("titleScreen");
  const storylineScreen = document.getElementById("storylineScreen");
  const instructionsModal = document.getElementById("instructionsModal");
  const levelSelectModal = document.getElementById("levelSelectModal");
  const gameHud = document.getElementById("gameHud");
  const selectedLevelLabel = document.getElementById("selectedLevelLabel");
  const hudLevelText = document.getElementById("hudLevelText");

  const startGameBtn = document.getElementById("startGameBtn");
  const storyBackBtn = document.getElementById("storyBackBtn");
  const continueBtn = document.getElementById("continueBtn");
  const instructionsBtn = document.getElementById("instructionsBtn");
  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
  const closeLevelSelectBtn = document.getElementById("closeLevelSelectBtn");
  const completeLevelBtn = document.getElementById("completeLevelBtn");
  const backToTitleBtn = document.getElementById("backToTitleBtn");
  const levelCards = document.querySelectorAll(".level-card");

  if (!ctx) {
    statusText.textContent = "Status: Canvas 2D context unavailable.";
    return;
  }

  const LOGICAL_WIDTH = 900;
  const LOGICAL_HEIGHT = 540;
  const width = LOGICAL_WIDTH;
  const height = LOGICAL_HEIGHT;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Game state
  let screenState = "title"; // "title" | "storyline" | "playing"
  let selectedLevel = 1;
  let selectedLevelName = "Riverside Park";
  const TOTAL_LEVELS = 6;
  const STORAGE_KEY = "pollutionDetectiveMaxUnlocked";
  let maxUnlockedLevel = Math.max(
    1,
    Math.min(TOTAL_LEVELS, Number(localStorage.getItem(STORAGE_KEY)) || 1)
  );

  function syncLevelCards() {
    levelCards.forEach((card) => {
      const lvl = Number(card.dataset.level);
      const isUnlocked = lvl <= maxUnlockedLevel;
      card.disabled = !isUnlocked;
      card.classList.toggle("locked", !isUnlocked);
      const lockBadge = card.querySelector(".lock-badge");
      if (lockBadge) {
        lockBadge.classList.toggle("hidden", isUnlocked);
      }
    });
  }

  function unlockNextLevel(completedLevel) {
    if (completedLevel >= maxUnlockedLevel && maxUnlockedLevel < TOTAL_LEVELS) {
      maxUnlockedLevel = completedLevel + 1;
      localStorage.setItem(STORAGE_KEY, String(maxUnlockedLevel));
      syncLevelCards();
    }
  }

  syncLevelCards();

  // Keyboard input state
  const keys = new Set();
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      if (screenState === "playing") e.preventDefault();
    }
    keys.add(e.code);
  });
  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  // Environmental Detective character
  const player = {
    x: width / 2,
    y: 430,
    width: 36,
    height: 56,
    speed: 220,
    facing: 1, // 1 = right, -1 = left
    isMoving: false,
    animTime: 0,
  };

  const BOUNDS = {
    minX: 28,
    maxX: width - 28,
    minY: 340,
    maxY: height - 20,
  };
  const clouds = [
    { x: 110, y: 78, scale: 1.0, speed: 14 },
    { x: 420, y: 58, scale: 1.25, speed: 10 },
    { x: 740, y: 105, scale: 0.9, speed: 17 },
    { x: 960, y: 72, scale: 1.1, speed: 12 },
  ];

  const birds = Array.from({ length: 5 }, (_, i) => ({
    x: 160 + i * 150,
    y: 95 + (i % 3) * 28,
    speed: 28 + (i % 2) * 10,
    wingPhase: i * 1.3,
  }));

  const particles = Array.from({ length: 26 }, () => ({
    x: Math.random() * width,
    y: 220 + Math.random() * (height - 240),
    r: 1.8 + Math.random() * 2.8,
    vx: 8 + Math.random() * 14,
    vy: -6 - Math.random() * 10,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.45,
  }));

  const trees = [
    { x: 72, y: 392, size: 1.05, type: "pine" },
    { x: 124, y: 406, size: 0.9, type: "round" },
    { x: 205, y: 378, size: 0.78, type: "pine" },
    { x: 685, y: 382, size: 0.85, type: "pine" },
    { x: 748, y: 404, size: 1.0, type: "round" },
    { x: 822, y: 392, size: 1.15, type: "pine" },
    { x: 865, y: 416, size: 0.8, type: "round" },
  ];

  // UI Event Handlers
  startGameBtn.addEventListener("click", () => {
    screenState = "storyline";
    titleScreen.classList.add("hidden");
    storylineScreen.classList.remove("hidden");
    statusText.textContent = "Status: Storyline Briefing";
  });

  storyBackBtn.addEventListener("click", () => {
    screenState = "title";
    storylineScreen.classList.add("hidden");
    titleScreen.classList.remove("hidden");
    statusText.textContent = "Status: Title Screen";
  });

  continueBtn.addEventListener("click", () => {
    screenState = "playing";
    storylineScreen.classList.add("hidden");
    gameHud.classList.remove("hidden");
    hudLevelText.textContent = `Level ${selectedLevel} \u2014 ${selectedLevelName}`;
    statusText.textContent = `Status: Playing Level ${selectedLevel}`;
  });

  backToTitleBtn.addEventListener("click", () => {
    screenState = "title";
    gameHud.classList.add("hidden");
    titleScreen.classList.remove("hidden");
    statusText.textContent = "Status: Title Screen";
  });

  instructionsBtn.addEventListener("click", () => {
    instructionsModal.classList.remove("hidden");
  });

  closeInstructionsBtn.addEventListener("click", () => {
    instructionsModal.classList.add("hidden");
  });

  levelSelectBtn.addEventListener("click", () => {
    levelSelectModal.classList.remove("hidden");
  });

  closeLevelSelectBtn.addEventListener("click", () => {
    levelSelectModal.classList.add("hidden");
  });

  completeLevelBtn.addEventListener("click", () => {
    const justCompleted = selectedLevel;
    unlockNextLevel(justCompleted);

    if (justCompleted < TOTAL_LEVELS) {
      selectedLevel = justCompleted + 1;
      const nextCard = document.querySelector(`.level-card[data-level="${selectedLevel}"]`);
      if (nextCard) {
        selectedLevelName = nextCard.dataset.name;
        levelCards.forEach((c) => c.classList.remove("selected"));
        nextCard.classList.add("selected");
      }
      selectedLevelLabel.textContent = `Selected: Level ${selectedLevel} \u2014 ${selectedLevelName}`;
      hudLevelText.textContent = `Level ${selectedLevel} \u2014 ${selectedLevelName}`;
      statusText.textContent = `Status: Level ${justCompleted} Complete! Unlocked Level ${selectedLevel}`;
    } else {
      statusText.textContent = "Status: All 6 Levels Completed!";
    }
  });

  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      if (card.disabled) return;
      levelCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedLevel = Number(card.dataset.level);
      selectedLevelName = card.dataset.name;
      selectedLevelLabel.textContent = `Selected: Level ${selectedLevel} \u2014 ${selectedLevelName}`;
      levelSelectModal.classList.add("hidden");
    });
  });

  // Drawing helpers
  function drawSkyAndSun(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72);
    sky.addColorStop(0, "#1e6fa8");
    sky.addColorStop(0.5, "#59b5d9");
    sky.addColorStop(1, "#c9f2dc");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Sun glow
    const sunX = 720;
    const sunY = 120;
    const pulse = 1 + Math.sin(time * 1.4) * 0.04;
    const glow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 130 * pulse);
    glow.addColorStop(0, "rgba(255, 248, 196, 0.95)");
    glow.addColorStop(0.35, "rgba(255, 232, 138, 0.4)");
    glow.addColorStop(1, "rgba(255, 232, 138, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 130 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Sun disc
    ctx.fillStyle = "#fff4b8";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.arc(26, -8, 28, 0, Math.PI * 2);
    ctx.arc(54, 0, 22, 0, Math.PI * 2);
    ctx.arc(26, 8, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMountains() {
    // Distant mountain range
    ctx.fillStyle = "#4d8a9c";
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.lineTo(130, 215);
    ctx.lineTo(270, 300);
    ctx.lineTo(430, 195);
    ctx.lineTo(590, 290);
    ctx.lineTo(750, 205);
    ctx.lineTo(width, 285);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Snow caps
    ctx.fillStyle = "rgba(240, 250, 255, 0.72)";
    const peaks = [
      [130, 215, 34],
      [430, 195, 42],
      [750, 205, 36],
    ];
    for (const [px, py, size] of peaks) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - size, py + size * 0.9);
      ctx.lineTo(px - size * 0.3, py + size * 0.65);
      ctx.lineTo(px, py + size * 0.85);
      ctx.lineTo(px + size * 0.35, py + size * 0.6);
      ctx.lineTo(px + size, py + size * 0.9);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawHillsAndRiver(time) {
    // Far green hill
    ctx.fillStyle = "#2f8f6b";
    ctx.beginPath();
    ctx.moveTo(0, 355);
    ctx.quadraticCurveTo(220, 275, 470, 345);
    ctx.quadraticCurveTo(720, 410, width, 315);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Mid green hill
    ctx.fillStyle = "#237a57";
    ctx.beginPath();
    ctx.moveTo(0, 395);
    ctx.quadraticCurveTo(260, 330, 520, 385);
    ctx.quadraticCurveTo(740, 430, width, 365);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Winding sparkling river
    const riverGrad = ctx.createLinearGradient(350, 360, 520, height);
    riverGrad.addColorStop(0, "#38bdf8");
    riverGrad.addColorStop(0.5, "#0ea5e9");
    riverGrad.addColorStop(1, "#0369a1");
    ctx.fillStyle = riverGrad;
    ctx.beginPath();
    ctx.moveTo(430, 362);
    ctx.bezierCurveTo(380, 415, 530, 460, 310, height);
    ctx.lineTo(540, height);
    ctx.bezierCurveTo(640, 460, 440, 415, 475, 362);
    ctx.closePath();
    ctx.fill();

    // River shimmer ripples
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = 390 + i * 26;
      const offset = Math.sin(time * 2.2 + i) * 14;
      const rx = 435 + i * 6 + offset;
      ctx.beginPath();
      ctx.moveTo(rx - 18, y);
      ctx.lineTo(rx + 18, y);
      ctx.stroke();
    }

    // Foreground meadow banks
    ctx.fillStyle = "#1b6547";
    ctx.beginPath();
    ctx.moveTo(0, 425);
    ctx.quadraticCurveTo(180, 405, 340, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, 415);
    ctx.quadraticCurveTo(720, 405, 560, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  function drawTree(x, y, size, type) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);

    // Trunk
    ctx.fillStyle = "#5c3d2e";
    ctx.fillRect(-5, -18, 10, 26);

    if (type === "pine") {
      ctx.fillStyle = "#14532d";
      ctx.beginPath();
      ctx.moveTo(0, -78);
      ctx.lineTo(-26, -34);
      ctx.lineTo(26, -34);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(-30, -14);
      ctx.lineTo(30, -14);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.arc(0, -34, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(-8, -40, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBirds(time) {
    ctx.strokeStyle = "rgba(25, 45, 55, 0.7)";
    ctx.lineWidth = 2;
    for (const b of birds) {
      const flap = Math.sin(time * 6 + b.wingPhase) * 6;
      ctx.beginPath();
      ctx.moveTo(b.x - 10, b.y + flap);
      ctx.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y);
      ctx.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 10, b.y + flap);
      ctx.stroke();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 255, 224, ${p.alpha})`;
      ctx.fill();
    }
  }

  function updatePlayer(dt) {
    let dx = 0;
    let dy = 0;

    if (keys.has("ArrowLeft") || keys.has("KeyA")) dx -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) dx += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) dy -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) dy += 1;

    player.isMoving = dx !== 0 || dy !== 0;

    if (player.isMoving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      if (dx !== 0) {
        player.facing = dx > 0 ? 1 : -1;
      }

      player.x += dx * player.speed * dt;
      player.y += dy * player.speed * dt;
      player.animTime += dt * 10;
    } else {
      player.animTime += dt * 2.5;
    }

    // Clamp to movement boundaries
    player.x = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, player.x));
    player.y = Math.max(BOUNDS.minY, Math.min(BOUNDS.maxY, player.y));
  }

  function update(dt) {
    for (const c of clouds) {
      c.x += c.speed * dt;
      if (c.x - 80 > width) c.x = -120;
    }

    for (const b of birds) {
      b.x += b.speed * dt;
      if (b.x - 20 > width) b.x = -30;
    }

    for (const p of particles) {
      p.sway += dt * 1.5;
      p.x += (p.vx + Math.sin(p.sway) * 8) * dt;
      p.y += p.vy * dt;
      if (p.x > width + 10) p.x = -10;
      if (p.y < 180) p.y = height + 10;
    }

    if (screenState === "playing") {
      updatePlayer(dt);
    }
  }

  function drawPlayer() {
    const walkSwing = player.isMoving ? Math.sin(player.animTime) * 7 : 0;
    const bob = player.isMoving
      ? Math.abs(Math.sin(player.animTime)) * 3
      : Math.sin(player.animTime) * 1.2;

    ctx.save();
    ctx.translate(player.x, player.y - bob);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, bob + 2, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(player.facing, 1);

    // Legs
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-5, -14);
    ctx.lineTo(-5 + walkSwing, 0);
    ctx.moveTo(5, -14);
    ctx.lineTo(5 - walkSwing, 0);
    ctx.stroke();

    // Eco-detective trench coat
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(12, -36);
    ctx.lineTo(15, -12);
    ctx.lineTo(-15, -12);
    ctx.closePath();
    ctx.fill();

    // Coat belt
    ctx.fillStyle = "#14532d";
    ctx.fillRect(-13, -24, 26, 4);

    // Head
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -45, 10, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(4, -46, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Detective hat
    ctx.fillStyle = "#064e3b";
    ctx.fillRect(-14, -54, 28, 4);
    ctx.beginPath();
    ctx.roundRect(-9, -63, 18, 10, 3);
    ctx.fill();

    // Magnifying glass in hand
    const armSwing = player.isMoving ? -walkSwing * 0.6 : 0;
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -28);
    ctx.lineTo(18, -22 + armSwing);
    ctx.stroke();

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2.5;
    ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
    ctx.beginPath();
    ctx.arc(21, -20 + armSwing, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function render(time) {
    drawSkyAndSun(time);

    for (const c of clouds) {
      drawCloud(c.x, c.y, c.scale);
    }

    drawBirds(time);
    drawMountains();
    drawHillsAndRiver(time);

    for (const t of trees) {
      drawTree(t.x, t.y, t.size, t.type);
    }

    drawParticles();

    if (screenState === "playing") {
      drawPlayer();
    }
  }

  let lastTime = performance.now();
  let frameCount = 0;
  let fpsTimer = 0;

  function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    frameCount += 1;
    fpsTimer += dt;
    if (fpsTimer >= 0.5) {
      fpsCounter.textContent = `FPS: ${Math.round(frameCount / fpsTimer)}`;
      frameCount = 0;
      fpsTimer = 0;
    }

    update(dt);
    render(now / 1000);
    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
})();

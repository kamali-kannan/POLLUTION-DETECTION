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
  const energyFill = document.getElementById("energyFill");
  const healthFill = document.getElementById("healthFill");
  const timerDisplay = document.getElementById("timerDisplay");
  const scoreDisplay = document.getElementById("scoreDisplay");
  const cluesCounter = document.getElementById("cluesCounter");
  const completeStars = document.getElementById("completeStars");
  const completeScore = document.getElementById("completeScore");
  const pauseModal = document.getElementById("pauseModal");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const pauseTitleBtn = document.getElementById("pauseTitleBtn");
  const restartConfirmModal = document.getElementById("restartConfirmModal");
  const confirmRestartBtn = document.getElementById("confirmRestartBtn");
  const cancelRestartBtn = document.getElementById("cancelRestartBtn");
  const loseModal = document.getElementById("loseModal");
  const loseTitle = document.getElementById("loseTitle");
  const loseSummary = document.getElementById("loseSummary");
  const loseStats = document.getElementById("loseStats");
  const retryLevelBtn = document.getElementById("retryLevelBtn");
  const loseTitleBtn = document.getElementById("loseTitleBtn");
  const completeCard = document.getElementById("completeCard");
  const completeBadge = document.getElementById("completeBadge");
  const investigationModal = document.getElementById("investigationModal");
  const invTitle = document.getElementById("invTitle");
  const invDesc = document.getElementById("invDesc");
  const invFeedback = document.getElementById("invFeedback");
  const closeInvBtn = document.getElementById("closeInvBtn");
  const invChoices = document.querySelectorAll(".inv-choice");
  const tutorialBanner = document.getElementById("tutorialBanner");
  const tutorialStepBadge = document.getElementById("tutorialStepBadge");
  const tutorialText = document.getElementById("tutorialText");
  const levelCompleteModal = document.getElementById("levelCompleteModal");
  const completeTitle = document.getElementById("completeTitle");
  const completeSummary = document.getElementById("completeSummary");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const completeTitleBtn = document.getElementById("completeTitleBtn");

  const startGameBtn = document.getElementById("startGameBtn");
  const storyBackBtn = document.getElementById("storyBackBtn");
  const continueBtn = document.getElementById("continueBtn");
  const instructionsBtn = document.getElementById("instructionsBtn");
  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
  const closeLevelSelectBtn = document.getElementById("closeLevelSelectBtn");
  const completeLevelBtn = document.getElementById("completeLevelBtn");
  const backToTitleBtn = document.getElementById("backToTitleBtn");
  const muteBtn = document.getElementById("muteBtn");
  const volumeSlider = document.getElementById("volumeSlider");
  const levelCards = document.querySelectorAll(".level-card");

  // Web Audio API Sound & Music Engine
  let audioCtx = null;
  let masterGain = null;
  let isMuted = false;
  let masterVolume = 0.5;
  let musicInterval = null;
  let scanSoundCooldown = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = isMuted ? 0 : masterVolume;
      masterGain.connect(audioCtx.destination);
      startBackgroundMusic();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playTone(freq, duration, type = "sine", vol = 0.2) {
    if (!audioCtx || !masterGain || isMuted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  function playButtonSound() {
    ensureAudio();
    playTone(520, 0.08, "triangle", 0.18);
  }

  function playScanSound() {
    ensureAudio();
    playTone(760, 0.12, "sine", 0.12);
  }

  function playWarningSound() {
    ensureAudio();
    playTone(210, 0.22, "sawtooth", 0.22);
  }

  function startBackgroundMusic() {
    if (musicInterval) return;
    const notes = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];
    let idx = 0;
    musicInterval = setInterval(() => {
      if (screenState === "playing" && !isPaused && !isGameOver && !isMuted) {
        playTone(notes[idx % notes.length], 0.45, "sine", 0.06);
      }
      idx += 1;
    }, 520);
  }

  muteBtn.addEventListener("click", () => {
    ensureAudio();
    isMuted = !isMuted;
    muteBtn.innerHTML = isMuted ? "&#128263;" : "&#128266;";
    if (masterGain) masterGain.gain.value = isMuted ? 0 : masterVolume;
  });

  volumeSlider.addEventListener("input", () => {
    ensureAudio();
    masterVolume = Number(volumeSlider.value);
    if (masterGain && !isMuted) masterGain.gain.value = masterVolume;
  });

  document.querySelectorAll("button").forEach((btn) => {
    if (btn.id !== "muteBtn") {
      btn.addEventListener("click", playButtonSound);
    }
  });

  // Burst particle effects
  const burstParticles = [];

  function spawnBurst(x, y, color = "#6ee7b7") {
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14;
      const speed = 40 + Math.random() * 70;
      burstParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.7,
        maxLife: 0.7,
        color,
      });
    }
  }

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

  // Level-specific map layouts (Levels 1-6)
  const LEVEL_MAPS = {
    1: {
      name: "Riverside Park",
      skyTop: "#1e6fa8",
      skyMid: "#59b5d9",
      skyBot: "#c9f2dc",
      ground: "#1b6547",
      riverX: 430,
      roads: [{ x: 0, y: 455, w: 900, h: 34 }],
      factories: [{ x: 730, y: 280, w: 90, h: 75 }],
      trees: [
        { x: 72, y: 392, size: 1.05, type: "pine" },
        { x: 140, y: 410, size: 0.9, type: "round" },
        { x: 245, y: 378, size: 0.85, type: "pine" },
        { x: 640, y: 388, size: 0.95, type: "round" },
      ],
      suspectSpots: [
        { x: 445, y: 420, label: "Riverside Drainage Pipe", type: "water" },
      ],
      trails: [
        { from: { x: 750, y: 340 }, to: { x: 445, y: 420 }, type: "water" },
      ],
    },
    2: {
      name: "Industrial Harbor",
      skyTop: "#2c5364",
      skyMid: "#4b798c",
      skyBot: "#b8d4d8",
      ground: "#374151",
      riverX: 520,
      roads: [
        { x: 0, y: 410, w: 900, h: 38 },
        { x: 210, y: 340, w: 40, h: 200 },
      ],
      factories: [
        { x: 90, y: 265, w: 110, h: 90 },
        { x: 270, y: 275, w: 95, h: 80 },
      ],
      trees: [
        { x: 740, y: 390, size: 0.9, type: "pine" },
        { x: 815, y: 402, size: 0.85, type: "round" },
      ],
      suspectSpots: [
        { x: 145, y: 380, label: "Harmless Steam Vent", type: "air", isDecoy: true },
        { x: 320, y: 375, label: "Old Rusty Anchor", type: "land", isDecoy: true },
        { x: 540, y: 465, label: "Harbor Fuel Leak", type: "water", isMain: true },
      ],
      trails: [
        { from: { x: 315, y: 275 }, to: { x: 145, y: 380 }, type: "air" },
        { from: { x: 145, y: 320 }, to: { x: 320, y: 375 }, type: "land" },
        { from: { x: 145, y: 380 }, to: { x: 540, y: 465 }, type: "water" },
        { from: { x: 320, y: 375 }, to: { x: 540, y: 465 }, type: "water" },
      ],
    },
    3: {
      name: "Hidden Dumping Ground",
      skyTop: "#134e4a",
      skyMid: "#2d6a4f",
      skyBot: "#b7e4c7",
      ground: "#1b4332",
      riverX: 730,
      roads: [
        { x: 0, y: 465, w: 900, h: 28 },
      ],
      factories: [],
      trees: [
        { x: 55, y: 380, size: 1.15, type: "pine" },
        { x: 115, y: 410, size: 1.0, type: "round" },
        { x: 185, y: 375, size: 1.1, type: "pine" },
        { x: 265, y: 395, size: 0.9, type: "round" },
        { x: 350, y: 372, size: 1.2, type: "pine" },
        { x: 445, y: 388, size: 0.95, type: "round" },
        { x: 535, y: 376, size: 1.1, type: "pine" },
        { x: 620, y: 405, size: 0.9, type: "round" },
        { x: 835, y: 385, size: 1.15, type: "pine" },
      ],
      suspectSpots: [
        { x: 155, y: 435, label: "Contaminated Soil Patch", type: "land" },
        { x: 410, y: 420, label: "Buried Chemical Drums", type: "land" },
        { x: 615, y: 445, label: "Fallen Mossy Log", type: "land", isDecoy: true },
      ],
      trails: [
        { from: { x: 155, y: 435 }, to: { x: 410, y: 420 }, type: "land" },
        { from: { x: 410, y: 420 }, to: { x: 730, y: 440 }, type: "water" },
      ],
    },
    4: {
      name: "Toxic City",
      skyTop: "#27272a",
      skyMid: "#52525b",
      skyBot: "#a1a1aa",
      ground: "#1f2937",
      riverX: 760,
      roads: [
        { x: 0, y: 405, w: 900, h: 40 },
        { x: 0, y: 485, w: 900, h: 36 },
      ],
      factories: [
        { x: 110, y: 255, w: 120, h: 95 },
        { x: 520, y: 260, w: 125, h: 95 },
      ],
      trees: [
        { x: 355, y: 382, size: 0.75, type: "round" },
      ],
      vehicles: [
        { x: 120, y: 416, speed: 95, color: "#ef4444" },
        { x: 540, y: 494, speed: -115, color: "#f59e0b" },
        { x: 760, y: 416, speed: 80, color: "#3b82f6" },
      ],
      suspectSpots: [
        { x: 170, y: 375, label: "Factory Smokestack", type: "air" },
        { x: 480, y: 435, label: "Diesel Truck Exhaust", type: "air" },
        { x: 640, y: 470, label: "Steam Manhole", type: "air", isDecoy: true },
      ],
      trails: [
        { from: { x: 170, y: 255 }, to: { x: 170, y: 375 }, type: "air" },
        { from: { x: 580, y: 260 }, to: { x: 480, y: 435 }, type: "air" },
      ],
    },
    5: {
      name: "Contaminated River",
      skyTop: "#1e3a5f",
      skyMid: "#3b6978",
      skyBot: "#a7f3d0",
      ground: "#1e3a2f",
      riverX: 430,
      roads: [
        { x: 0, y: 465, w: 900, h: 30 },
      ],
      factories: [
        { x: 110, y: 265, w: 110, h: 90 },
        { x: 670, y: 265, w: 110, h: 90 },
      ],
      trees: [
        { x: 60, y: 390, size: 0.9, type: "pine" },
        { x: 830, y: 395, size: 0.9, type: "round" },
      ],
      suspectSpots: [
        { x: 355, y: 390, label: "North Pipe Discharge", type: "water" },
        { x: 525, y: 455, label: "South Chemical Outfall", type: "water" },
        { x: 435, y: 425, label: "Mossy Riverbank", type: "water", isDecoy: true },
      ],
      trails: [
        { from: { x: 220, y: 340 }, to: { x: 355, y: 390 }, type: "water" },
        { from: { x: 670, y: 340 }, to: { x: 525, y: 455 }, type: "water" },
      ],
    },
    6: {
      name: "Ultimate Mystery",
      skyTop: "#0f172a",
      skyMid: "#1e3a5f",
      skyBot: "#6ee7b7",
      ground: "#1b4332",
      riverX: 450,
      roads: [{ x: 0, y: 470, w: 900, h: 32 }],
      factories: [
        { x: 95, y: 260, w: 115, h: 92 },
        { x: 690, y: 260, w: 115, h: 92 },
      ],
      trees: [
        { x: 52, y: 390, size: 1.0, type: "pine" },
        { x: 255, y: 382, size: 0.9, type: "round" },
        { x: 335, y: 398, size: 0.85, type: "pine" },
        { x: 615, y: 386, size: 0.95, type: "round" },
        { x: 840, y: 392, size: 1.05, type: "pine" },
      ],
      vehicles: [
        { x: 180, y: 478, speed: 105, color: "#ef4444" },
      ],
      suspectSpots: [
        { x: 155, y: 385, label: "Smokestack Plume", type: "air" },
        { x: 455, y: 415, label: "Toxic River Outfall", type: "water" },
        { x: 745, y: 440, label: "Buried Drum Site", type: "land" },
        { x: 310, y: 445, label: "Harmless Fog Bank", type: "air", isDecoy: true },
      ],
      trails: [
        { from: { x: 152, y: 260 }, to: { x: 155, y: 385 }, type: "air" },
        { from: { x: 155, y: 385 }, to: { x: 455, y: 415 }, type: "water" },
        { from: { x: 745, y: 350 }, to: { x: 745, y: 440 }, type: "land" },
        { from: { x: 745, y: 440 }, to: { x: 310, y: 445 }, type: "air" },
      ],
    },
  };

  function getActiveMap() {
    return LEVEL_MAPS[selectedLevel] || LEVEL_MAPS[1];
  }

  const LEVEL_TIME_LIMITS = {
    1: 60,
    2: 75,
    3: 80,
    4: 85,
    5: 90,
    6: 110,
  };

  let timeRemaining = 60;
  let score = 0;
  let isPaused = false;
  let isGameOver = false;

  // Keyboard input state
  const keys = new Set();
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      if (screenState === "playing") e.preventDefault();
    }
    if ((e.code === "KeyP" || e.code === "Escape") && screenState === "playing" && !isGameOver) {
      togglePause();
    }
    if (
      e.code === "KeyE" &&
      screenState === "playing" &&
      !isPaused &&
      !isGameOver &&
      investigationModal.classList.contains("hidden")
    ) {
      tryInvestigateNearby();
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
    health: 100,
    maxHealth: 100,
    invulnTimer: 0,
  };

  // Contaminated zones & moving environmental hazards
  const contaminatedZones = [
    { x: 240, y: 455, r: 34 },
    { x: 640, y: 410, r: 32 },
  ];

  const movingHazards = [
    { x: 180, y: 390, r: 16, vx: 85, vy: 0 },
    { x: 700, y: 485, r: 16, vx: -95, vy: 0 },
  ];

  const BOUNDS = {
    minX: 28,
    maxX: width - 28,
    minY: 340,
    maxY: height - 20,
  };

  // Scanner mechanic state
  const scanner = {
    active: false,
    radius: 130,
    energy: 100,
    maxEnergy: 100,
    drainRate: 28,
    rechargeRate: 16,
    pulsePhase: 0,
  };

  function updateTutorial() {
    if (screenState !== "playing" || selectedLevel !== 1) {
      tutorialBanner.classList.add("hidden");
      return;
    }

    const spot = getActiveMap().suspectSpots[0];
    if (!spot || spot.investigated) {
      tutorialBanner.classList.add("hidden");
      return;
    }

    tutorialBanner.classList.remove("hidden");
    const dist = Math.hypot(spot.x - player.x, spot.y - player.y);

    if (!spot.revealed) {
      if (dist > scanner.radius) {
        tutorialStepBadge.textContent = "Step 1/3";
        tutorialText.textContent = "Use WASD or Arrow Keys to move near the river's faint yellow marker.";
      } else {
        tutorialStepBadge.textContent = "Step 2/3";
        tutorialText.textContent = "Hold SPACE to activate your Scanner and reveal the hidden clue!";
      }
    } else {
      tutorialStepBadge.textContent = "Step 3/3";
      tutorialText.textContent = "Walk close to the revealed clue and press E to identify the pollution source!";
    }
  }

  function togglePause() {
    isPaused = !isPaused;
    pauseModal.classList.toggle("hidden", !isPaused);
    statusText.textContent = isPaused ? "Status: Paused" : `Status: Playing Level ${selectedLevel}`;
  }

  function triggerLose(reason) {
    isGameOver = true;
    loseTitle.textContent = reason === "health" ? "Safety Compromised!" : "Time's Up!";
    loseSummary.textContent =
      reason === "health"
        ? "Too much exposure to toxic hazards. Retreat and try again!"
        : "Pollution spread before the investigation could be completed.";
    const targets = getActiveMap().suspectSpots.filter((s) => !s.isDecoy);
    const found = targets.filter((s) => s.investigated).length;
    loseStats.textContent = `Score: ${score} | Sources Found: ${found}/${targets.length}`;
    investigationModal.classList.add("hidden");
    pauseModal.classList.add("hidden");
    loseModal.classList.remove("hidden");
    statusText.textContent = "Status: Mission Failed";
  }

  resumeBtn.addEventListener("click", togglePause);
  pauseRestartBtn.addEventListener("click", () => {
    pauseModal.classList.add("hidden");
    restartConfirmModal.classList.remove("hidden");
  });
  cancelRestartBtn.addEventListener("click", () => {
    restartConfirmModal.classList.add("hidden");
    pauseModal.classList.remove("hidden");
  });
  confirmRestartBtn.addEventListener("click", () => {
    restartConfirmModal.classList.add("hidden");
    resetLevelProgress();
    statusText.textContent = `Status: Playing Level ${selectedLevel}`;
  });
  pauseTitleBtn.addEventListener("click", () => {
    isPaused = false;
    pauseModal.classList.add("hidden");
    restartConfirmModal.classList.add("hidden");
    backToTitleBtn.click();
  });

  retryLevelBtn.addEventListener("click", () => {
    loseModal.classList.add("hidden");
    resetLevelProgress();
    statusText.textContent = `Status: Playing Level ${selectedLevel}`;
  });

  loseTitleBtn.addEventListener("click", () => {
    loseModal.classList.add("hidden");
    backToTitleBtn.click();
  });

  function resetLevelProgress() {
    const map = getActiveMap();
    for (const s of map.suspectSpots) {
      s.revealed = false;
      s.investigated = false;
    }
    player.x = width / 2;
    player.y = 430;
    player.health = player.maxHealth;
    player.invulnTimer = 0;
    timeRemaining = LEVEL_TIME_LIMITS[selectedLevel] || 60;
    score = 0;
    isPaused = false;
    isGameOver = false;
    pauseModal.classList.add("hidden");
    loseModal.classList.add("hidden");
    scanner.energy = scanner.maxEnergy;
    scanner.active = false;
    updateScannerHud();
    updateTutorial();
  }

  function updateScannerHud() {
    const pct = Math.max(0, Math.min(100, (scanner.energy / scanner.maxEnergy) * 100));
    energyFill.style.width = `${pct}%`;
    const hpPct = Math.max(0, Math.min(100, (player.health / player.maxHealth) * 100));
    healthFill.style.width = `${hpPct}%`;
    const secs = Math.max(0, Math.ceil(timeRemaining));
    timerDisplay.textContent = `Time: ${secs}s`;
    timerDisplay.classList.toggle("low", secs <= 15);
    scoreDisplay.textContent = `Score: ${score}`;
    const targets = getActiveMap().suspectSpots.filter((s) => !s.isDecoy);
    const investigatedCount = targets.filter((s) => s.investigated).length;
    cluesCounter.textContent = `Sources: ${investigatedCount}/${targets.length}`;
  }

  let activeSpot = null;

  function inferSpotType(spot, trails) {
    if (spot.type) return spot.type;
    const match = (trails || []).find(
      (t) =>
        (Math.hypot(t.to.x - spot.x, t.to.y - spot.y) < 20) ||
        (Math.hypot(t.from.x - spot.x, t.from.y - spot.y) < 20)
    );
    return match ? match.type : "land";
  }

  function tryInvestigateNearby() {
    const map = getActiveMap();
    const nearby = map.suspectSpots.find(
      (s) => s.revealed && !s.investigated && Math.hypot(s.x - player.x, s.y - player.y) <= 55
    );
    if (!nearby) return;

    activeSpot = nearby;
    activeSpot.type = inferSpotType(nearby, map.trails);
    invTitle.textContent = nearby.label;

    if (nearby.isDecoy) {
      nearby.investigated = true;
      invDesc.textContent = `"${nearby.label}" looked suspicious on the scanner, but it's a misleading signal—not the main pollution source!`;
      invFeedback.textContent = "Decoy cleared. Follow the competing trails to find the real source.";
      invFeedback.className = "inv-feedback err";
      invChoices.forEach((btn) => (btn.disabled = true));
      closeInvBtn.classList.remove("hidden");
      investigationModal.classList.remove("hidden");
      return;
    }

    invDesc.textContent = `You found evidence at "${nearby.label}". Inspect the trail and surroundings to classify this pollution source.`;
    invFeedback.textContent = "";
    invFeedback.className = "inv-feedback";
    closeInvBtn.classList.add("hidden");
    invChoices.forEach((btn) => (btn.disabled = false));
    investigationModal.classList.remove("hidden");
  }

  invChoices.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!activeSpot) return;
      const choice = btn.dataset.choice;
      if (choice === activeSpot.type) {
        activeSpot.investigated = true;
        score += 150;
        invFeedback.textContent = "Correct! +150 pts — Pollution source identified.";
        invFeedback.className = "inv-feedback ok";
        invChoices.forEach((b) => (b.disabled = true));
        closeInvBtn.classList.remove("hidden");
        updateScannerHud();

        const targets = getActiveMap().suspectSpots.filter((s) => !s.isDecoy);
        if (targets.every((s) => s.investigated)) {
          const safetyBonus = Math.round(player.health * 2);
          const timeBonus = Math.ceil(timeRemaining) * 3;
          score += safetyBonus + timeBonus;
          updateScannerHud();

          const stars = player.health >= 80 ? 3 : player.health >= 45 ? 2 : 1;
          completeStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
          completeScore.textContent = `Final Score: ${score} (Safety +${safetyBonus}, Time +${timeBonus})`;

          unlockNextLevel(selectedLevel);
          statusText.textContent = `Status: Level ${selectedLevel} Cleared!`;
          const isFinal = selectedLevel >= TOTAL_LEVELS;
          completeCard.classList.toggle("final-victory-card", isFinal);
          completeBadge.textContent = isFinal ? "\uD83C\uDFC6 Grand Victory" : "Case Solved";
          completeTitle.textContent = isFinal
            ? "All Cases Solved! Victory!"
            : `Level ${selectedLevel} Complete!`;
          completeSummary.textContent =
            selectedLevel >= TOTAL_LEVELS
              ? "Congratulations, Pollution Detective! You solved the Ultimate Pollution Mystery and restored every ecosystem."
              : `You identified the main pollution source in ${selectedLevelName} and restored the ecosystem!`;
          nextLevelBtn.classList.toggle("hidden", selectedLevel >= TOTAL_LEVELS);
          investigationModal.classList.add("hidden");
          activeSpot = null;
          levelCompleteModal.classList.remove("hidden");
        }
      } else {
        invFeedback.textContent = "Not quite — follow the nearby trail and try again!";
        invFeedback.className = "inv-feedback err";
      }
    });
  });

  closeInvBtn.addEventListener("click", () => {
    investigationModal.classList.add("hidden");
    activeSpot = null;
  });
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
    if (selectedLevel > maxUnlockedLevel) {
      selectedLevel = 1;
    }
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
    resetLevelProgress();
    statusText.textContent = `Status: Playing Level ${selectedLevel}`;
  });

  backToTitleBtn.addEventListener("click", () => {
    screenState = "title";
    gameHud.classList.add("hidden");
    tutorialBanner.classList.add("hidden");
    levelCompleteModal.classList.add("hidden");
    titleScreen.classList.remove("hidden");
    statusText.textContent = "Status: Title Screen";
  });

  completeTitleBtn.addEventListener("click", () => {
    levelCompleteModal.classList.add("hidden");
    backToTitleBtn.click();
  });

  nextLevelBtn.addEventListener("click", () => {
    levelCompleteModal.classList.add("hidden");
    if (selectedLevel < TOTAL_LEVELS) {
      selectedLevel += 1;
      const nextCard = document.querySelector(`.level-card[data-level="${selectedLevel}"]`);
      if (nextCard) {
        selectedLevelName = nextCard.dataset.name;
        levelCards.forEach((c) => c.classList.remove("selected"));
        nextCard.classList.add("selected");
      }
      selectedLevelLabel.textContent = `Selected: Level ${selectedLevel} \u2014 ${selectedLevelName}`;
      hudLevelText.textContent = `Level ${selectedLevel} \u2014 ${selectedLevelName}`;
      resetLevelProgress();
      statusText.textContent = `Status: Playing Level ${selectedLevel}`;
    }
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
    const map = getActiveMap();
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72);
    sky.addColorStop(0, map.skyTop);
    sky.addColorStop(0.5, map.skyMid);
    sky.addColorStop(1, map.skyBot);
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
    const rxBase = getActiveMap().riverX;
    const riverGrad = ctx.createLinearGradient(rxBase - 80, 360, rxBase + 90, height);
    riverGrad.addColorStop(0, "#38bdf8");
    riverGrad.addColorStop(0.5, "#0ea5e9");
    riverGrad.addColorStop(1, "#0369a1");

    // Foreground ground
    ctx.fillStyle = getActiveMap().ground;
    ctx.fillRect(0, 365, width, height - 365);

    ctx.fillStyle = riverGrad;
    ctx.beginPath();
    ctx.moveTo(rxBase, 362);
    ctx.bezierCurveTo(rxBase - 50, 415, rxBase + 100, 460, rxBase - 120, height);
    ctx.lineTo(rxBase + 110, height);
    ctx.bezierCurveTo(rxBase + 210, 460, rxBase + 10, 415, rxBase + 45, 362);
    ctx.closePath();
    ctx.fill();

    // River shimmer ripples
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = 390 + i * 26;
      const offset = Math.sin(time * 2.2 + i) * 14;
      const rx = rxBase + 5 + i * 6 + offset;
      ctx.beginPath();
      ctx.moveTo(rx - 18, y);
      ctx.lineTo(rx + 18, y);
      ctx.stroke();
    }

    // Contaminated river regions (Level 5)
    if (selectedLevel === 5) {
      for (let i = 0; i < 3; i++) {
        const sy = 395 + ((time * 24 + i * 52) % 135);
        const sx = rxBase + Math.sin(time + i) * 18;
        ctx.fillStyle = "rgba(132, 204, 22, 0.35)";
        ctx.beginPath();
        ctx.ellipse(sx, sy, 34, 12, 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawRoads(roads) {
    for (const r of roads) {
      ctx.fillStyle = "#334155";
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      if (r.w > r.h) {
        ctx.moveTo(r.x, r.y + r.h / 2);
        ctx.lineTo(r.x + r.w, r.y + r.h / 2);
      } else {
        ctx.moveTo(r.x + r.w / 2, r.y);
        ctx.lineTo(r.x + r.w / 2, r.y + r.h);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawFactories(factories, time) {
    for (const f of factories) {
      ctx.fillStyle = "#475569";
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.fillStyle = "#334155";
      ctx.fillRect(f.x, f.y, f.w, 12);

      const c1x = f.x + 18;
      const c2x = f.x + f.w - 30;
      ctx.fillStyle = "#64748b";
      ctx.fillRect(c1x, f.y - 34, 14, 34);
      ctx.fillRect(c2x, f.y - 26, 12, 26);

      for (let i = 0; i < 3; i++) {
        const rise = (time * 18 + i * 16) % 48;
        const alpha = Math.max(0, 0.55 - rise / 90);
        const drift = windDir * rise * 0.7;
        ctx.fillStyle = `rgba(148, 163, 184, ${alpha})`;
        ctx.beginPath();
        ctx.arc(c1x + 7 + drift + Math.sin(time * 2 + i) * 4, f.y - 38 - rise, 8 + rise * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#fde047";
      for (let wx = f.x + 14; wx < f.x + f.w - 18; wx += 22) {
        ctx.fillRect(wx, f.y + 24, 12, 14);
      }
    }
  }

  function drawTrails(trails, time) {
    if (!trails) return;

    for (const t of trails) {
      ctx.save();
      ctx.lineCap = "round";

      if (t.type === "air") {
        // Wavy smoke-like air pollution trail reacting to windDir
        ctx.strokeStyle = "rgba(192, 132, 252, 0.55)";
        ctx.lineWidth = 5;
        ctx.setLineDash([10, 12]);
        ctx.lineDashOffset = -time * 24;
        ctx.beginPath();
        ctx.moveTo(t.from.x, t.from.y);
        const midX = (t.from.x + t.to.x) / 2 + windDir * 42 + Math.sin(time * 2) * 8;
        const midY = (t.from.y + t.to.y) / 2 - 14;
        ctx.quadraticCurveTo(midX, midY, t.to.x, t.to.y);
        ctx.stroke();
      } else if (t.type === "water") {
        // Flowing oil/chemical water pollution trail
        ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 6;
        ctx.setLineDash([14, 10]);
        ctx.lineDashOffset = -time * 30;
        ctx.beginPath();
        ctx.moveTo(t.from.x, t.from.y);
        ctx.lineTo(t.to.x, t.to.y);
        ctx.stroke();
      } else {
        // Dotted toxic land pollution trail
        ctx.strokeStyle = "rgba(245, 158, 11, 0.7)";
        ctx.lineWidth = 4;
        ctx.setLineDash([4, 10]);
        ctx.lineDashOffset = -time * 16;
        ctx.beginPath();
        ctx.moveTo(t.from.x, t.from.y);
        ctx.lineTo(t.to.x, t.to.y);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawSuspectSpots(spots, time) {
    for (const s of spots) {
      if (!s.revealed) {
        // Subtle faint ripple before being scanned
        const hintAlpha = 0.16 + Math.sin(time * 3) * 0.08;
        ctx.strokeStyle = `rgba(250, 204, 21, ${hintAlpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 12, 0, Math.PI * 2);
        ctx.stroke();
        continue;
      }

      const pulse = 1 + Math.sin(time * 4) * 0.18;
      ctx.save();
      ctx.translate(s.x, s.y);

      ctx.strokeStyle = "rgba(52, 211, 153, 0.9)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(16, 185, 129, 0.95)";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#06281e";
      ctx.font = "bold 13px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", 0, 1);

      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(-62, -34, 124, 18);
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "11px 'Segoe UI', sans-serif";
      ctx.fillText(s.label, 0, -25);

      ctx.restore();
    }
  }

  function drawScanner() {
    if (!scanner.active) return;

    ctx.save();
    ctx.translate(player.x, player.y - 24);

    // Outer scanning radius
    ctx.fillStyle = "rgba(34, 211, 238, 0.12)";
    ctx.strokeStyle = "rgba(34, 211, 238, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, scanner.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Expanding radar pulse ring
    const pulseR = ((scanner.pulsePhase * 45) % scanner.radius);
    const pulseAlpha = Math.max(0, 1 - pulseR / scanner.radius);
    ctx.strokeStyle = `rgba(110, 231, 183, ${pulseAlpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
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

    // Water current movement in Contaminated River (Level 5)
    if (selectedLevel === 5 && Math.abs(player.x - getActiveMap().riverX) < 75) {
      player.y += 38 * dt;
    }

    // Clamp to movement boundaries
    player.x = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, player.x));
    player.y = Math.max(BOUNDS.minY, Math.min(BOUNDS.maxY, player.y));
  }

  function updateScanner(dt) {
    const wantsScan = keys.has("Space");
    if (wantsScan && scanner.energy > 0) {
      scanner.active = true;
      scanner.energy = Math.max(0, scanner.energy - scanner.drainRate * dt);
      scanner.pulsePhase += dt * 4.5;
      scanSoundCooldown -= dt;
      if (scanSoundCooldown <= 0) {
        playScanSound();
        scanSoundCooldown = 0.35;
      }

      const spots = getActiveMap().suspectSpots;
      for (const s of spots) {
        if (!s.revealed) {
          const dist = Math.hypot(s.x - player.x, s.y - player.y);
          if (dist <= scanner.radius) {
            s.revealed = true;
            score += 50;
            spawnBurst(s.x, s.y, "#34d399");
          }
        }
      }
    } else {
      scanner.active = false;
      scanner.energy = Math.min(scanner.maxEnergy, scanner.energy + scanner.rechargeRate * dt);
    }

    updateScannerHud();
  }

  // Changing wind direction (-1 left to +1 right)
  let windDir = 0.5;

  function updateVehicles(dt) {
    const vehicles = getActiveMap().vehicles;
    if (!vehicles) return;
    for (const v of vehicles) {
      v.x += v.speed * dt;
      if (v.speed > 0 && v.x > width + 50) v.x = -50;
      if (v.speed < 0 && v.x < -50) v.x = width + 50;
    }
  }

  function updateHazardsAndCollisions(dt) {
    if (player.invulnTimer > 0) {
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    }

    // Move environmental hazards
    for (const h of movingHazards) {
      h.x += h.vx * dt;
      if (h.x < 40 || h.x > width - 40) h.vx *= -1;
    }

    if (player.invulnTimer > 0) return;

    // Check contaminated zones
    for (const z of contaminatedZones) {
      if (Math.hypot(player.x - z.x, player.y - z.y) < z.r + 12) {
        player.health = Math.max(0, player.health - 18);
        player.invulnTimer = 1.2;
        playWarningSound();
        spawnBurst(player.x, player.y - 16, "#f87171");
        updateScannerHud();
        return;
      }
    }

    // Check moving hazards
    for (const h of movingHazards) {
      if (Math.hypot(player.x - h.x, (player.y - 20) - h.y) < h.r + 16) {
        player.health = Math.max(0, player.health - 22);
        player.invulnTimer = 1.2;
        playWarningSound();
        spawnBurst(player.x, player.y - 16, "#c084fc");
        updateScannerHud();
        return;
      }
    }
    if (player.health <= 0 && !isGameOver) {
      triggerLose("health");
    }
  }

  function updateTimer(dt) {
    timeRemaining = Math.max(0, timeRemaining - dt);
    updateScannerHud();
    if (timeRemaining <= 0 && !isGameOver) {
      triggerLose("time");
    }
  }

  function update(dt) {
    windDir = Math.sin(performance.now() * 0.00045);

    if (screenState === "playing" && (isPaused || isGameOver)) {
      return;
    }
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

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const bp = burstParticles[i];
      bp.x += bp.vx * dt;
      bp.y += bp.vy * dt;
      bp.life -= dt;
      if (bp.life <= 0) burstParticles.splice(i, 1);
    }

    if (screenState === "playing" && !isPaused && !isGameOver) {
      updatePlayer(dt);
      updateScanner(dt);
      updateVehicles(dt);
      updateHazardsAndCollisions(dt);
      updateTimer(dt);
      updateTutorial();
    }
  }

  function drawHazards(time) {
    // Contaminated zones
    for (const z of contaminatedZones) {
      const pulse = 1 + Math.sin(time * 3) * 0.06;
      ctx.fillStyle = "rgba(132, 204, 22, 0.28)";
      ctx.strokeStyle = "rgba(163, 230, 53, 0.75)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(z.x, z.y, z.r * pulse, z.r * 0.55 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Moving environmental hazards (toxic gas clouds)
    for (const h of movingHazards) {
      ctx.fillStyle = "rgba(168, 85, 247, 0.45)";
      ctx.strokeStyle = "rgba(216, 180, 254, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawPlayer() {
    if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 10) % 2 === 0) {
      return; // Blink during invulnerability frames
    }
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

  function drawVehicles(vehicles) {
    if (!vehicles) return;
    for (const v of vehicles) {
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.roundRect(-20, -10, 40, 18, 4);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(-10, -8, 20, 7);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-11, 8, 5, 0, Math.PI * 2);
      ctx.arc(11, 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function render(time) {
    const map = getActiveMap();
    drawSkyAndSun(time);

    for (const c of clouds) {
      drawCloud(c.x, c.y, c.scale);
    }

    drawBirds(time);
    drawMountains();
    drawHillsAndRiver(time);
    drawRoads(map.roads);
    drawVehicles(map.vehicles);
    drawFactories(map.factories, time);

    for (const t of map.trees) {
      drawTree(t.x, t.y, t.size, t.type);
    }

    drawParticles();

    if (screenState === "playing") {
      drawHazards(time);
      drawTrails(map.trails, time);
      drawSuspectSpots(map.suspectSpots, time);
      drawScanner();
      drawPlayer();
      for (const bp of burstParticles) {
        ctx.globalAlpha = Math.max(0, bp.life / bp.maxLife);
        ctx.fillStyle = bp.color;
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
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

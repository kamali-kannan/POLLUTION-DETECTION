(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const statusText = document.getElementById("statusText");
  const fpsCounter = document.getElementById("fpsCounter");

  if (!ctx) {
    statusText.textContent = "Status: Canvas 2D context unavailable.";
    return;
  }

  const width = canvas.width;
  const height = canvas.height;

  // Ambient test particles to verify smooth animation loop
  const particles = Array.from({ length: 24 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 2 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 40,
    vy: (Math.random() - 0.5) * 40,
    alpha: 0.35 + Math.random() * 0.45,
  }));

  let lastTime = performance.now();
  let frameCount = 0;
  let fpsTimer = 0;

  function drawGrid() {
    ctx.strokeStyle = "rgba(45, 212, 191, 0.08)";
    ctx.lineWidth = 1;
    const step = 45;

    ctx.beginPath();
    for (let x = 0; x <= width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  function update(dt) {
    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;
    }
  }

  function render() {
    // Background
    ctx.fillStyle = "#0b1926";
    ctx.fillRect(0, 0, width, height);

    drawGrid();

    // Floating particles
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(110, 231, 183, ${p.alpha})`;
      ctx.fill();
    }

    // Center confirmation message
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#e6eef5";
    ctx.font = "bold 28px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillText("HTML5 Canvas Ready", width / 2, height / 2 - 16);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "16px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillText(
      `Resolution: ${width} x ${height} | Loop Running`,
      width / 2,
      height / 2 + 20
    );
    ctx.restore();
  }

  function gameLoop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    frameCount += 1;
    fpsTimer += dt;
    if (fpsTimer >= 0.5) {
      const fps = Math.round(frameCount / fpsTimer);
      fpsCounter.textContent = `FPS: ${fps}`;
      frameCount = 0;
      fpsTimer = 0;
    }

    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  statusText.textContent = "Status: Running";
  requestAnimationFrame(gameLoop);
})();

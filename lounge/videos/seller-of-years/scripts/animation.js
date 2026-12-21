/* =========================================
   Seller of Years — Animation Engine
   Scene 01: September Market
   Layered 2.5D Prototype
   ========================================= */

(() => {
  "use strict";

  const canvas = document.getElementById("movie-canvas");
  const placeholder = document.getElementById("movie-placeholder");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 1280;
  const H = 720;

  canvas.width = W;
  canvas.height = H;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =====================================
     1. IMAGE ASSETS
     ===================================== */

  const background = new Image();
  background.src = "assets/backgrounds/september-market.png";

  const heroine = new Image();
  heroine.src = "assets/characters/heroine.png";

  let backgroundLoaded = false;
  let heroineLoaded = false;

  background.onload = () => {
    backgroundLoaded = true;
    tryStart();
  };

  heroine.onload = () => {
    heroineLoaded = true;
    tryStart();
  };

  background.onerror = () => {
    console.error(
      "Could not load background image."
    );
  };

  heroine.onerror = () => {
    console.warn(
      "Could not load heroine image. The scene will run without the heroine layer."
    );

    heroineLoaded = false;
    tryStart();
  };

  /* =====================================
     2. LEAF SYSTEM
     ===================================== */

  const leaves = [];

  for (let i = 0; i < 24; i++) {
    leaves.push({
      x: Math.random() * W,
      y: Math.random() * H,
      size: 5 + Math.random() * 10,
      speed: 10 + Math.random() * 20,
      drift: 10 + Math.random() * 20,
      angle: Math.random() * Math.PI * 2,
      rotation: Math.random() * 1.5 - 0.75,
      alpha: 0.35 + Math.random() * 0.4
    });
  }

  /* =====================================
     3. BACKGROUND
     ===================================== */

  function drawBackground() {
    if (!backgroundLoaded) return;

    const scale = Math.max(
      W / background.width,
      H / background.height
    );

    const width = background.width * scale;
    const height = background.height * scale;

    ctx.drawImage(
      background,
      (W - width) / 2,
      (H - height) / 2,
      width,
      height
    );
  }

  /* =====================================
     4. FOG LAYERS
     ===================================== */

  function drawFog(time, front = false) {
    const count = front ? 6 : 5;

    for (let i = 0; i < count; i++) {
      const radius = front ? 190 + i * 24 : 160 + i * 28;

      const x =
        ((i * (front ? 260 : 310) + time * (front ? 20 : 14)) % (W + 500)) - 250;

      const y =
        (front ? 500 : 440) +
        i * (front ? 28 : 55) +
        Math.sin(time * 0.3 + i) * 14;

      const gradient = ctx.createRadialGradient(
        x, y, 0,
        x, y, radius
      );

      gradient.addColorStop(
        0,
        front
          ? "rgba(178, 184, 220, 0.12)"
          : "rgba(143, 155, 201, 0.12)"
      );

      gradient.addColorStop(
        1,
        "rgba(143, 155, 201, 0)"
      );

      ctx.fillStyle = gradient;
      ctx.fillRect(
        x - radius,
        y - radius,
        radius * 2,
        radius * 2
      );
    }
  }

  /* =====================================
     5. FALLING LEAVES
     ===================================== */

  function drawLeaves(time) {
    leaves.forEach((leaf) => {
      const x =
        leaf.x +
        Math.sin(time * 0.8 + leaf.angle) * leaf.drift +
        time * leaf.speed * 0.3;

      const y =
        (leaf.y + time * leaf.speed) % (H + 50);

      const wrappedX = ((x % W) + W) % W;

      ctx.save();

      ctx.translate(wrappedX, y);
      ctx.rotate(leaf.angle + time * leaf.rotation);
      ctx.globalAlpha = leaf.alpha;

      ctx.fillStyle = "#5b3148";

      ctx.beginPath();
      ctx.moveTo(0, -leaf.size);
      ctx.quadraticCurveTo(
        leaf.size,
        0,
        0,
        leaf.size
      );
      ctx.quadraticCurveTo(
        -leaf.size,
        0,
        0,
        -leaf.size
      );
      ctx.fill();

      ctx.restore();
    });
  }

  /* =====================================
     6. HEROINE LAYER
     ===================================== */

  function drawHeroine(time) {
    if (!heroineLoaded) return;

    const entranceDuration = 7;
    const stillStart = 7;

    let progress = Math.min(time / entranceDuration, 1);

    // Character position:
    // starts more left, then moves slightly inward
    const startX = 40;
    const endX = 120;
    const x = startX + (endX - startX) * progress;

    // Slight breathing / floating motion
    const breatheY = Math.sin(time * 1.8) * 4;

    // Slight cloth sway
    const swayX = Math.sin(time * 1.2) * 3;

    // Slight head/look stillness after arrival
    const settle =
      time > stillStart
        ? Math.sin((time - stillStart) * 1.6) * 1.5
        : 0;

    // Desired displayed size
    const targetHeight = 620;
    const scale = targetHeight / heroine.height;
    const width = heroine.width * scale;
    const height = heroine.height * scale;

    const drawX = x + swayX;
    const drawY = H - height - 18 + breatheY + settle;

    ctx.save();

    // character shadow
    const shadowX = drawX + width * 0.44;
    const shadowY = H - 10;

    const shadow = ctx.createRadialGradient(
      shadowX, shadowY, 8,
      shadowX, shadowY, 75
    );

    shadow.addColorStop(0, "rgba(0, 0, 0, 0.28)");
    shadow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = shadow;
    ctx.fillRect(
      shadowX - 90,
      shadowY - 30,
      180,
      60
    );

    // subtle cinematic presence
    ctx.globalAlpha = 0.98;

    ctx.drawImage(
      heroine,
      drawX,
      drawY,
      width,
      height
    );

    ctx.restore();
  }

  /* =====================================
     7. MOONLIGHT / VIGNETTE
     ===================================== */

  function drawLighting(time) {
    // Moon glow
    const moonGlow = ctx.createRadialGradient(
      1020, 115, 20,
      1020, 115, 220
    );

    moonGlow.addColorStop(
      0,
      "rgba(175, 188, 240, 0.10)"
    );

    moonGlow.addColorStop(
      1,
      "rgba(175, 188, 240, 0)"
    );

    ctx.fillStyle = moonGlow;
    ctx.fillRect(770, 0, 450, 320);

    // Heroine-side soft glow
    const sideGlow = ctx.createLinearGradient(
      0, 0, 320, 0
    );

    sideGlow.addColorStop(
      0,
      "rgba(136, 117, 183, 0.07)"
    );

    sideGlow.addColorStop(
      1,
      "rgba(136, 117, 183, 0)"
    );

    ctx.fillStyle = sideGlow;
    ctx.fillRect(0, 0, 320, H);

    // Global vignette
    const vignette = ctx.createRadialGradient(
      W / 2, H / 2, 220,
      W / 2, H / 2, 790
    );

    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(7, 9, 26, 0.40)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  /* =====================================
     8. FINAL CINEMATIC HAZE
     ===================================== */

  function drawFinalHaze() {
    const haze = ctx.createLinearGradient(
      0, 410, 0, H
    );

    haze.addColorStop(
      0,
      "rgba(92, 93, 138, 0)"
    );

    haze.addColorStop(
      1,
      "rgba(78, 81, 126, 0.16)"
    );

    ctx.fillStyle = haze;
    ctx.fillRect(0, 410, W, H - 410);
  }

  /* =====================================
     9. RENDER
     ===================================== */

  function render(time) {
    ctx.clearRect(0, 0, W, H);

    drawBackground();
    drawFog(time, false);
    drawHeroine(time);
    drawLeaves(time);
    drawFog(time, true);
    drawFinalHaze();
    drawLighting(time);
  }

  /* =====================================
     10. LOOP
     ===================================== */

  let startTime = null;

  function animate(timestamp) {
    if (startTime === null) {
      startTime = timestamp;
    }

    const time = (timestamp - startTime) / 1000;

    render(time);

    requestAnimationFrame(animate);
  }

  /* =====================================
     11. START
     ===================================== */

  function tryStart() {
    if (!backgroundLoaded) return;

    if (placeholder) {
      placeholder.hidden = true;
    }

    canvas.hidden = false;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "auto";

    if (reduceMotion) {
      render(6);
    } else {
      requestAnimationFrame(animate);
    }
  }

})();
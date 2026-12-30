
/* =========================================
   Seller of Years — Animation Engine
   Scene 01: September Market
   Cinematic 2.5D Prototype
   ========================================= */

(() => {
  "use strict";

  /* =====================================
     1. CANVAS SETUP
     ===================================== */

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
     2. IMAGE ASSETS
     ===================================== */

  const background = new Image();
  const heroine = new Image();

  let backgroundLoaded = false;
  let heroineLoaded = false;

  let animationStarted = false;
  let startTime = null;

  // Background events
  background.onload = () => {
    backgroundLoaded = true;
    tryStart();
  };

  background.onerror = () => {
    console.error("September market background failed to load.");

    if (placeholder) {
      placeholder.hidden = false;
    }
  };

  // Heroine events
  heroine.onload = () => {
    heroineLoaded = true;

    if (reduceMotion && backgroundLoaded) {
      render(8);
    }

    tryStart();
  };

  heroine.onerror = () => {
    console.warn(
      "Heroine image not found. Showing background only."
    );
  };

  // Image paths
  background.src = "assets/backgrounds/september-market.png";
  heroine.src = "assets/characters/heroine.png";

  /* =====================================
     3. LEAF SYSTEM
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
     4. BACKGROUND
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
     5. MOVING FOG
     ===================================== */

  function drawFog(time, front = false) {
    const count = front ? 6 : 5;

    for (let i = 0; i < count; i++) {

      const radius = front
        ? 190 + i * 24
        : 160 + i * 28;

      const speed = front ? 20 : 14;
      const spacing = front ? 260 : 310;

      const x =
        ((i * spacing + time * speed) % (W + 500)) - 250;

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
          ? "rgba(178,184,220,0.12)"
          : "rgba(143,155,201,0.12)"
      );

      gradient.addColorStop(
        1,
        "rgba(143,155,201,0)"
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
     6. FALLING LEAVES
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
     7. HEROINE SHADOW
     ===================================== */

  function drawCharacterShadow(x, y) {

    ctx.save();

    ctx.translate(x, y);
    ctx.scale(1, 0.24);

    const shadow = ctx.createRadialGradient(
      0, 0, 5,
      0, 0, 95
    );

    shadow.addColorStop(
      0,
      "rgba(4,6,18,0.55)"
    );

    shadow.addColorStop(
      1,
      "rgba(4,6,18,0)"
    );

    ctx.fillStyle = shadow;

    ctx.beginPath();
    ctx.arc(0, 0, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* =====================================
     8. HEROINE LAYER
     ===================================== */

  function drawHeroine(time) {
    if (!heroineLoaded) return;

    // Entrance duration
    const entranceDuration = 7;

    const progress = Math.min(
      Math.max(time / entranceDuration, 0),
      1
    );

    // Smooth entrance
    const smoothProgress =
      progress * progress * (3 - 2 * progress);

    // Character horizontal position
    const startX = 20;
    const endX = 100;

    const x =
      startX +
      (endX - startX) * smoothProgress;

    // Very subtle horizontal sway
    const swayX =
      Math.sin(time * 1.2) * 1.5;

    // Character display size
    const targetHeight = 620;

    const scale =
      targetHeight / heroine.height;

    const width = heroine.width * scale;
    const height = heroine.height * scale;

    // Ground position in the scene
    const groundY = H - 40;

    // The supplied PNG has a small
    // transparent margin below the boots
    const bottomTransparent = 15 * scale;

    // Character stays grounded
    const drawX = x + swayX;

    const drawY =
      groundY - height + bottomTransparent;

    // Shadow follows the feet
    const footX =
      drawX + width * 0.74;

    drawCharacterShadow(
      footX,
      groundY + 2
    );

    // Draw character
    ctx.save();

    ctx.globalAlpha = 1;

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
     9. CINEMATIC LIGHTING
     ===================================== */

  function drawLighting() {

    // Moon glow
    const moonGlow = ctx.createRadialGradient(
      1020, 115, 20,
      1020, 115, 220
    );

    moonGlow.addColorStop(
      0,
      "rgba(175,188,240,0.10)"
    );

    moonGlow.addColorStop(
      1,
      "rgba(175,188,240,0)"
    );

    ctx.fillStyle = moonGlow;
    ctx.fillRect(770, 0, 450, 320);

    // Soft light from left
    const sideGlow = ctx.createLinearGradient(
      0, 0, 320, 0
    );

    sideGlow.addColorStop(
      0,
      "rgba(136,117,183,0.07)"
    );

    sideGlow.addColorStop(
      1,
      "rgba(136,117,183,0)"
    );

    ctx.fillStyle = sideGlow;
    ctx.fillRect(0, 0, 320, H);

    // Cinematic vignette
    const vignette = ctx.createRadialGradient(
      W / 2, H / 2, 220,
      W / 2, H / 2, 790
    );

    vignette.addColorStop(
      0,
      "rgba(0,0,0,0)"
    );

    vignette.addColorStop(
      1,
      "rgba(7,9,26,0.40)"
    );

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  /* =====================================
     10. FINAL HAZE
     ===================================== */

  function drawFinalHaze() {

    const haze = ctx.createLinearGradient(
      0, 410, 0, H
    );

    haze.addColorStop(
      0,
      "rgba(92,93,138,0)"
    );

    haze.addColorStop(
      1,
      "rgba(78,81,126,0.16)"
    );

    ctx.fillStyle = haze;
    ctx.fillRect(0, 410, W, H - 410);
  }

  /* =====================================
     11. RENDER SCENE
     ===================================== */

  function render(time) {

    ctx.clearRect(0, 0, W, H);

    // Background layer
    drawBackground();

    // Back atmosphere
    drawFog(time, false);

    // Character layer
    drawHeroine(time);

    // Foreground movement
    drawLeaves(time);
    drawFog(time, true);

    // Cinematic effects
    drawFinalHaze();
    drawLighting();
  }

  /* =====================================
     12. ANIMATION LOOP
     ===================================== */

  function animate(timestamp) {

    if (startTime === null) {
      startTime = timestamp;
    }

    const time =
      (timestamp - startTime) / 1000;

    render(time);

    requestAnimationFrame(animate);
  }

  /* =====================================
     13. START ANIMATION
     ===================================== */

  function tryStart() {

    if (!backgroundLoaded) return;

    // Prevent multiple animation loops
    if (animationStarted) return;

    animationStarted = true;

    if (placeholder) {
      placeholder.hidden = true;
    }

    canvas.hidden = false;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "auto";

    if (reduceMotion) {
      render(8);
    } else {
      requestAnimationFrame(animate);
    }
  }

})();

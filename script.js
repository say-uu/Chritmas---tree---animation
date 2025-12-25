(() => {
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");

  const audio = document.getElementById("bgAudio");
  const musicBtn = document.getElementById("musicToggle");
  const MUSIC_KEY = "christmas-music";

  const state = {
    w: 0,
    h: 0,
    dpr: Math.max(1, Math.min(2, window.devicePixelRatio || 1)),
    startT: performance.now(),
    lastT: performance.now(),
    snow: [],
    lights: [],
    star: null,
    settings: {
      snowDensity: 0.00008,
      maxSnowSize: 3.2,
      twinkleSpeed: 0.9,
      spiralTurns: 6.5,
      lightCount: 500,
    },
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };

  function resize() {
    const { dpr } = state;
    state.w = Math.max(1, Math.floor(canvas.clientWidth || window.innerWidth));
    state.h = Math.max(
      1,
      Math.floor(canvas.clientHeight || window.innerHeight)
    );
    canvas.width = Math.floor(state.w * dpr);
    canvas.height = Math.floor(state.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initSnow();
    initTree();
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }
  function randi(min, max) {
    return Math.floor(rand(min, max));
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function initSnow() {
    const area = state.w * state.h;
    const target = state.reduced
      ? Math.floor(area * state.settings.snowDensity * 0.3)
      : Math.floor(area * state.settings.snowDensity);
    const flakes = [];
    for (let i = 0; i < target; i++) {
      const size =
        Math.pow(Math.random(), 2) * state.settings.maxSnowSize + 0.6;
      flakes.push({
        x: rand(0, state.w),
        y: rand(-state.h * 0.15, state.h),
        r: size,
        vy: rand(20, 60) * (0.5 + size / 4),
        vx: rand(-15, 15),
        sway: rand(0.5, 1.5),
        phase: rand(0, Math.PI * 2),
      });
    }
    state.snow = flakes;
  }

  function updateSnow(dt) {
    const { w, h } = state;
    for (const f of state.snow) {
      f.phase += dt * f.sway * 0.0015;
      f.x += Math.sin(f.phase) * (0.2 + f.r * 0.06) + f.vx * dt * 0.001;
      f.y += f.vy * dt * 0.001;
      if (f.y - f.r > h) {
        f.y = -f.r - rand(0, 40);
        f.x = rand(0, w);
        f.phase = rand(0, Math.PI * 2);
      }
      if (f.x < -20) f.x = w + 20;
      else if (f.x > w + 20) f.x = -20;
    }
  }

  function drawSnow() {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (const f of state.snow) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const COLORS = ["#ffd166", "#ef476f", "#06d6a0", "#118ab2", "#f78c6b"];

  function initTree() {
    const { w, h, reduced } = state;
    const cx = w / 2;
    const treeH = clamp(h * 0.6, 360, 780);
    const topY = clamp(h * 0.16, 80, 160);
    const baseR = clamp(w * 0.2, 120, 320);

    const count = reduced
      ? Math.floor(state.settings.lightCount * 0.5)
      : state.settings.lightCount;
    const turns = state.settings.spiralTurns;
    const lights = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = topY + t * treeH;
      const r = t * baseR;
      const theta = turns * Math.PI * 2 * t + i * 0.2;
      const x = cx + Math.sin(theta) * r + rand(-4, 4);

      const size = rand(1.4, 3.6) * (0.7 + t * 0.5);
      const color = COLORS[randi(0, COLORS.length)];
      const phase = rand(0, Math.PI * 2);

      lights.push({ x, y, baseSize: size, color, phase, t });
    }

    state.star = {
      x: cx,
      y: topY - 18,
      base: clamp(baseR * 0.22, 16, 30),
    };

    state.lights = lights;
  }

  function drawTreeSilhouette() {
    const { w, h } = state;
    const ctx2 = ctx;
    ctx2.save();

    const cx = w / 2;
    const topY = clamp(h * 0.16, 80, 160);
    const treeH = clamp(h * 0.6, 360, 780);
    const baseR = clamp(w * 0.2, 120, 320);

    const grad = ctx2.createLinearGradient(cx, topY, cx, topY + treeH);
    grad.addColorStop(0, "rgba(30, 60, 30, 0.15)");
    grad.addColorStop(1, "rgba(10, 30, 10, 0.05)");
    ctx2.fillStyle = grad;

    ctx2.beginPath();
    ctx2.moveTo(cx, topY - 8);
    ctx2.lineTo(cx - baseR, topY + treeH);
    ctx2.lineTo(cx + baseR, topY + treeH);
    ctx2.closePath();
    ctx2.fill();

    // trunk
    ctx2.fillStyle = "rgba(60, 35, 20, 0.25)";
    const trunkW = clamp(baseR * 0.12, 14, 30);
    const trunkH = clamp(treeH * 0.08, 24, 50);
    ctx2.fillRect(cx - trunkW / 2, topY + treeH, trunkW, trunkH);

    ctx2.restore();
  }

  function drawLight(l, time) {
    const twinkle =
      0.6 +
      0.4 * Math.sin(l.phase + time * state.settings.twinkleSpeed + l.t * 6.28);
    const size = l.baseSize * (0.8 + twinkle * 0.6);

    const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, size * 5);
    const col = l.color;
    g.addColorStop(0, hexToRgba(col, 0.9));
    g.addColorStop(0.15, hexToRgba(col, 0.45));
    g.addColorStop(0.45, hexToRgba(col, 0.14));
    g.addColorStop(1, hexToRgba(col, 0));

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(l.x, l.y, size * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hexToRgba(col, 0.95);
    ctx.beginPath();
    ctx.arc(l.x, l.y, Math.max(0.8, size * 0.9), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (Math.random() < 0.002) drawSparkle(l.x, l.y, size * 5, col);
  }

  function drawSparkle(x, y, r, col) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = hexToRgba(col, 0.8);
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStar(time) {
    const s = state.star;
    if (!s) return;

    const pulse = 0.75 + 0.25 * Math.sin(time * 1.2);
    const outer = s.base * (1.6 + pulse * 0.4);
    const inner = outer * 0.5;

    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, outer * 3.2);
    g.addColorStop(0, "rgba(255, 240, 150, 0.85)");
    g.addColorStop(0.2, "rgba(255, 210, 110, 0.35)");
    g.addColorStop(1, "rgba(255, 210, 110, 0)");

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, outer * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffe585";
    drawStarPath(ctx, s.x, s.y, 5, outer, inner, time * 0.6);
    ctx.fill();
    ctx.restore();
  }

  function drawStarPath(ctx, x, y, spikes, outerR, innerR, rot = 0) {
    let rotA = -Math.PI / 2 + rot;
    const step = Math.PI / spikes;
    ctx.beginPath();
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(x + Math.cos(rotA) * outerR, y + Math.sin(rotA) * outerR);
      rotA += step;
      ctx.lineTo(x + Math.cos(rotA) * innerR, y + Math.sin(rotA) * innerR);
      rotA += step;
    }
    ctx.closePath();
  }

  function hexToRgba(hex, a = 1) {
    const h = hex.replace("#", "");
    const bigint = parseInt(
      h.length === 3
        ? h
            .split("")
            .map((c) => c + c)
            .join("")
        : h,
      16
    );
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function frame(t) {
    const now = t || performance.now();
    const dt = Math.min(50, now - state.lastT);
    const time = (now - state.startT) / 1000;
    state.lastT = now;

    ctx.clearRect(0, 0, state.w, state.h);

    drawTreeSilhouette();

    drawStar(time);
    for (const l of state.lights) drawLight(l, time);

    updateSnow(dt);
    drawSnow();

    requestAnimationFrame(frame);
  }

  function start() {
    if (!canvas.style.width) canvas.style.width = "100%";
    if (!canvas.style.height) canvas.style.height = "100%";
    resize();
    state.lastT = performance.now();
    state.startT = state.lastT;
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", () => {
    clearTimeout(resize._t);
    resize._t = setTimeout(resize, 50);
  });

  if (state.reduced) {
    state.settings.twinkleSpeed *= 0.4;
    state.settings.snowDensity *= 0.4;
  }

  // ===== Music controls =====
  if (audio && musicBtn) {
    audio.volume = 0.5;

    const setBtn = (playing) => {
      musicBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      musicBtn.textContent = playing ? "⏸ Pause Music" : "▶ Play Music";
    };

    const safePlay = async () => {
      try {
        await audio.play();
        setBtn(true);
        localStorage.setItem(MUSIC_KEY, "on");
      } catch (_) {
        setBtn(false);
      }
    };

    musicBtn.addEventListener("click", async () => {
      if (audio.paused) {
        await safePlay();
      } else {
        audio.pause();
        setBtn(false);
        localStorage.setItem(MUSIC_KEY, "off");
      }
    });

    if (localStorage.getItem(MUSIC_KEY) === "on") {
      const unlock = async () => {
        await safePlay();
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
      };
      window.addEventListener("pointerdown", unlock, { once: true });
      window.addEventListener("keydown", unlock, { once: true });
    } else {
      setBtn(false);
    }

    audio.addEventListener("error", () => {
      musicBtn.style.display = "none";
    });
  }

  start();
})();

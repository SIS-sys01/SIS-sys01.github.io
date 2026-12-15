/* ==========================================================================
   KSIS 우주 별빛 + 전략 위성 궤도 캔버스 배경
   ========================================================================== */
(function () {
  const canvas = document.getElementById('orbital-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];
  let pointerX = 0.5;
  let pointerY = 0.5;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
  }

  function initStars() {
    const count = Math.min(180, Math.max(70, Math.floor((width * height) / 11000)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.45 + 0.35,
      baseAlpha: Math.random() * 0.55 + 0.2,
      speed: Math.random() * 0.0018 + 0.0005,
      phase: Math.random() * Math.PI * 2,
      depth: Math.random() * 14 + 4,
      tint: Math.random() > 0.78 ? '#7dd3fc' : '#e2e8f0'
    }));
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);

    const offsetX = (pointerX - 0.5) * 1.6;
    const offsetY = (pointerY - 0.5) * 1.6;

    // 1. 깊은 우주 별빛 렌더링
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = prefersReduced ? 0 : Math.sin(now * s.speed + s.phase) * 0.28;
      const alpha = Math.max(0.08, Math.min(0.95, s.baseAlpha + twinkle));
      const sx = (s.x + offsetX * s.depth + width) % width;
      const sy = (s.y + offsetY * s.depth + height) % height;

      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.tint;
      ctx.globalAlpha = alpha;
      ctx.fill();
    }

    // 2. 원거리 궤도 호(Arc) 및 이동하는 위성 비콘 포인트
    ctx.globalAlpha = 1;
    const cx = width * 0.78;
    const cy = height * 0.26;
    const rx = Math.max(width, height) * 0.52;
    const ry = rx * 0.34;
    const tilt = -0.34;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 9]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 궤도 위를 천천히 도는 전략 위성 신호점
    const angle = prefersReduced ? 0.8 : (now * 0.00012) % (Math.PI * 2);
    const satX = Math.cos(angle) * rx;
    const satY = Math.sin(angle) * ry;

    const glow = ctx.createRadialGradient(satX, satY, 0, satX, satY, 18);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.65)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(satX, satY, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(satX, satY, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (!prefersReduced) {
      window.requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener(
    'pointermove',
    (e) => {
      pointerX = e.clientX / Math.max(1, width);
      pointerY = e.clientY / Math.max(1, height);
    },
    { passive: true }
  );

  resize();
  window.requestAnimationFrame(drawFrame);
})();

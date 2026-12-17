/* ==========================================================================
   KSIS 인터랙티브 우주 배경: 선명한 별빛 + 별자리 연결선 + 스크롤 패럴랙스 + 유성
   - 성능 최적화 v2:
     1) 별 글로우 스프라이트 사전 캐싱 (초당 수천 회 그라데이션 생성 제거)
     2) scrollHeight 캐싱 (매 프레임 강제 레이아웃 재계산 제거)
     3) 팝업(모달) 열림 또는 백그라운드 탭 시 자동 일시정지
   ========================================================================== */
(function () {
  const canvas = document.getElementById('orbital-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let cachedScrollRange = 1;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  let bgStars = [];
  let nodes = [];
  let shootingStars = [];

  let pointerX = 0.5;
  let pointerY = 0.5;
  let targetScrollY = window.scrollY || 0;
  let smoothScrollY = targetScrollY;
  let nextMeteorAt = 1800;

  let rafId = 0;
  let isModalPaused = false;
  let resizeTimer = 0;

  /* 별빛 글로우 도장(오프스크린 스프라이트) — 1회만 생성해 매 프레임 drawImage로 초고속 재사용 */
  function createGlowSprite(size, innerColor, outerColor) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const half = size / 2;
    const g = octx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, innerColor);
    g.addColorStop(1, outerColor);
    octx.fillStyle = g;
    octx.fillRect(0, 0, size, size);
    return off;
  }

  const nodeGlowSprite = createGlowSprite(64, 'rgba(125, 211, 252, 0.72)', 'rgba(56, 189, 248, 0)');
  const satGlowSprite = createGlowSprite(64, 'rgba(56, 189, 248, 0.88)', 'rgba(56, 189, 248, 0)');

  function updateScrollRange() {
    cachedScrollRange = Math.max(1, document.documentElement.scrollHeight - height);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateScrollRange();
    initUniverse();
    if (prefersReduced || isModalPaused || document.hidden) {
      drawFrame(performance.now(), true);
    }
  }

  function initUniverse() {
    // 1. 배경 별빛 (크기·밝기·속도가 다른 다층 별들)
    const starCount = Math.min(180, Math.max(90, Math.floor((width * height) / 9600)));
    bgStars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.65 + 0.45,
      baseAlpha: Math.random() * 0.55 + 0.3,
      twinkleSpeed: Math.random() * 0.0026 + 0.0008,
      phase: Math.random() * Math.PI * 2,
      parallax: Math.random() * 0.26 + 0.06,
      tint: Math.random() > 0.65 ? '#bae6fd' : '#f8fafc'
    }));

    // 2. 점과 점을 이어 별자리를 만드는 밝은 별 노드
    const nodeCount = Math.min(46, Math.max(24, Math.floor((width * height) / 30000)));
    nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.26,
      r: Math.random() * 1.85 + 1.45,
      parallax: Math.random() * 0.34 + 0.14,
      tint: Math.random() > 0.3 ? '#7dd3fc' : '#c7d2fe'
    }));
  }

  function spawnMeteor() {
    const startX = Math.random() * width * 0.78 + width * 0.12;
    const startY = Math.random() * height * 0.32;
    const speed = Math.random() * 6 + 7.5;
    const angle = Math.PI * (0.16 + Math.random() * 0.14);
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: Math.random() * 80 + 70,
      life: 1
    });
  }

  function shouldRun() {
    return !prefersReduced && !isModalPaused && !document.hidden;
  }

  function startLoop() {
    if (!shouldRun() || rafId) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function tick(now) {
    rafId = 0;
    if (!shouldRun()) return;
    drawFrame(now, false);
    rafId = window.requestAnimationFrame(tick);
  }

  function drawFrame(now, singleShot) {
    ctx.clearRect(0, 0, width, height);

    // 스크롤 값을 부드럽게 보간해 화면을 내릴 때 별자리 전체가 입체적으로 유영
    smoothScrollY += (targetScrollY - smoothScrollY) * 0.09;
    const mx = (pointerX - 0.5) * 28;
    const my = (pointerY - 0.5) * 20;

    // 1) 원거리 별빛 렌더링
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const twinkle = prefersReduced ? 0 : Math.sin(now * s.twinkleSpeed + s.phase) * 0.3;
      const alpha = Math.max(0.15, Math.min(1, s.baseAlpha + twinkle));

      const sx = ((s.x + mx * s.parallax) % width + width) % width;
      const sy = ((s.y - smoothScrollY * s.parallax + my * s.parallax) % height + height) % height;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2) 별자리 노드 이동 + 점과 점을 잇는 빛나는 선 렌더링
    const linkDist = Math.min(215, Math.max(140, width * 0.155));
    const linkDistSq = linkDist * linkDist;
    const pointerDist = linkDist * 1.12;
    const pointerDistSq = pointerDist * pointerDist;
    const renderedNodes = new Array(nodes.length);

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!prefersReduced && !singleShot) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -25) n.x = width + 25;
        if (n.x > width + 25) n.x = -25;
        if (n.y < -25) n.y = height + 25;
        if (n.y > height + 25) n.y = -25;
      }

      const rx = ((n.x + mx * n.parallax * 1.4) % width + width) % width;
      const ry = ((n.y - smoothScrollY * n.parallax + my * n.parallax * 1.4) % height + height) % height;
      renderedNodes[i] = { x: rx, y: ry, r: n.r, tint: n.tint };
    }

    ctx.globalAlpha = 1;
    const pmx = pointerX * width;
    const pmy = pointerY * height;

    // 점과 점 사이 별자리 연결선 (제곱 거리 사전 필터로 연산 대폭 절감)
    ctx.lineWidth = 1.05;
    for (let i = 0; i < renderedNodes.length; i++) {
      const a = renderedNodes[i];
      for (let j = i + 1; j < renderedNodes.length; j++) {
        const b = renderedNodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < linkDistSq) {
          const strength = 1 - Math.sqrt(dSq) / linkDist;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(strength * 0.5).toFixed(2)})`;
          ctx.stroke();
        }
      }

      // 마우스 포인터 주변 별들도 빛나는 선으로 연결
      const pdx = a.x - pmx;
      const pdy = a.y - pmy;
      const pdSq = pdx * pdx + pdy * pdy;
      if (pdSq < pointerDistSq) {
        const pStrength = 1 - Math.sqrt(pdSq) / pointerDist;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pmx, pmy);
        ctx.strokeStyle = `rgba(186, 230, 253, ${(pStrength * 0.45).toFixed(2)})`;
        ctx.stroke();
      }
    }

    // 별자리 꼭짓점 별 글로우 렌더링 (캐싱된 스프라이트 도장 재사용)
    for (let i = 0; i < renderedNodes.length; i++) {
      const p = renderedNodes[i];
      const haloSize = p.r * 10.4;
      ctx.drawImage(nodeGlowSprite, p.x - haloSize * 0.5, p.y - haloSize * 0.5, haloSize, haloSize);

      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3) 스크롤에 반응해 회전·이동하는 대형 위성 궤도선 & 위성 신호점 (캐시된 scrollRange 사용)
    const scrollProgress = smoothScrollY / cachedScrollRange;
    const orbitCx = width * (0.76 - scrollProgress * 0.28);
    const orbitCy = height * (0.28 + scrollProgress * 0.38);
    const rx = Math.max(width, height) * 0.48;
    const ry = rx * 0.31;
    const tilt = -0.34 + scrollProgress * 0.48;

    ctx.save();
    ctx.translate(orbitCx, orbitCy);
    ctx.rotate(tilt);

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([6, 9]);
    ctx.stroke();
    ctx.setLineDash([]);

    const satAngle = prefersReduced ? 0.8 : (now * 0.00018 + scrollProgress * 2.5) % (Math.PI * 2);
    const satX = Math.cos(satAngle) * rx;
    const satY = Math.sin(satAngle) * ry;

    ctx.drawImage(satGlowSprite, satX - 24, satY - 24, 48, 48);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(satX, satY, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4) 가끔 밤하늘을 가로지르는 유성
    if (!prefersReduced && !singleShot) {
      if (now > nextMeteorAt) {
        spawnMeteor();
        nextMeteorAt = now + 4200 + Math.random() * 5000;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.017;

        if (m.life <= 0 || m.x > width + 100 || m.y > height + 100) {
          shootingStars.splice(i, 1);
          continue;
        }

        const tailX = m.x - m.vx * (m.len / 10);
        const tailY = m.y - m.vy * (m.len / 10);
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(224, 242, 254, ${(m.life * 0.95).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }
    }
  }

  // 모달 열림/닫힘 시 main.js에서 즉시 일시정지/재개 제어
  window.KSIS_ORBITAL_BG = {
    setPaused(paused) {
      isModalPaused = Boolean(paused);
      if (isModalPaused) {
        stopLoop();
      } else {
        updateScrollRange();
        startLoop();
      }
    }
  };

  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    },
    { passive: true }
  );

  if (typeof ResizeObserver !== 'undefined') {
    const bodyObs = new ResizeObserver(() => updateScrollRange());
    bodyObs.observe(document.body);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      targetScrollY = window.scrollY || 0;
    },
    { passive: true }
  );
  window.addEventListener(
    'pointermove',
    (e) => {
      pointerX = e.clientX / Math.max(1, width);
      pointerY = e.clientY / Math.max(1, height);
    },
    { passive: true }
  );

  resize();
  if (prefersReduced) {
    drawFrame(0, true);
  } else {
    startLoop();
  }
})();

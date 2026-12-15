/* ==========================================================================
   KSIS 인터랙티브 우주 배경: 별빛 + 별자리 연결선 + 스크롤 패럴랙스 + 유성
   ========================================================================== */
(function () {
  const canvas = document.getElementById('orbital-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let bgStars = [];
  let nodes = [];
  let shootingStars = [];

  let pointerX = 0.5;
  let pointerY = 0.5;
  let targetScrollY = window.scrollY || 0;
  let smoothScrollY = targetScrollY;
  let nextMeteorAt = 2400;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initUniverse();
  }

  function initUniverse() {
    // 1. 배경 원거리 별빛 (깊이감 있는 다층 패럴랙스)
    const starCount = Math.min(200, Math.max(85, Math.floor((width * height) / 9500)));
    bgStars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.35,
      baseAlpha: Math.random() * 0.55 + 0.22,
      twinkleSpeed: Math.random() * 0.0022 + 0.0006,
      phase: Math.random() * Math.PI * 2,
      parallax: Math.random() * 0.22 + 0.04,
      tint: Math.random() > 0.72 ? '#7dd3fc' : '#f1f5f9'
    }));

    // 2. 점과 점을 이어 별자리를 만드는 인터랙티브 노드 별들
    const nodeCount = Math.min(44, Math.max(20, Math.floor((width * height) / 36000)));
    nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.8 + 1.2,
      parallax: Math.random() * 0.32 + 0.14,
      tint: Math.random() > 0.35 ? '#38bdf8' : '#a5b4fc'
    }));
  }

  function spawnMeteor() {
    const startX = Math.random() * width * 0.8 + width * 0.1;
    const startY = Math.random() * height * 0.35;
    const speed = Math.random() * 6 + 7;
    const angle = Math.PI * (0.16 + Math.random() * 0.14);
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: Math.random() * 75 + 65,
      life: 1
    });
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);

    // 스크롤 값을 부드럽게 보간해 화면을 내릴 때 우주 유영 느낌 구현
    smoothScrollY += (targetScrollY - smoothScrollY) * 0.08;
    const mx = (pointerX - 0.5) * 26;
    const my = (pointerY - 0.5) * 20;

    // 1) 원거리 별빛 렌더링
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const twinkle = prefersReduced ? 0 : Math.sin(now * s.twinkleSpeed + s.phase) * 0.3;
      const alpha = Math.max(0.1, Math.min(0.98, s.baseAlpha + twinkle));

      const sx = (s.x + mx * s.parallax + width) % width;
      const sy = ((s.y - smoothScrollY * s.parallax + my * s.parallax) % height + height) % height;

      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.tint;
      ctx.globalAlpha = alpha;
      ctx.fill();
    }

    // 2) 별자리 노드 위치 계산 + 점과 점을 잇는 선 렌더링
    const linkDist = Math.min(185, Math.max(125, width * 0.13));
    const renderedNodes = [];

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!prefersReduced) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      const rx = ((n.x + mx * n.parallax * 1.4) % width + width) % width;
      const ry = ((n.y - smoothScrollY * n.parallax + my * n.parallax * 1.4) % height + height) % height;
      renderedNodes.push({ x: rx, y: ry, r: n.r, tint: n.tint });
    }

    // 가까운 별자리 점들을 빛나는 선으로 연결
    for (let i = 0; i < renderedNodes.length; i++) {
      const a = renderedNodes[i];
      for (let j = i + 1; j < renderedNodes.length; j++) {
        const b = renderedNodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          const strength = 1 - dist / linkDist;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(strength * 0.34).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.globalAlpha = 1;
          ctx.stroke();
        }
      }

      // 포인터(마우스) 근처의 별자리도 은은하게 연결
      const pmx = pointerX * width;
      const pmy = pointerY * height;
      const pDist = Math.hypot(a.x - pmx, a.y - pmy);
      if (pDist < linkDist * 1.15) {
        const pStrength = 1 - pDist / (linkDist * 1.15);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pmx, pmy);
        ctx.strokeStyle = `rgba(125, 211, 252, ${(pStrength * 0.28).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    }

    // 별자리 꼭짓점 별 발광 렌더링
    for (let i = 0; i < renderedNodes.length; i++) {
      const p = renderedNodes[i];
      const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
      halo.addColorStop(0, 'rgba(125, 211, 252, 0.55)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = halo;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3) 스크롤에 반응해 회전·이동하는 대형 전략 위성 궤도 아크
    const scrollProgress = smoothScrollY / Math.max(1, document.documentElement.scrollHeight - height);
    const orbitCx = width * (0.76 - scrollProgress * 0.24);
    const orbitCy = height * (0.28 + scrollProgress * 0.34);
    const rx = Math.max(width, height) * 0.5;
    const ry = rx * 0.32;
    const tilt = -0.34 + scrollProgress * 0.42;

    ctx.save();
    ctx.translate(orbitCx, orbitCy);
    ctx.rotate(tilt);

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 9]);
    ctx.stroke();
    ctx.setLineDash([]);

    const satAngle = prefersReduced ? 0.8 : (now * 0.00016 + scrollProgress * 2.2) % (Math.PI * 2);
    const satX = Math.cos(satAngle) * rx;
    const satY = Math.sin(satAngle) * ry;

    const satGlow = ctx.createRadialGradient(satX, satY, 0, satX, satY, 22);
    satGlow.addColorStop(0, 'rgba(56, 189, 248, 0.78)');
    satGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = satGlow;
    ctx.beginPath();
    ctx.arc(satX, satY, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(satX, satY, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4) 가끔 우주를 스쳐 지나가는 유성(Shooting Star)
    if (!prefersReduced) {
      if (now > nextMeteorAt) {
        spawnMeteor();
        nextMeteorAt = now + 4500 + Math.random() * 5500;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.018;

        if (m.life <= 0 || m.x > width + 100 || m.y > height + 100) {
          shootingStars.splice(i, 1);
          continue;
        }

        const tailX = m.x - m.vx * (m.len / 10);
        const tailY = m.y - m.vy * (m.len / 10);
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(224, 242, 254, ${(m.life * 0.9).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }
    }

    if (!prefersReduced) {
      window.requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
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
  window.requestAnimationFrame(drawFrame);
})();

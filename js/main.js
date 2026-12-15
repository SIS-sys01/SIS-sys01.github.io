/* ==========================================================================
   KSIS 메인 스크립트 — 카드 렌더링, 대표 아이콘, 새 탭 보장, 스크롤 액티비티
   ========================================================================== */
(function () {
  const madeGrid = document.getElementById('made-grid');
  const filterTabs = document.getElementById('filter-tabs');
  const gositeContainer = document.getElementById('gosite-container');
  const searchInput = document.getElementById('site-search');
  const clockEl = document.getElementById('mission-clock');
  const statProjects = document.getElementById('stat-projects');
  const statSites = document.getElementById('stat-sites');
  const yearEl = document.getElementById('current-year');
  const progressBar = document.getElementById('scroll-progress');
  const satStage = document.getElementById('satellite-stage');

  let activeCategory = 'all';
  let searchQuery = '';

  /* 1. 실시간 한국 표준시(KST) 관제 시계 */
  function updateClock() {
    if (!clockEl) return;
    const kst = new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());
    clockEl.textContent = `KST ${kst}`;
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. 히어로 텔레메트리 수치 자동 반영 */
  const totalSites = GOSITE_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
  if (statProjects) statProjects.textContent = `${MADE_BY_SIS.length} APP`;
  if (statSites) statSites.textContent = `${totalSites} NODES`;

  /* 3. Made by SIS 컴팩트 카드 렌더링 */
  function renderMadeBySis() {
    if (!madeGrid) return;

    madeGrid.innerHTML = MADE_BY_SIS.map((app) => {
      const tagsHtml = app.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('');
      return `
        <article class="glass-card project-card">
          <div class="project-top">
            <span class="project-code">${escapeHtml(app.code)} · ${escapeHtml(app.platform)}</span>
            <span class="project-status">${escapeHtml(app.status)}</span>
          </div>
          <div class="project-header">
            <div class="project-emblem" aria-hidden="true">
              <svg viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="15.5" r="8.5" stroke="currentColor" stroke-width="1.8" />
                <path d="M14 15.5V10.5M14 15.5L17.5 17.5" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
                <path d="M11 4.5h6M14 4.5V7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
              </svg>
            </div>
            <div>
              <h3 class="project-title">${escapeHtml(app.name)}</h3>
              <p class="project-subtitle">${escapeHtml(app.subtitle)}</p>
            </div>
          </div>
          <p class="project-desc">${escapeHtml(app.description)}</p>
          <div class="tag-row">${tagsHtml}</div>
        </article>
      `;
    }).join('');
  }

  /* 4. Go to Site 카테고리 필터 탭 */
  function renderFilterTabs() {
    if (!filterTabs) return;

    const tabs = [
      { id: 'all', label: `전체 (${totalSites})` },
      ...GOSITE_CATEGORIES.map((cat) => ({
        id: cat.id,
        label: `${cat.title} (${cat.items.length})`
      }))
    ];

    filterTabs.innerHTML = tabs
      .map(
        (tab) => `
        <button
          type="button"
          class="filter-btn ${tab.id === activeCategory ? 'active' : ''}"
          data-cat="${tab.id}"
          role="tab"
          aria-selected="${tab.id === activeCategory}"
        >${escapeHtml(tab.label)}</button>
      `
      )
      .join('');

    filterTabs.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat || 'all';
        renderFilterTabs();
        renderGoSites();
      });
    });
  }

  /* 5. Go to Site 카드 렌더링 (사이트 실제 대표 파비콘 + 새 탭 오픈 보장) */
  function buildFaviconUrl(site) {
    const host = site.iconHost || site.domain.split('/')[0];
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
  }

  function renderGoSites() {
    if (!gositeContainer) return;

    const query = searchQuery.trim().toLowerCase();

    const blocks = GOSITE_CATEGORIES.filter((cat) => activeCategory === 'all' || cat.id === activeCategory)
      .map((cat) => {
        const filteredItems = cat.items.filter((item) => {
          if (!query) return true;
          const haystack = `${item.name} ${item.koName} ${item.desc} ${item.domain} ${cat.title}`.toLowerCase();
          return haystack.includes(query);
        });

        if (filteredItems.length === 0) return '';

        const cardsHtml = filteredItems
          .map((site) => {
            const iconHtml = site.customSvg
              ? site.customSvg
              : `<img
                    class="site-favicon"
                    src="${escapeHtml(buildFaviconUrl(site))}"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerpolicy="no-referrer"
                  />
                  <span class="site-monogram">${escapeHtml(site.monogram)}</span>`;
            return `
              <a
                href="${escapeHtml(site.url)}"
                target="_blank"
                rel="noopener noreferrer"
                class="site-card ${cat.featured ? 'is-featured' : ''}"
                style="--card-accent: ${escapeHtml(site.accent)}"
                data-external-url="${escapeHtml(site.url)}"
              >
                <div class="site-icon" aria-hidden="true">
                  ${iconHtml}
                </div>
                <div class="site-info">
                  <div class="site-name-row">
                    <span class="site-name">${escapeHtml(site.name)}</span>
                    ${site.koName && site.koName !== site.name ? `<span class="site-ko">${escapeHtml(site.koName)}</span>` : ''}
                  </div>
                  <p class="site-desc">${escapeHtml(site.desc)}</p>
                  <span class="site-domain">${escapeHtml(site.domain)}</span>
                </div>
                <span class="site-ext" aria-hidden="true" title="새 탭에서 열기">
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M7 13 14 6m0 0H8.5M14 6v5.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </a>
            `;
          })
          .join('');

        return `
          <div class="category-block">
            <div class="category-header">
              <span class="category-badge">${escapeHtml(cat.badge)}</span>
              <h3 class="category-title">${escapeHtml(cat.title)}</h3>
              <span class="category-en">${escapeHtml(cat.enTitle)}</span>
            </div>
            <div class="site-grid ${cat.featured ? 'featured-grid' : ''}">
              ${cardsHtml}
            </div>
          </div>
        `;
      })
      .filter(Boolean)
      .join('');

    gositeContainer.innerHTML =
      blocks ||
      `<div class="empty-state">검색어 "<strong>${escapeHtml(searchQuery)}</strong>"에 해당하는 사이트가 없습니다. 다른 키워드로 찾아보세요.</div>`;

    // 대표 아이콘 로딩 실패 시 또는 기본 지구본 아이콘일 경우 모노그램 백업 활성화
    gositeContainer.querySelectorAll('.site-favicon').forEach((img) => {
      img.addEventListener('error', () => {
        const box = img.closest('.site-icon');
        if (box) box.classList.add('fallback-mode');
      });
      img.addEventListener('load', () => {
        if (img.naturalWidth <= 16 && img.naturalHeight <= 16) {
          const box = img.closest('.site-icon');
          if (box) box.classList.add('fallback-mode');
        }
      });
    });

    // 새 탭 / 새 창 오픈 이중 보장 (현재 KSIS 화면이 절대 날아가지 않도록 보호)
    gositeContainer.querySelectorAll('.site-card[data-external-url]').forEach((card) => {
      card.addEventListener('click', (e) => {
        // Ctrl/Shift/휠클릭 등 브라우저 기본 새 탭 동작은 그대로 존중
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const url = card.getAttribute('data-external-url');
        if (!url) return;
        const popup = window.open(url, '_blank', 'noopener,noreferrer');
        if (popup) {
          e.preventDefault();
        }
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      renderGoSites();
    });
  }

  /* 6. 스크롤 진행도 바 + 히어로 위성 미세 패럴랙스 + 섹션 등장 액티비티 */
  function onScroll() {
    const scrollTop = window.scrollY || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));

    if (progressBar) {
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (satStage && scrollTop < 700) {
      const yShift = scrollTop * 0.08;
      const rot = scrollTop * 0.015;
      satStage.style.transform = `translateY(${yShift.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 7. 모바일 메뉴 토글 & 현재 섹션 활성 표시 */
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const sections = ['about', 'made', 'gosite']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0.05 }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  renderMadeBySis();
  renderFilterTabs();
  renderGoSites();
})();

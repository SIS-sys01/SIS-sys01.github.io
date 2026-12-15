/* ==========================================================================
   KSIS 메인 스크립트 — 카드 렌더링, GoSite 필터/검색, KST 궤도 시계, 내비게이션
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

  let activeCategory = 'all';
  let searchQuery = '';

  /* 1. 실시간 한국 표준시(KST) 관제 시계 */
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const kst = new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(now);
    clockEl.textContent = `KST ${kst}`;
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. 히어로 상단 텔레메트리 카운트 자동 반영 */
  const totalSites = GOSITE_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
  if (statProjects) statProjects.textContent = `${MADE_BY_SIS.length} APP`;
  if (statSites) statSites.textContent = `${totalSites} NODES`;

  /* 3. Made by SIS 카드 렌더링 */
  function renderMadeBySis() {
    if (!madeGrid) return;

    const projectCards = MADE_BY_SIS.map((app) => {
      const featuresHtml = app.features.map((feat) => `<li>${escapeHtml(feat)}</li>`).join('');
      const tagsHtml = app.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('');

      return `
        <article class="glass-card project-card">
          <div class="card-corner tl"></div>
          <div class="card-corner br"></div>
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
          <ul class="feature-list">${featuresHtml}</ul>
          <div class="tag-row">${tagsHtml}</div>
        </article>
      `;
    }).join('');

    const futureSlotHtml = `
      <aside class="glass-card future-slot" aria-label="다음 프로젝트 예정 슬롯">
        <div class="future-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </div>
        <h3>NEXT PAYLOAD</h3>
        <p>새로운 SIS 프로젝트가 완성되면 이 궤도 슬롯에 순차적으로 배치됩니다.</p>
      </aside>
    `;

    madeGrid.innerHTML = projectCards + futureSlotHtml;
  }

  /* 4. GoSite 카테고리 필터 탭 렌더링 */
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

  /* 5. GoSite 사이트 카드 렌더링 */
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
          .map(
            (site) => `
            <a
              href="${escapeHtml(site.url)}"
              target="_blank"
              rel="noopener noreferrer"
              class="site-card ${cat.featured ? 'is-featured' : ''}"
              style="--card-accent: ${escapeHtml(site.accent)}"
            >
              <div class="site-icon" aria-hidden="true">${escapeHtml(site.monogram)}</div>
              <div class="site-info">
                <div class="site-name-row">
                  <span class="site-name">${escapeHtml(site.name)}</span>
                  ${site.koName && site.koName !== site.name ? `<span class="site-ko">${escapeHtml(site.koName)}</span>` : ''}
                </div>
                <p class="site-desc">${escapeHtml(site.desc)}</p>
                <span class="site-domain">${escapeHtml(site.domain)}</span>
              </div>
              <span class="site-ext" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M7 13 14 6m0 0H8.5M14 6v5.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
            </a>
          `
          )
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
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      renderGoSites();
    });
  }

  /* 6. 모바일 메뉴 토글 & 스크롤 시 활성 메뉴 표시 */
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
    const observer = new IntersectionObserver(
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
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
    );
    sections.forEach((sec) => observer.observe(sec));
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

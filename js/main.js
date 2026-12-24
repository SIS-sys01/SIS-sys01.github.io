/* ==========================================================================
   KSIS 메인 스크립트 — 상위 3개+더보기, 허브 하위앱 5개, 메타 뱃지, 접기/펼치기
   ========================================================================== */
(function () {
  const MADE_PREVIEW_LIMIT = 3;

  const madeGrid = document.getElementById('made-grid');
  const madeHeadControls = document.getElementById('made-head-controls');
  const madeFooterControls = document.getElementById('made-footer-controls');
  const filterTabs = document.getElementById('filter-tabs');
  const gositeContainer = document.getElementById('gosite-container');
  const searchInput = document.getElementById('site-search');
  const clockEl = document.getElementById('mission-clock');
  const statProjects = document.getElementById('stat-projects');
  const statSites = document.getElementById('stat-sites');
  const yearEl = document.getElementById('current-year');
  const progressBar = document.getElementById('scroll-progress');
  const satStage = document.getElementById('satellite-stage');
  const appModal = document.getElementById('app-modal');
  const appModalClose = document.getElementById('app-modal-close');
  const modalAppCode = document.getElementById('modal-app-code');
  const modalAppTitle = document.getElementById('modal-app-title');
  const modalAppSubtitle = document.getElementById('modal-app-subtitle');
  const modalAppBody = document.getElementById('app-modal-body');
  const shareModal = document.getElementById('share-modal');
  const shareModalPanel = document.getElementById('share-modal-panel');
  const shareModalCode = document.getElementById('share-modal-code');
  const shareModalTitle = document.getElementById('share-modal-title');
  const shareModalSubtitle = document.getElementById('share-modal-subtitle');
  const shareModalClose = document.getElementById('share-modal-close');
  const headerShareBtn = document.getElementById('header-share-btn');
  const footerShareBtn = document.getElementById('footer-share-btn');
  const shareUrlInput = document.getElementById('share-url-input');
  const shareCopyBtn = document.getElementById('share-copy-btn');
  const shareNativeBtn = document.getElementById('share-native-btn');
  const shareGmailBtn = document.getElementById('share-gmail-btn');
  const shareNaverMailBtn = document.getElementById('share-naver-mail-btn');
  const shareToast = document.getElementById('share-toast');

  const SITE_CANONICAL_URL = 'https://sis-sys01.github.io/';
  const SHARE_TITLE = 'KSIS · Korea Strategic Intelligence Satellite';
  const SHARE_TEXT = '대한민국 전략 위성(KSIS) 개인 디지털 관제 허브 — Tactical Hub & Made by SIS';

  /* Day/Night 브리핑 & 전용 메일 구독 요소 */
  const heroTicker = document.getElementById('hero-ticker');
  const openActiveBriefBtn = document.getElementById('open-active-briefing');
  const activeBriefIcon = document.getElementById('active-briefing-icon');
  const activeBriefTitle = document.getElementById('active-briefing-title');
  const activeBriefSub = document.getElementById('active-briefing-sub');
  const openSubscribeBtn = document.getElementById('open-subscribe-modal');
  const briefingModal = document.getElementById('briefing-modal');
  const dossierShell = document.getElementById('dossier-shell');
  const briefingModalClose = document.getElementById('briefing-modal-close');
  const briefingModalCloseBottom = document.getElementById('briefing-modal-close-bottom');
  const briefingScrollBody = document.getElementById('briefing-scroll-body');
  const briefingScrollTopBtn = document.getElementById('briefing-scroll-top');
  const briefingDocId = document.getElementById('briefing-doc-id');
  const briefingUpdatedAt = document.getElementById('briefing-updated-at');
  const briefingModalTitle = document.getElementById('briefing-modal-title');
  const briefingSummary = document.getElementById('briefing-summary');
  const briefingSlotBadge = document.getElementById('briefing-slot-badge');
  const briefingRegionSelect = document.getElementById('briefing-region-select');
  const briefingWeatherBox = document.getElementById('briefing-weather-box');
  const briefingMarketGrid = document.getElementById('briefing-market-grid');
  const briefingMoversGrid = document.getElementById('briefing-movers-grid');
  const briefingIssuesWrap = document.getElementById('briefing-issues-wrap');
  const briefingMarketIssues = document.getElementById('briefing-market-issues');
  const briefingFeedLabel = document.getElementById('briefing-feed-label');
  const briefingNewsTabs = document.getElementById('briefing-news-tabs');
  const briefingNewsList = document.getElementById('briefing-news-list');
  const readerModal = document.getElementById('reader-modal');
  const readerModalClose = document.getElementById('reader-modal-close');
  const readerTypeBadge = document.getElementById('reader-type-badge');
  const readerSourceMeta = document.getElementById('reader-source-meta');
  const readerModalTitle = document.getElementById('reader-modal-title');
  const readerModalBody = document.getElementById('reader-modal-body');
  const subscribeModal = document.getElementById('subscribe-modal');
  const subscribeModalPanel = document.getElementById('subscribe-modal-panel');
  const subscribeModalCode = document.getElementById('subscribe-modal-code');
  const subscribeModalTitle = document.getElementById('subscribe-modal-title');
  const subscribeModalSubtitle = document.getElementById('subscribe-modal-subtitle');
  const subscribeModalClose = document.getElementById('subscribe-modal-close');
  const subForm = document.getElementById('briefing-subscribe-form');
  const subRegionSelect = document.getElementById('sub-region');
  const subSubmitBtn = document.getElementById('sub-submit-btn');
  const subToast = document.getElementById('sub-toast');
  const openCareerBtn = document.getElementById('open-career-modal');
  const careerModal = document.getElementById('career-modal');
  const careerModalShell = document.getElementById('career-modal-shell');
  const careerModalClose = document.getElementById('career-modal-close');
  const careerScrollBody = document.getElementById('career-scroll-body');
  const careerScrollTop = document.getElementById('career-scroll-top');
  const careerTabsEl = document.getElementById('career-tabs');
  const careerSearchForm = document.getElementById('career-search-form');
  const careerQueryInput = document.getElementById('career-query-input');
  const careerRegionWrap = document.getElementById('career-region-wrap');
  const careerRegionTrigger = document.getElementById('career-region-trigger');
  const careerRegionLabel = document.getElementById('career-region-label');
  const careerRegionPanel = document.getElementById('career-region-panel');
  const careerRegionChecks = document.getElementById('career-region-checks');
  const careerRegionReset = document.getElementById('career-region-reset');
  const careerRegionDone = document.getElementById('career-region-done');
  const careerExpWrap = document.getElementById('career-exp-wrap');
  const careerExpTrigger = document.getElementById('career-exp-trigger');
  const careerExpLabel = document.getElementById('career-exp-label');
  const careerExpPanel = document.getElementById('career-exp-panel');
  const careerExpChecks = document.getElementById('career-exp-checks');
  const careerExpReset = document.getElementById('career-exp-reset');
  const careerExpDone = document.getElementById('career-exp-done');
  const careerQuickChips = document.getElementById('career-quick-chips');
  const careerSummaryBar = document.getElementById('career-summary-bar');
  const careerRecentRow = document.getElementById('career-recent-row');
  const careerTableWrap = document.getElementById('career-table-wrap');
  const careerUpdatedMeta = document.getElementById('career-updated-meta');

  let briefingData = null;
  let activeBriefingSlot = getCurrentKstSlot();
  let activeNewsTab = 'hub'; // 기본 첫 탭: Tactical Hub
  let selectedRegionId = 'seoul';
  try {
    selectedRegionId = window.localStorage.getItem('ksis_region') || 'seoul';
  } catch {}

  /* 한국 시간(KST) 기준 07:30~17:59 -> day, 18:00~07:29 -> night */
  function getCurrentKstSlot() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(new Date());
    const h = parseInt((parts.find((p) => p.type === 'hour') || {}).value || '0', 10);
    const m = parseInt((parts.find((p) => p.type === 'minute') || {}).value || '0', 10);
    const mins = h * 60 + m;
    return mins >= 7 * 60 + 30 && mins < 18 * 60 ? 'day' : 'night';
  }

  function syncActiveBriefingButton() {
    if (!openActiveBriefBtn) return;
    const slot = getCurrentKstSlot();
    const isDay = slot === 'day';
    openActiveBriefBtn.classList.toggle('is-day', isDay);
    openActiveBriefBtn.classList.toggle('is-night', !isDay);
    if (activeBriefIcon) activeBriefIcon.textContent = isDay ? '☀' : '🌙';
    if (activeBriefTitle) activeBriefTitle.textContent = isDay ? '데이 브리핑' : '나이트 브리핑';
    if (activeBriefSub) activeBriefSub.textContent = isDay ? '07:30 KST' : '18:00 KST';
    openActiveBriefBtn.title = isDay ? '오전 07:30 데이 브리핑 상세 보기' : '저녁 18:00 나이트 브리핑 상세 보기';
  }
  syncActiveBriefingButton();
  window.setInterval(syncActiveBriefingButton, 30000);

  let madeExpanded = false;
  let activeCategory = 'all';
  let searchQuery = '';

  // 카테고리별 열림/접힘 상태 (초기값: 주요 포털·AI만 true, 업무·영상·게임·기타는 false)
  const openState = {};
  GOSITE_CATEGORIES.forEach((cat) => {
    openState[cat.id] = Boolean(cat.defaultOpen);
  });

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

  /* 3. Made by SIS (항상 상위 3개 고정 + 4개 이상 시 '··· 더보기' / 접기 버튼) */
  function renderMadeBySis() {
    if (!madeGrid) return;

    const hasMore = MADE_BY_SIS.length > MADE_PREVIEW_LIMIT;
    const hiddenCount = Math.max(0, MADE_BY_SIS.length - MADE_PREVIEW_LIMIT);
    const visibleApps = madeExpanded ? MADE_BY_SIS : MADE_BY_SIS.slice(0, MADE_PREVIEW_LIMIT);

    madeGrid.innerHTML = visibleApps
      .map((app, appIdx) => {
        const tagsHtml = app.tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('');
        return `
          <article class="glass-card project-card wf-host" style="--wf-delay: ${260 + appIdx * 320}ms;" role="button" tabindex="0" data-app-id="${escapeHtml(app.id)}" aria-label="${escapeHtml(app.name)} 상세 안내 열기">
            <svg class="wf-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0.5" y="0.5" width="99" height="99" rx="3" ry="3" pathLength="100" /></svg>
            <div class="project-top">
              <span class="project-code">${escapeHtml(app.code)} · ${escapeHtml(app.platform)}</span>
              <span class="project-status">${escapeHtml(app.status)}</span>
            </div>
            <div class="project-header">
              <div class="project-emblem" aria-hidden="true">
                ${
                  app.actionModal === 'career'
                    ? `<svg viewBox="0 0 28 28" fill="none">
                         <circle cx="14" cy="14" r="9" stroke="currentColor" stroke-width="1.6" opacity="0.7" />
                         <circle cx="14" cy="14" r="4.5" stroke="#34d399" stroke-width="1.6" />
                         <path d="M14 14L20.5 7.5" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
                         <circle cx="14" cy="14" r="1.5" fill="#34d399" />
                       </svg>`
                    : `<svg viewBox="0 0 28 28" fill="none">
                         <circle cx="14" cy="15.5" r="8.5" stroke="currentColor" stroke-width="1.8" />
                         <path d="M14 15.5V10.5M14 15.5L17.5 17.5" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
                         <path d="M11 4.5h6M14 4.5V7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                       </svg>`
                }
              </div>
              <div>
                <h3 class="project-title">${escapeHtml(app.name)}</h3>
                <p class="project-subtitle">${escapeHtml(app.subtitle)}</p>
              </div>
            </div>
            <p class="project-desc">${escapeHtml(app.description)}</p>
            <div class="tag-row">${tagsHtml}</div>
            <div class="project-card-foot">
              <span>${app.actionModal === 'career' ? '레이더 바로 열기' : '상세 사용법 보기'}</span>
              <span aria-hidden="true">↗</span>
            </div>
          </article>
        `;
      })
      .join('');

    madeGrid.querySelectorAll('.project-card[data-app-id]').forEach((card) => {
      const openHandler = () => {
        const appId = card.getAttribute('data-app-id');
        const found = MADE_BY_SIS.find((item) => item.id === appId);
        if (!found) return;
        if (found.actionModal === 'career') {
          openCareerModal();
        } else {
          openAppModal(found);
        }
      };
      card.addEventListener('click', openHandler);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHandler();
        }
      });
    });

    // 섹션 상단 우측 '··· 더보기 / 접기' 버튼
    if (madeHeadControls) {
      if (hasMore) {
        madeHeadControls.innerHTML = madeExpanded
          ? `<button type="button" class="made-toggle-btn is-expanded" id="made-top-toggle">
               <span>접기 · 상위 ${MADE_PREVIEW_LIMIT}개만 보기</span>
               <span class="toggle-chevron" aria-hidden="true">▲</span>
             </button>`
          : `<button type="button" class="made-toggle-btn" id="made-top-toggle">
               <span class="dots-icon" aria-hidden="true">···</span>
               <span>더보기 (+${hiddenCount})</span>
             </button>`;
      } else {
        madeHeadControls.innerHTML = `
          <span class="made-limit-pill mono" title="앱이 4개 이상 등록되면 '··· 더보기'로 자동 전환됩니다">
            <span class="dots-icon" aria-hidden="true">···</span>
            TOP ${MADE_PREVIEW_LIMIT} (${MADE_BY_SIS.length}/${MADE_PREVIEW_LIMIT})
          </span>
        `;
      }
    }

    // 펼쳐졌을 때 하단에도 편하게 바로 접을 수 있는 버튼 제공
    if (madeFooterControls) {
      if (hasMore && madeExpanded) {
        madeFooterControls.innerHTML = `
          <button type="button" class="made-collapse-bar" id="made-bottom-toggle">
            <span>나머지 앱 접기 (대표 상위 ${MADE_PREVIEW_LIMIT}개만 유지)</span>
            <span aria-hidden="true">▲</span>
          </button>
        `;
      } else if (hasMore && !madeExpanded) {
        madeFooterControls.innerHTML = `
          <button type="button" class="made-expand-bar" id="made-bottom-toggle">
            <span class="dots-icon" aria-hidden="true">···</span>
            <span>만든 앱 전체 펼쳐보기 (+${hiddenCount}개 더 있음)</span>
          </button>
        `;
      } else {
        madeFooterControls.innerHTML = '';
      }
    }

    const toggleMade = () => {
      const wasExpanded = madeExpanded;
      madeExpanded = !madeExpanded;
      renderMadeBySis();
      if (wasExpanded) {
        const madeSec = document.getElementById('made');
        if (madeSec) madeSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    const topBtn = document.getElementById('made-top-toggle');
    const bottomBtn = document.getElementById('made-bottom-toggle');
    if (topBtn) topBtn.addEventListener('click', toggleMade);
    if (bottomBtn) bottomBtn.addEventListener('click', toggleMade);
  }

  /* 3-1. Made by SIS 앱 상세 안내 팝업 열기 / 닫기 */
  function openAppModal(app) {
    if (!appModal || !modalAppBody) return;
    if (modalAppCode) modalAppCode.textContent = `${app.code} · ${app.platform}`;
    if (modalAppTitle) modalAppTitle.textContent = app.name;
    if (modalAppSubtitle) modalAppSubtitle.textContent = app.subtitle;

    const details = app.details || {};
    const modesHtml =
      details.modes && details.modes.length > 0
        ? `<div>
             <div class="modal-section-label">CORE MODES</div>
             <div class="modal-modes-grid">
               ${details.modes
                 .map(
                   (m) => `<div class="modal-mode-box">
                             <h4>${escapeHtml(m.title)}</h4>
                             <p>${escapeHtml(m.desc)}</p>
                           </div>`
                 )
                 .join('')}
             </div>
           </div>`
        : '';

    const highlightsHtml =
      details.highlights && details.highlights.length > 0
        ? `<div>
             <div class="modal-section-label">KEY FEATURES</div>
             <ul class="modal-highlight-list">
               ${details.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
             </ul>
           </div>`
        : '';

    const linksHtml =
      details.links && details.links.length > 0
        ? `<div class="modal-links-row">
             ${details.links
               .map(
                 (l) => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${escapeHtml(l.label)} ↗</a>`
               )
               .join('')}
           </div>`
        : '';

    const releaseHtml = details.releaseNote
      ? `<div class="modal-release-bar">
           <span>${escapeHtml(details.releaseNote)}</span>
           ${linksHtml}
         </div>`
      : linksHtml;

    modalAppBody.innerHTML = `<p class="project-desc">${escapeHtml(app.description)}</p>${modesHtml}${highlightsHtml}${releaseHtml}`;
    appModal.hidden = false;
    syncModalState();
    if (appModalClose) appModalClose.focus();
  }

  /* 팝업(모달) 열림 상태에 맞춰 배경 스크롤 잠금 + 우주 배경 캔버스 자동 일시정지/재개 */
  function syncModalState() {
    const anyOpen = [appModal, shareModal, briefingModal, readerModal, subscribeModal, careerModal].some(
      (m) => m && !m.hidden
    );
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    document.body.classList.toggle('modal-open', anyOpen);
    if (window.KSIS_ORBITAL_BG && typeof window.KSIS_ORBITAL_BG.setPaused === 'function') {
      window.KSIS_ORBITAL_BG.setPaused(anyOpen);
    }
  }

  function closeAppModal() {
    if (!appModal || appModal.hidden) return;
    appModal.hidden = true;
    syncModalState();
  }

  if (appModal && appModalClose) {
    appModalClose.addEventListener('click', closeAppModal);
    appModal.addEventListener('click', (e) => {
      if (e.target === appModal) closeAppModal();
    });
  }

  /* 3-2. 홈페이지 공유 & PC <-> 스마트폰 전송 팝업 */
  let toastTimer = null;
  function showShareToast(msg) {
    if (!shareToast) return;
    shareToast.textContent = msg;
    shareToast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      shareToast.hidden = true;
    }, 3200);
  }

  async function copySiteUrl() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(SITE_CANONICAL_URL);
      } else if (shareUrlInput) {
        shareUrlInput.select();
        document.execCommand('copy');
      }
      if (shareCopyBtn) {
        shareCopyBtn.textContent = '✓ 복사됨';
        shareCopyBtn.classList.add('is-copied');
        window.setTimeout(() => {
          shareCopyBtn.textContent = '주소 복사';
          shareCopyBtn.classList.remove('is-copied');
        }, 2000);
      }
      showShareToast('✓ 주소가 복사되었습니다! 카톡·메일·메모장에 바로 붙여넣기 하세요.');
    } catch {
      if (shareUrlInput) {
        shareUrlInput.focus();
        shareUrlInput.select();
      }
      showShareToast('위 주소창을 길게 눌러 복사해 주세요.');
    }
  }

  function openShareModal() {
    if (!shareModal) return;
    const subject = encodeURIComponent(`[KSIS] ${SHARE_TITLE}`);
    const body = encodeURIComponent(`${SHARE_TEXT}\n\n접속 주소: ${SITE_CANONICAL_URL}`);

    if (shareUrlInput) shareUrlInput.value = SITE_CANONICAL_URL;
    if (shareGmailBtn) {
      shareGmailBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
    }

    // 스마트폰/태블릿 등 모바일 환경에서 기본 공유 시트(navigator.share)를 지원할 때만 표시
    if (shareNativeBtn) {
      const isTouchMobile =
        window.matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      shareNativeBtn.hidden = !(Boolean(navigator.share) && isTouchMobile);
    }

    if (siteNav) siteNav.classList.remove('open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    shareModal.hidden = false;
    syncModalState();
    if (typeof runShareModalFX === 'function') runShareModalFX();
    if (shareModalClose) shareModalClose.focus();
  }

  function closeShareModal() {
    if (!shareModal || shareModal.hidden) return;
    if (typeof stopShareModalFX === 'function') stopShareModalFX();
    shareModal.hidden = true;
    syncModalState();
  }

  if (headerShareBtn) headerShareBtn.addEventListener('click', openShareModal);
  if (footerShareBtn) footerShareBtn.addEventListener('click', openShareModal);
  if (shareModal && shareModalClose) {
    shareModalClose.addEventListener('click', closeShareModal);
    shareModal.addEventListener('click', (e) => {
      if (e.target === shareModal) closeShareModal();
    });
  }
  if (shareCopyBtn) shareCopyBtn.addEventListener('click', copySiteUrl);
  if (shareNaverMailBtn) {
    shareNaverMailBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(SITE_CANONICAL_URL).catch(() => {});
      }
      showShareToast('✓ 주소가 자동 복사되었습니다 — 네이버 메일 본문에 붙여넣기(Ctrl+V) 하세요!');
    });
  }
  if (shareUrlInput) {
    shareUrlInput.addEventListener('click', () => shareUrlInput.select());
  }
  if (shareNativeBtn) {
    shareNativeBtn.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: SHARE_TITLE,
            text: SHARE_TEXT,
            url: SITE_CANONICAL_URL
          });
          showShareToast('✓ 공유 창을 열었습니다.');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await copySiteUrl();
    });
  }

  /* 4. Go to Site 카테고리 필터 탭 (순서: 주요 포털 -> AI -> 업무 -> 영상 -> 게임 -> 기타) */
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
        const chosen = btn.dataset.cat || 'all';
        if (chosen === 'all' || chosen === activeCategory) {
          // '전체' 클릭 또는 현재 선택된 탭을 다시 클릭하면 모두 접힌 깔끔한 기본 화면으로 복귀
          activeCategory = 'all';
          GOSITE_CATEGORIES.forEach((cat) => {
            openState[cat.id] = false;
          });
        } else {
          // 특정 분류 탭 클릭 시 아래 프레임이 해당 분류로 즉시 전환되어 쫙 펼쳐짐
          activeCategory = chosen;
          openState[chosen] = true;
        }
        renderFilterTabs();
        renderGoSites();
      });
    });
  }

  /* 5. 파비콘 생성 도우미 */
  function buildFaviconUrl(host, size = 128) {
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${size}`;
  }

  /* 6. Go to Site 카드 렌더링 (허브 하위앱 5개 + AI/영상 메타 뱃지 + 기본 접기/펼치기) */
  function renderGoSites() {
    if (!gositeContainer) return;

    const query = searchQuery.trim().toLowerCase();

    const blocks = GOSITE_CATEGORIES.filter((cat) => activeCategory === 'all' || cat.id === activeCategory)
      .map((cat, catIdx) => {
        const filteredItems = cat.items.filter((item) => {
          if (!query) return true;
          const subText = item.subApps ? item.subApps.map((s) => s.name).join(' ') : '';
          const metaText = item.meta ? `${item.meta.country} ${item.meta.signup} ${item.meta.price}` : '';
          const haystack = `${item.name} ${item.koName} ${item.desc} ${item.domain} ${cat.title} ${subText} ${metaText}`.toLowerCase();
          return haystack.includes(query);
        });

        if (filteredItems.length === 0) return '';

        // 검색 중이거나 특정 탭을 선택한 경우에는 자동 펼침, 전체 보기에서는 openState 따름
        const isOpen = query.length > 0 || activeCategory !== 'all' ? true : Boolean(openState[cat.id]);

        const animateDeal = query.length === 0;
        const cardsHtml = filteredItems
          .map((site, cardIdx) => {
            const host = site.iconHost || site.domain.split('/')[0];
            const iconHtml = site.customSvg
              ? site.customSvg
              : `<img
                   class="site-favicon"
                   src="${escapeHtml(buildFaviconUrl(host, 128))}"
                   alt=""
                   loading="lazy"
                   decoding="async"
                   referrerpolicy="no-referrer"
                 />
                 <span class="site-monogram">${escapeHtml(site.monogram)}</span>`;

            // 구글·네이버 허브 하위 서비스 5개 미니 아이콘 바
            const subAppsHtml =
              site.subApps && site.subApps.length > 0
                ? `<div class="sub-apps-bar" aria-label="${escapeHtml(site.name)} 주요 하위 서비스">
                    ${site.subApps
                      .map((sub) => {
                        const subIconHtml = sub.customSvg
                          ? sub.customSvg
                          : `<img
                            class="sub-app-icon"
                            src="${escapeHtml(buildFaviconUrl(sub.iconHost, 64))}"
                            alt=""
                            loading="lazy"
                            decoding="async"
                            referrerpolicy="no-referrer"
                          />`;
                        const subPlayHtml = sub.playUrl
                          ? `<a
                               href="${escapeHtml(sub.playUrl)}"
                               target="_blank"
                               rel="noopener noreferrer"
                               class="sub-app-play"
                               data-external-url="${escapeHtml(sub.playUrl)}"
                               title="${escapeHtml(site.koName)} ${escapeHtml(sub.name)} 앱 (Google Play)"
                               aria-label="${escapeHtml(site.koName)} ${escapeHtml(sub.name)} Google Play 앱 열기"
                             ><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 2.2 13 8 3.2 13.8V2.2Z" fill="currentColor" /></svg><span class="mono">APP</span></a>`
                          : '';
                        return `
                        <div class="sub-app-chip">
                          <a
                            href="${escapeHtml(sub.url)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="sub-app-main"
                            data-external-url="${escapeHtml(sub.url)}"
                            title="${escapeHtml(site.koName)} ${escapeHtml(sub.name)} 웹 새 탭 열기"
                          >
                            ${subIconHtml}
                            <span class="sub-app-name">${escapeHtml(sub.name)}</span>
                          </a>
                          ${subPlayHtml}
                        </div>
                      `;
                      })
                      .join('')}
                  </div>`
                : '';

            // AI·영상 카드 하단 요약 메타 뱃지 (국가 · 가입 · 가격)
            const metaHtml = site.meta
              ? `<div class="site-meta-row" aria-label="서비스 요약 정보">
                   <span class="meta-pill meta-country">${escapeHtml(site.meta.country)}</span>
                   <span class="meta-pill meta-signup">${escapeHtml(site.meta.signup)}</span>
                   <span class="meta-pill meta-price">${escapeHtml(site.meta.price)}</span>
                 </div>`
              : '';

            // 공식 안드로이드 앱이 있는 경우 구글 플레이스토어 바로가기 배지 생성
            const playBadgeHtml = site.playUrl
              ? `<a
                   href="${escapeHtml(site.playUrl)}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="site-play-btn"
                   data-external-url="${escapeHtml(site.playUrl)}"
                   title="${escapeHtml(site.name)} 공식 앱 (Google Play 스토어)"
                   aria-label="${escapeHtml(site.name)} Google Play 스토어 앱 열기"
                 >
                   <svg class="play-tri" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                     <path d="M3.2 2.2 13 8 3.2 13.8V2.2Z" fill="currentColor" />
                   </svg>
                   <span class="mono">APP</span>
                 </a>`
              : '';

            const isComplex = Boolean(subAppsHtml || metaHtml);

            return `
              <div
                class="site-card wf-host ${cat.featured ? 'is-featured' : ''} ${isComplex ? 'has-footer' : ''} ${animateDeal ? 'card-deal' : ''}"
                style="--card-accent: ${escapeHtml(site.accent)}; --wf-color: ${escapeHtml(site.accent)}; --deal-delay: ${Math.min(cardIdx, 12) * 95}ms"
              >
                ${animateDeal ? `<svg class="wf-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0.6" y="0.6" width="98.8" height="98.8" rx="3" ry="3" pathLength="100" /></svg>` : ''}
                <div class="site-card-top">
                  <a
                    href="${escapeHtml(site.url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="site-card-main"
                    data-external-url="${escapeHtml(site.url)}"
                  >
                    <div class="site-icon" aria-hidden="true">${iconHtml}</div>
                    <div class="site-info">
                      <div class="site-name-row">
                        <span class="site-name">${escapeHtml(site.name)}</span>
                        ${site.koName && site.koName !== site.name ? `<span class="site-ko">${escapeHtml(site.koName)}</span>` : ''}
                      </div>
                      <p class="site-desc">${escapeHtml(site.desc)}</p>
                      <span class="site-domain" data-hub-cipher="${escapeHtml(site.domain)}">${escapeHtml(site.domain)}</span>
                    </div>
                  </a>
                  <div class="site-card-actions">
                    ${playBadgeHtml}
                    <a
                      href="${escapeHtml(site.url)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="site-ext"
                      data-external-url="${escapeHtml(site.url)}"
                      aria-label="${escapeHtml(site.name)} 웹사이트 새 탭 열기"
                      title="웹사이트 새 탭 열기"
                    >
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M7 13 14 6m0 0H8.5M14 6v5.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </a>
                  </div>
                </div>
                ${subAppsHtml}
                ${metaHtml}
              </div>
            `;
          })
          .join('');

        const bodyHtml = isOpen
          ? `<div class="category-body">
              <div class="site-grid ${cat.featured ? 'featured-grid' : ''}">
                ${cardsHtml}
              </div>
            </div>`
          : '';

        return `
          <div
            class="category-block wf-host ${isOpen ? 'is-open' : 'is-collapsed'} ${activeCategory !== 'all' ? 'is-focused-frame' : ''} ${animateDeal && !isOpen ? 'row-deal' : ''}"
            data-category="${cat.id}"
            style="--row-delay: ${catIdx * 45}ms"
          >
            ${activeCategory !== 'all' ? `<svg class="wf-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0.4" y="0.4" width="99.2" height="99.2" rx="2.2" ry="2.2" pathLength="100" /></svg>` : ''}
            <button
              type="button"
              class="category-header-btn"
              data-toggle-cat="${cat.id}"
              aria-expanded="${isOpen}"
            >
              <span class="category-badge">${escapeHtml(cat.badge)}</span>
              <span class="category-title" data-hub-type="${escapeHtml(cat.title)}">${escapeHtml(cat.title)}</span>
              <span class="category-count mono">${filteredItems.length}</span>
              <span class="category-en" data-hub-cipher="${escapeHtml(cat.enTitle)}">${escapeHtml(cat.enTitle)}</span>
              <span class="category-toggle-label">
                <span>${isOpen ? '접기' : '펼치기'}</span>
                <span class="chevron" aria-hidden="true">${isOpen ? '▲' : '▼'}</span>
              </span>
            </button>
            ${bodyHtml}
          </div>
        `;
      })
      .filter(Boolean)
      .join('');

    gositeContainer.innerHTML =
      blocks ||
      `<div class="empty-state">검색어 "<strong>${escapeHtml(searchQuery)}</strong>"에 해당하는 사이트가 없습니다. 다른 키워드로 찾아보세요.</div>`;

    // 카테고리 접기/펼치기 클릭 핸들러
    gositeContainer.querySelectorAll('[data-toggle-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catId = btn.getAttribute('data-toggle-cat');
        if (!catId) return;
        // 단일 탭 프레임에서 '접기'를 누르면 전체(모두 접힘) 목록으로 깔끔히 복귀
        if (activeCategory !== 'all') {
          activeCategory = 'all';
          GOSITE_CATEGORIES.forEach((cat) => {
            openState[cat.id] = false;
          });
          renderFilterTabs();
          renderGoSites();
          return;
        }
        // 전체 목록에서 접힌 항목을 누르면 해당 분류 프레임으로 바로 전환 (열린 항목이면 접기)
        if (!openState[catId]) {
          activeCategory = catId;
          openState[catId] = true;
        } else {
          openState[catId] = false;
        }
        renderFilterTabs();
        renderGoSites();
      });
    });

    // 대표 아이콘 로딩 실패 또는 저해상도 기본 아이콘일 때 모노그램 백업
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

    // 특정 하위 카테고리 선택 시 위->아래 순차 암호 해독 & 타자 & 카드 도메인 해독 모션 실행
    if (activeCategory !== 'all' && query.length === 0 && typeof runTacticalHubCategoryFX === 'function') {
      runTacticalHubCategoryFX();
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      renderGoSites();
    });
  }

  /* 7. 스크롤 진행도 바 + 히어로 위성 미세 패럴랙스 + 섹션 등장 액티비티 */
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
  let revealStarted = false;
  function startSectionRevealObserver() {
    if (revealStarted) return;
    revealStarted = true;
    if ('IntersectionObserver' in window && revealEls.length > 0) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          visible.forEach((entry, idx) => {
            const target = entry.target;
            revealObs.unobserve(target);
            window.setTimeout(() => {
              target.classList.add('is-visible');
              if (typeof runPageSectionFX === 'function') {
                runPageSectionFX(target);
              }
            }, idx * 550);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );
      revealEls.forEach((el) => revealObs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }
  // 사용자가 직접 아래로 스크롤하면 즉시 하단 섹션 관찰 개시
  window.addEventListener(
    'scroll',
    () => {
      if ((window.scrollY || 0) > 120) startSectionRevealObserver();
    },
    { passive: true }
  );

  /* 8. 모바일 메뉴 토글 & 현재 섹션 활성 표시 */
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const fabNav = document.getElementById('fab-nav');
  const fabTrigger = document.getElementById('fab-trigger');
  const fabMenu = document.getElementById('fab-menu');
  const fabItems = Array.from(document.querySelectorAll('.fab-menu-item'));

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

  /* 우하단 퀵 메뉴 팝업 (...) 열기/닫기 및 부드러운 이동 */
  function setFabOpen(open) {
    if (!fabTrigger || !fabMenu) return;
    fabTrigger.setAttribute('aria-expanded', String(open));
    fabMenu.hidden = !open;
  }

  if (fabTrigger && fabMenu) {
    fabTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const currentlyOpen = fabTrigger.getAttribute('aria-expanded') === 'true';
      setFabOpen(!currentlyOpen);
    });

    fabItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        const targetId = item.getAttribute('href');
        setFabOpen(false);
        if (targetId === '#top') {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (targetId && targetId.startsWith('#')) {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (fabNav && !fabNav.contains(e.target)) {
        setFabOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setFabOpen(false);
        // 인앱 뷰어(#reader-modal)가 열려 있으면 그것만 먼저 닫아 브리핑 탐색 유지
        if (readerModal && !readerModal.hidden) {
          closeReaderModal();
          return;
        }
        closeAppModal();
        closeShareModal();
        closeBriefingModal();
        closeSubscribeModal();
        closeCareerModal();
        if (document.activeElement === searchInput && searchInput) {
          searchInput.blur();
        }
        return;
      }

      // 키보드 '/' 단축키: Tactical Hub 검색창으로 즉시 이동 & 포커스
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (searchInput) {
          e.preventDefault();
          const hubSec = document.getElementById('hub');
          if (hubSec) hubSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.setTimeout(() => {
            searchInput.focus();
            searchInput.select();
          }, 180);
        }
      }
    });
  }

  const sections = ['about', 'hub', 'made']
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
            fabItems.forEach((item) => {
              item.classList.toggle('active', item.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0.05 }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }

  /* ======================================================================
     9. Day (07:30) / Night (18:00) 브리핑 전광판 + 상세 팝업 + 메일 구독
     ====================================================================== */
  function formatNumber(num, decimals) {
    if (num === null || num === undefined || Number.isNaN(Number(num))) return '--';
    return Number(num).toLocaleString('ko-KR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function formatMarketPrice(m) {
    if (m.price === null || m.price === undefined) return '--';
    const val = formatNumber(m.price, m.decimals || 2);
    if (m.unit === '$') return `$${val}`;
    if (m.unit) return `${val}${m.unit}`;
    return val;
  }

  function formatMarketChange(m) {
    const arrow = m.direction === 'up' ? '▲' : m.direction === 'down' ? '▼' : '-';
    const sign = m.pct > 0 ? '+' : '';
    return `${arrow} ${sign}${Number(m.pct || 0).toFixed(2)}%`;
  }

  function getActiveSnapshot() {
    if (!briefingData) return null;
    return briefingData[activeBriefingSlot] || briefingData[briefingData.latestSlot] || briefingData.day || briefingData.night;
  }

  function getSelectedWeather(snap) {
    if (!snap || !Array.isArray(snap.weather) || snap.weather.length === 0) return null;
    return snap.weather.find((w) => w.id === selectedRegionId) || snap.weather[0];
  }

  function renderHeroTicker() {
    if (!heroTicker || !briefingData) return;
    const latest = briefingData[briefingData.latestSlot] || briefingData.day || briefingData.night;
    if (!latest) return;

    const w = getSelectedWeather(latest);
    const weatherChip = w
      ? `<span class="ticker-chip">
           <span aria-hidden="true">${escapeHtml(w.icon)}</span>
           <span class="ticker-name">${escapeHtml(w.name)}</span>
           <span class="ticker-val">${w.temp !== null ? `${w.temp}°` : '--'}</span>
           <span class="ticker-name">${escapeHtml(w.condition)}</span>
         </span>`
      : '';

    const marketChips = (latest.markets || [])
      .filter((m) => m.ticker)
      .map((m) => {
        const cls = m.direction === 'up' ? 'chg-up' : m.direction === 'down' ? 'chg-down' : 'chg-flat';
        return `<span class="ticker-sep" aria-hidden="true"></span>
                <span class="ticker-chip">
                  <span class="ticker-name">${escapeHtml(m.name)}</span>
                  <span class="ticker-val">${escapeHtml(formatMarketPrice(m))}</span>
                  <span class="ticker-chg ${cls}">${escapeHtml(formatMarketChange(m))}</span>
                </span>`;
      })
      .join('');

    heroTicker.innerHTML = wireframeSvgHtml('#38bdf8') + weatherChip + marketChips;
    syncWireframes(heroTicker);
  }

  function populateRegionSelects(weatherList) {
    if (!Array.isArray(weatherList) || weatherList.length === 0) return;
    const optsHtml = weatherList
      .map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.name)}</option>`)
      .join('');

    if (briefingRegionSelect && briefingRegionSelect.options.length === 0) {
      briefingRegionSelect.innerHTML = optsHtml;
      briefingRegionSelect.value = selectedRegionId;
    }
    if (subRegionSelect && subRegionSelect.options.length === 0) {
      subRegionSelect.innerHTML = optsHtml;
      subRegionSelect.value = selectedRegionId;
    }
  }

  /* ======================================================================
     9-1. 최첨단 회의 보고서 모션 엔진 (암호 해독 · 고속 타자 · 8일 추세선 SVG)
     - 모달을 닫거나 재렌더링할 때 모든 RAF/타이머를 즉시 해제해 메모리 누수 0% 유지
     ====================================================================== */
  const activeFxRafs = new Set();
  const activeFxTimers = new Set();
  let dossierScrollObs = null;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function stopBriefingMotionFX() {
    activeFxRafs.forEach((id) => window.cancelAnimationFrame(id));
    activeFxRafs.clear();
    activeFxTimers.forEach((id) => window.clearTimeout(id));
    activeFxTimers.clear();
    if (dossierScrollObs) {
      dossierScrollObs.disconnect();
      dossierScrollObs = null;
    }
    if (briefingModal) {
      briefingModal.querySelectorAll('.is-decoding, .is-typing-cursor').forEach((el) => {
        el.classList.remove('is-decoding', 'is-typing-cursor');
        el.style.minHeight = '';
      });
    }
  }

  function scheduleFxTimeout(fn, ms, poolSet = activeFxTimers) {
    const id = window.setTimeout(() => {
      poolSet.delete(id);
      fn();
    }, ms);
    poolSet.add(id);
    return id;
  }

  /* 메인 홈페이지 전용 FX 풀 (브리핑 모달을 닫아도 홈페이지 모션이 끊기지 않도록 분리) */
  const pageFxRafs = new Set();
  const pageFxTimers = new Set();

  /* 암호 문자/숫자가 착착 맞춰지며 실제 데이터로 해독되는 모션 (높이 고정 + 한글 폭 보정으로 떨림 제거) */
  function scrambleDecode(el, finalText, opts = {}) {
    if (!el) return;
    const text = String(finalText ?? '');
    if (prefersReducedMotion || !text) {
      el.textContent = text;
      el.style.minHeight = '';
      return;
    }
    const rafPool = opts.rafPool || activeFxRafs;
    const timerPool = opts.timerPool || activeFxTimers;
    const duration = opts.duration || 1650;
    const delay = opts.delay || 0;
    const mode = opts.mode || 'cipher';
    const charset = mode === 'num' ? '0123456789' : '01X#%/<>_ABCDEFGHKMNPRSTVZ';
    const wideCharset = '◈◇▣▤▦▧▨▪▫▓▒░';
    const wideRegex = /[\uAC00-\uD7A3\u3131-\u318E]/;
    const keepRegex = mode === 'num' ? /[^0-9]/ : /[\s·/.,:%°()\-+▲▼]/;

    // 최종 문장의 높이를 먼저 측정해 잠가두면 해독 중 아래 요소들이 위아래로 떨리지 않음
    el.textContent = text;
    const lockedH = Math.ceil(el.getBoundingClientRect().height);
    if (lockedH > 0) el.style.minHeight = `${lockedH}px`;

    const makeScrambled = (lockedCount) => {
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < lockedCount || keepRegex.test(ch)) {
          out += ch;
        } else if (mode !== 'num' && wideRegex.test(ch)) {
          out += wideCharset[Math.floor(Math.random() * wideCharset.length)];
        } else {
          out += charset[Math.floor(Math.random() * charset.length)];
        }
      }
      return out;
    };
    el.textContent = makeScrambled(0);

    scheduleFxTimeout(
      () => {
        const startTime = performance.now();
        let lastTick = 0;
        el.classList.add('is-decoding');

        function frame(now) {
          const progress = Math.min(1, (now - startTime) / duration);
          if (progress >= 1 || now - lastTick >= 75) {
            lastTick = now;
            const lockPhase = progress <= 0.3 ? 0 : (progress - 0.3) / 0.7;
            const lockedCount = Math.floor(lockPhase * text.length);
            el.textContent = makeScrambled(lockedCount);
          }

          if (progress < 1) {
            const rafId = window.requestAnimationFrame(frame);
            rafPool.add(rafId);
          } else {
            el.textContent = text;
            el.classList.remove('is-decoding');
            el.style.minHeight = '';
          }
        }

        const rafId = window.requestAnimationFrame(frame);
        rafPool.add(rafId);
      },
      delay,
      timerPool
    );
  }

  /* 통신 수신처럼 빠르게 타자 치듯 적히는 모션 (최종 높이 사전 확보로 줄바꿈 밀림·떨림 제거) */
  function typewriterStream(el, finalText, opts = {}) {
    if (!el) return;
    const text = String(finalText ?? '');
    if (prefersReducedMotion || !text) {
      el.textContent = text;
      el.style.minHeight = '';
      return;
    }
    const rafPool = opts.rafPool || activeFxRafs;
    const timerPool = opts.timerPool || activeFxTimers;
    const duration = opts.duration || 1850;
    const delay = opts.delay || 0;

    el.textContent = text;
    const lockedH = Math.ceil(el.getBoundingClientRect().height);
    if (lockedH > 0) el.style.minHeight = `${lockedH}px`;
    el.textContent = '';

    scheduleFxTimeout(
      () => {
        const startTime = performance.now();
        el.classList.add('is-typing-cursor');

        function frame(now) {
          const progress = Math.min(1, (now - startTime) / duration);
          const count = Math.max(1, Math.ceil(progress * text.length));
          el.textContent = text.slice(0, count);

          if (progress < 1) {
            const rafId = window.requestAnimationFrame(frame);
            rafPool.add(rafId);
          } else {
            el.textContent = text;
            el.classList.remove('is-typing-cursor');
            el.style.minHeight = '';
          }
        }

        const rafId = window.requestAnimationFrame(frame);
        rafPool.add(rafId);
      },
      delay,
      timerPool
    );
  }

  /* KSIS 메인 홈페이지 최초 접속 위->아래 엄격한 바통 터치 순차 부팅 */
  function runHomepageBootFX() {
    if (prefersReducedMotion) {
      startSectionRevealObserver();
      return;
    }
    const pageOpts = { rafPool: pageFxRafs, timerPool: pageFxTimers };
    document.body.classList.add('page-sequenced', 'page-booting');

    const callsignEl = document.getElementById('hero-callsign-text');
    const titleRow = document.querySelector('.hero-title-row');
    const titleGlow = document.getElementById('hero-title-glow');
    const titleSub = document.getElementById('hero-title-sub');
    const heroDesc = document.querySelector('.hero-desc');
    const heroActions = document.querySelector('.hero-actions');
    const telemetryItems = Array.from(document.querySelectorAll('#hero-telemetry-bar .telemetry-item'));

    // 1단계 (0.05초 -> 1.15초): 최상단 태극기 상태바 암호 해독 완료
    if (callsignEl) {
      scrambleDecode(callsignEl, callsignEl.textContent, { ...pageOpts, duration: 1100, delay: 50, mode: 'cipher' });
    }

    // 2단계 (1.05초): 실시간 날씨·증시 전광판 등장 + 테두리 와이어프레임
    scheduleFxTimeout(
      () => {
        if (heroTicker) {
          syncWireframes(heroTicker);
          heroTicker.classList.add('is-hero-live');
        }
      },
      1050,
      pageFxTimers
    );

    // 3단계 (1.55초 -> 2.55초): KSIS 대형 타이틀 암호 해독 + 우측 브리핑/메일 버튼
    scheduleFxTimeout(
      () => {
        if (titleRow) titleRow.classList.add('is-hero-live');
        if (titleGlow) {
          scrambleDecode(titleGlow, 'KSIS', { ...pageOpts, duration: 1000, delay: 40, mode: 'cipher' });
        }
      },
      1550,
      pageFxTimers
    );

    // 4단계 (2.55초 -> 3.85초): 영문 부제 타자 출력 (KSIS 해독이 끝난 직후 시작!)
    scheduleFxTimeout(
      () => {
        if (titleSub) {
          titleSub.classList.add('is-hero-live');
          typewriterStream(titleSub, 'Korea Strategic Intelligence Satellite', {
            ...pageOpts,
            duration: 1300,
            delay: 40
          });
        }
      },
      2550,
      pageFxTimers
    );

    // 5단계 (3.85초 -> 4.35초): 설명문 -> 메인 버튼 (부제 타자가 끝난 뒤 시작!)
    scheduleFxTimeout(
      () => {
        if (heroDesc) heroDesc.classList.add('is-hero-live');
      },
      3850,
      pageFxTimers
    );

    scheduleFxTimeout(
      () => {
        if (heroActions) heroActions.classList.add('is-hero-live');
      },
      4250,
      pageFxTimers
    );

    // 6단계 (4.65초~): 하단 4칸 텔레메트리 바 1->2->3->4 순차 선 드로잉 + 해독
    telemetryItems.forEach((item, idx) => {
      scheduleFxTimeout(
        () => {
          syncWireframes(item);
          item.classList.add('is-hero-live');
          const valEl = item.querySelector('[data-hero-cipher]');
          if (valEl) {
            scrambleDecode(valEl, valEl.textContent, { ...pageOpts, duration: 1050, delay: 80, mode: 'cipher' });
          }
        },
        4650 + idx * 320,
        pageFxTimers
      );
    });

    // 7단계 (5.6초): 히어로 전체가 위->아래로 마무리된 뒤에야 아래쪽 섹션(01 About 등) 관찰 시작!
    scheduleFxTimeout(
      () => {
        startSectionRevealObserver();
      },
      5600,
      pageFxTimers
    );
  }

  /* 메인 홈페이지 하단 섹션(01 About -> 02 Tactical Hub -> 03 Made by SIS) 스크롤 진입 시 순차 해독 */
  function runPageSectionFX(secEl) {
    if (prefersReducedMotion || !secEl) return;
    syncWireframes(secEl);
    const pageOpts = { rafPool: pageFxRafs, timerPool: pageFxTimers };
    secEl.querySelectorAll('[data-sec-cipher]').forEach((el, idx) => {
      scrambleDecode(el, el.textContent, { ...pageOpts, duration: 1450, delay: 80 + idx * 360, mode: 'cipher' });
    });
    secEl.querySelectorAll('[data-sec-type]').forEach((el, idx) => {
      typewriterStream(el, el.textContent, { ...pageOpts, duration: 1250, delay: 340 + idx * 240 });
    });
  }

  /* 카드 테두리 레이저 선 드로잉 오버레이 SVG + 실제 픽셀 둘레 정확 계산기 */
  function wireframeSvgHtml(color) {
    const styleAttr = color ? ` style="--wf-color: ${color};"` : '';
    return `<svg class="wf-frame" aria-hidden="true"${styleAttr}><rect x="1" y="1" width="0" height="0" /></svg>`;
  }

  /* 모든 .wf-frame SVG를 부모 상자의 실제 픽셀 크기·모서리 반경·정확한 둘레(getTotalLength)에 맞춰 360도 끝까지 그려지게 보정 */
  function syncWireframes(rootEl) {
    const scope = rootEl || document;
    scope.querySelectorAll('.wf-frame').forEach((svg) => {
      const host = svg.parentElement;
      const rect = svg.querySelector('rect');
      if (!host || !rect) return;
      const w = Math.max(4, Math.round(host.clientWidth));
      const h = Math.max(4, Math.round(host.clientHeight));
      if (w < 8 || h < 8) return;

      const cs = window.getComputedStyle(host);
      const rawRadius = parseFloat(cs.borderTopLeftRadius) || 12;
      const r = Math.min(rawRadius, (w - 2) / 2, (h - 2) / 2);

      svg.removeAttribute('preserveAspectRatio');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      rect.removeAttribute('pathLength');
      rect.setAttribute('x', '1');
      rect.setAttribute('y', '1');
      rect.setAttribute('width', String(Math.max(2, w - 2)));
      rect.setAttribute('height', String(Math.max(2, h - 2)));
      rect.setAttribute('rx', String(Number(r.toFixed(1))));
      rect.setAttribute('ry', String(Number(r.toFixed(1))));

      let perim = 2 * (w + h);
      try {
        if (typeof rect.getTotalLength === 'function') {
          perim = Math.ceil(rect.getTotalLength()) + 4;
        }
      } catch {}
      rect.style.setProperty('--wf-len', String(perim));
      svg.setAttribute('data-wf-ready', '1');
    });
  }

  /* 6대 금융 지표 카드용 실제 8일 추세선 SVG 그래프 생성 */
  function buildSparklineSvg(m, idx) {
    let pts = Array.isArray(m.spark) ? m.spark.filter((v) => typeof v === 'number' && !Number.isNaN(v)) : [];
    if (pts.length < 2) {
      // 데이터가 없을 때 방향성 기반 미니 펄스 곡선 생성
      const base = 50;
      const slope = m.direction === 'up' ? 1 : m.direction === 'down' ? -1 : 0;
      pts = [base - slope * 6, base - slope * 3, base - slope * 5, base + slope * 1, base - slope * 1, base + slope * 6];
    }

    const w = 140;
    const h = 30;
    const padX = 4;
    const padY = 4;
    const minV = Math.min(...pts);
    const maxV = Math.max(...pts);
    const span = maxV - minV || 1;

    const coords = pts.map((v, i) => {
      const x = padX + (i / (pts.length - 1)) * (w - padX * 2);
      const y = padY + (1 - (v - minV) / span) * (h - padY * 2);
      return [Number(x.toFixed(1)), Number(y.toFixed(1))];
    });

    const lineD = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
    const last = coords[coords.length - 1];
    const first = coords[0];
    const areaD = `${lineD} L${last[0]},${h} L${first[0]},${h} Z`;
    const cls = m.direction === 'up' ? 'is-up' : m.direction === 'down' ? 'is-down' : 'is-flat';
    const gradId = `sparkGrad_${escapeHtml(m.id || idx)}`;
    const strokeHex = m.direction === 'up' ? '#fb7185' : m.direction === 'down' ? '#60a5fa' : '#38bdf8';

    return `
      <div class="market-spark-wrap" aria-hidden="true" style="--spark-delay: ${420 + idx * 420}ms;">
        <svg class="market-spark-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${strokeHex}" stop-opacity="0.7" />
              <stop offset="100%" stop-color="${strokeHex}" stop-opacity="0" />
            </linearGradient>
          </defs>
          <line class="spark-grid-line" x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" />
          <path class="spark-area" d="${areaD}" fill="url(#${gradId})" />
          <path class="spark-line ${cls}" d="${lineD}" pathLength="100" />
          <circle class="spark-dot" cx="${last[0]}" cy="${last[1]}" r="2.7" fill="${strokeHex}" />
        </svg>
      </div>
    `;
  }

  function activateSectionHeaderFX(secEl) {
    if (!secEl) return;
    const cipherEl = secEl.querySelector('[data-fx-cipher]');
    const typeEl = secEl.querySelector('[data-fx-type]');
    if (cipherEl) {
      const txt = cipherEl.dataset.finalText || cipherEl.textContent;
      cipherEl.dataset.finalText = txt;
      scrambleDecode(cipherEl, txt, { duration: 1650, delay: 140, mode: 'cipher' });
    }
    if (typeEl) {
      const txt = typeEl.dataset.finalText || typeEl.textContent;
      typeEl.dataset.finalText = txt;
      typewriterStream(typeEl, txt, { duration: 1550, delay: 420 });
    }
  }

  /* 보고서 열기 시 위->아래 천천히 또렷하게 조립되는 시네마틱 시퀀스 + 스크롤 연동 순차 생성 */
  function triggerDossierBootFX(snap) {
    if (!dossierShell || !snap) return;

    const allStages = dossierShell.querySelectorAll('.dossier-section, .dossier-substage');
    allStages.forEach((el) => el.classList.remove('is-stage-active'));

    if (prefersReducedMotion) {
      dossierShell.classList.remove('is-sequenced', 'is-booting');
      allStages.forEach((el) => el.classList.add('is-stage-active'));
      return;
    }

    dossierShell.classList.remove('is-booting');
    dossierShell.classList.add('is-sequenced');
    void dossierShell.offsetWidth;
    dossierShell.classList.add('is-booting');

    // [STAGE 0 · 0.0~2.0초] 상단 마스트헤드: 문서ID -> 타임스탬프 -> 브리핑 제목 -> 요약문 차례로
    if (briefingDocId) {
      scrambleDecode(briefingDocId, briefingDocId.textContent, { duration: 1650, delay: 60, mode: 'cipher' });
    }
    if (briefingUpdatedAt) {
      scrambleDecode(briefingUpdatedAt, briefingUpdatedAt.textContent, { duration: 1750, delay: 380, mode: 'cipher' });
    }
    if (briefingModalTitle) {
      scrambleDecode(briefingModalTitle, snap.title, { duration: 1700, delay: 750, mode: 'cipher' });
    }
    if (briefingSummary) {
      typewriterStream(briefingSummary, snap.summary, { duration: 2400, delay: 1200 });
    }

    // [STAGE 1 · 2.0초] SECTION 01 대한민국 기상 현황 차례로 그려짐
    const sec1 = document.getElementById('dossier-sec-1');
    scheduleFxTimeout(() => {
      if (sec1) {
        syncWireframes(sec1);
        sec1.classList.add('is-stage-active');
        activateSectionHeaderFX(sec1);
        runWeatherDecodeFX(520);
      }
    }, 2000);

    // [STAGE 2 · 4.0초] SECTION 02 금융 6대 지표 카드(1->6 한 장씩 0.42초 간격 선 드로잉 + 숫자 해독 + 추세선 그래프)
    const sec2 = document.getElementById('dossier-sec-2');
    scheduleFxTimeout(() => {
      if (sec2) {
        syncWireframes(sec2);
        sec2.classList.add('is-stage-active');
        activateSectionHeaderFX(sec2);
        runMarketDecodeFX(460);
      }
    }, 4000);

    // [STAGE 3+ · 스크롤 도달 시 차례로 형성] 대표 종목 -> 4대 자산 브리핑 -> 03 뉴스 -> 영상 홀로그램 스캔
    const scrollStages = Array.from(dossierShell.querySelectorAll('[data-scroll-stage]'));
    if ('IntersectionObserver' in window && briefingScrollBody && scrollStages.length > 0) {
      const revealedSet = new Set();
      dossierScrollObs = new IntersectionObserver(
        (entries) => {
          const newlyVisible = entries
            .filter((entry) => entry.isIntersecting && !revealedSet.has(entry.target))
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

          newlyVisible.forEach((entry, orderIdx) => {
            const target = entry.target;
            revealedSet.add(target);
            if (dossierScrollObs) dossierScrollObs.unobserve(target);
            const stageDelay = orderIdx * 650;
            scheduleFxTimeout(() => {
              syncWireframes(target);
              target.classList.add('is-stage-active');
              if (target.classList.contains('dossier-section')) {
                activateSectionHeaderFX(target);
              }
            }, stageDelay);
          });
        },
        { root: briefingScrollBody, threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );

      // Stage 2 시작 이후부터 하단 스크롤 관찰 개시
      scheduleFxTimeout(() => {
        if (!dossierScrollObs) return;
        scrollStages.forEach((el) => dossierScrollObs.observe(el));
      }, 4800);
    } else {
      scheduleFxTimeout(() => {
        scrollStages.forEach((el) => el.classList.add('is-stage-active'));
      }, 5200);
    }
  }

  function runWeatherDecodeFX(baseDelay = 0) {
    if (prefersReducedMotion || !briefingWeatherBox) return;
    syncWireframes(briefingWeatherBox);
    briefingWeatherBox.classList.remove('is-drawing');
    void briefingWeatherBox.offsetWidth;
    briefingWeatherBox.classList.add('is-drawing');
    const tempEl = briefingWeatherBox.querySelector('[data-fx-num]');
    if (tempEl) {
      scrambleDecode(tempEl, tempEl.dataset.fxNum || tempEl.textContent, {
        duration: 1850,
        delay: baseDelay,
        mode: 'num'
      });
    }
  }

  function runMarketDecodeFX(baseDelay = 460) {
    if (prefersReducedMotion || !briefingMarketGrid) return;
    briefingMarketGrid.querySelectorAll('.market-card').forEach((card, i) => {
      card.querySelectorAll('[data-fx-num]').forEach((el) => {
        scrambleDecode(el, el.dataset.fxNum || el.textContent, {
          duration: 1850,
          delay: baseDelay + i * 420,
          mode: 'num'
        });
      });
    });
  }

  function renderBriefingWeatherBox(snap) {
    if (!briefingWeatherBox || !snap) return;
    const w = getSelectedWeather(snap);
    if (!w) return;
    const tmrw = w.tomorrow || {};
    const tempText = w.temp !== null ? `${w.temp}°C` : '--';
    briefingWeatherBox.innerHTML = `
      ${wireframeSvgHtml('#38bdf8')}
      <div class="weather-main">
        <span class="weather-emoji" aria-hidden="true">${escapeHtml(w.icon)}</span>
        <div>
          <div class="weather-region-title">대한민국 · ${escapeHtml(w.name)} (${escapeHtml(snap.dateLabel || '')})</div>
          <div class="weather-temp-big"><span data-fx-num="${escapeHtml(tempText)}">${escapeHtml(tempText)}</span> <span style="font-size:0.95rem;font-weight:600;color:#bae6fd;">${escapeHtml(w.condition)}</span></div>
        </div>
      </div>
      <div class="weather-stats">
        <span class="weather-pill">최저 ${w.min ?? '--'}° / 최고 ${w.max ?? '--'}°</span>
        <span class="weather-pill">강수확률 ${w.rain ?? 0}%</span>
        <span class="weather-pill">습도 ${w.humidity ?? '--'}%</span>
        ${tmrw.condition ? `<span class="weather-pill">내일 ${escapeHtml(tmrw.icon || '')} ${escapeHtml(tmrw.condition)} (${tmrw.min ?? '--'}°~${tmrw.max ?? '--'}°)</span>` : ''}
      </div>
    `;
  }

  function renderBriefingModal(opts = {}) {
    const animateBoot = Boolean(opts.animateBoot);
    const animateWeatherOnly = Boolean(opts.animateWeatherOnly);
    const snap = getActiveSnapshot();
    if (!snap) return;

    // 지역 변경 시에는 날씨 카드만 깔끔하게 갱신 (주식·대표종목·영상 카드 불필요 재렌더링 및 축소 박스 방지!)
    if (animateWeatherOnly) {
      renderBriefingWeatherBox(snap);
      runWeatherDecodeFX(0);
      return;
    }

    stopBriefingMotionFX();
    populateRegionSelects(snap.weather);

    if (briefingUpdatedAt) {
      briefingUpdatedAt.textContent = `${snap.label.toUpperCase()} · UPDATED ${snap.updatedAt}`;
    }
    if (briefingDocId) {
      const dateDigits = (snap.updatedAt || '').replace(/[^0-9]/g, '').slice(0, 8) || 'LIVE';
      const slotCode = activeBriefingSlot === 'day' ? 'AM0730' : 'PM1800';
      briefingDocId.textContent = `DOC KSIS-${dateDigits}-${slotCode}`;
    }
    if (briefingModalTitle) briefingModalTitle.textContent = snap.title;
    if (briefingSummary) briefingSummary.textContent = snap.summary;

    if (briefingSlotBadge) {
      const isDaySlot = activeBriefingSlot === 'day';
      briefingSlotBadge.classList.toggle('is-day', isDaySlot);
      briefingSlotBadge.classList.toggle('is-night', !isDaySlot);
      briefingSlotBadge.innerHTML = isDaySlot
        ? `<span class="slot-badge-icon" aria-hidden="true">☀</span><span class="slot-badge-text">데이 브리핑 · 07:30 KST</span>`
        : `<span class="slot-badge-icon" aria-hidden="true">🌙</span><span class="slot-badge-text">나이트 브리핑 · 18:00 KST</span>`;
    }

    // 1. 선택 지역 날씨 렌더링 (+ 와이어프레임 선 드로잉)
    renderBriefingWeatherBox(snap);

    // 2. 6대 금융·원자재 지표 카드 렌더링 (+ 와이어프레임 선 + 8일 추세선 그래프)
    if (briefingMarketGrid) {
      briefingMarketGrid.innerHTML = (snap.markets || [])
        .map((m, idx) => {
          const cardCls = m.direction === 'up' ? 'is-up' : m.direction === 'down' ? 'is-down' : '';
          const wfColor = m.direction === 'up' ? '#fb7185' : m.direction === 'down' ? '#60a5fa' : '#38bdf8';
          const diffSign = m.diff > 0 ? '+' : '';
          const diffVal = formatNumber(m.diff, m.decimals || 2);
          const priceStr = formatMarketPrice(m);
          const chgStr = formatMarketChange(m);
          return `
            <div class="market-card wf-host dossier-row-fx ${cardCls}" style="--wf-delay: ${260 + idx * 420}ms; --fx-delay: ${200 + idx * 420}ms;">
              ${wireframeSvgHtml(wfColor)}
              <div class="market-top">
                <span class="market-name">${escapeHtml(m.name)}</span>
                <span class="ticker-chg ${m.direction === 'up' ? 'chg-up' : m.direction === 'down' ? 'chg-down' : 'chg-flat'}" data-fx-num="${escapeHtml(chgStr)}">${escapeHtml(chgStr)}</span>
              </div>
              <div class="market-price" data-fx-num="${escapeHtml(priceStr)}">${escapeHtml(priceStr)}</div>
              <div class="market-diff ${m.direction}">전일 대비 ${diffSign}${escapeHtml(diffVal)}</div>
              ${buildSparklineSvg(m, idx)}
            </div>
          `;
        })
        .join('');
    }

    // 2-1. 코스피·코스닥 대표 상승 / 하락 주도 종목 렌더링
    if (briefingMoversGrid) {
      const movers = snap.marketMovers || {};
      const gainers = Array.isArray(movers.gainers) ? movers.gainers : [];
      const losers = Array.isArray(movers.losers) ? movers.losers : [];

      const renderMoverRows = (rows, emptyMsg) => {
        if (rows.length === 0) {
          return `<div class="mover-row"><span class="mover-price">${escapeHtml(emptyMsg)}</span></div>`;
        }
        return rows
          .map((item, rIdx) => {
            const cls = item.direction === 'up' ? 'chg-up' : item.direction === 'down' ? 'chg-down' : 'chg-flat';
            const arrow = item.direction === 'up' ? '▲' : item.direction === 'down' ? '▼' : '-';
            const sign = item.pct > 0 ? '+' : '';
            return `
              <div class="mover-row dossier-row-fx" style="--fx-delay: ${320 + rIdx * 240}ms;">
                <div class="mover-left">
                  <span class="mover-name">${escapeHtml(item.name)}</span>
                  <span class="mover-sub mono">${escapeHtml(item.market || 'KRX')} · ${escapeHtml(formatNumber(item.price, 0))}원</span>
                </div>
                <span class="ticker-chg ${cls}">${arrow} ${sign}${Number(item.pct || 0).toFixed(2)}%</span>
              </div>
            `;
          })
          .join('');
      };

      briefingMoversGrid.innerHTML = `
        <div class="movers-card wf-host is-gainers" style="--wf-delay: 120ms;">
          ${wireframeSvgHtml('#fb7185')}
          <div class="movers-head">
            <span>▲ 대표 상승 주도 종목</span>
            <span class="mono">KOSPI · KOSDAQ</span>
          </div>
          <div class="movers-list">${renderMoverRows(gainers, '상승 종목 집계 중')}</div>
        </div>
        <div class="movers-card wf-host is-losers" style="--wf-delay: 520ms;">
          ${wireframeSvgHtml('#60a5fa')}
          <div class="movers-head">
            <span>▼ 대표 하락 주요 종목</span>
            <span class="mono">KOSPI · KOSDAQ</span>
          </div>
          <div class="movers-list">${renderMoverRows(losers, '하락 종목 집계 중')}</div>
        </div>
      `;
    }

    // 2-2. 4대 자산별 핵심 등락 이슈 (국내증시 · 원/달러 환율 · 국제 금값 · S&P500/미 증시)
    if (briefingMarketIssues && briefingIssuesWrap) {
      const issues = Array.isArray(snap.marketIssues) ? snap.marketIssues.slice(0, 4) : [];
      briefingIssuesWrap.hidden = issues.length === 0;
      briefingMarketIssues.innerHTML = issues
        .map((item, idx) => {
          const assetId = item.assetId || 'kospi';
          const assetLabel = item.asset || '시장 이슈';
          const dir = item.assetDirection;
          const safePct = typeof item.assetPct === 'number' && Math.abs(item.assetPct) >= 0.005 ? item.assetPct : 0;
          const pctStr =
            typeof item.assetPct === 'number'
              ? `${dir === 'up' ? '▲' : dir === 'down' ? '▼' : '-'} ${safePct > 0 ? '+' : ''}${safePct.toFixed(2)}%`
              : '';
          const chgCls = dir === 'up' ? 'chg-up' : dir === 'down' ? 'chg-down' : 'chg-flat';
          const snippet =
            (Array.isArray(item.summaryPoints) && item.summaryPoints[0]) || item.summary || '';
          return `
            <button type="button" class="issue-item wf-host dossier-row-fx" data-issue-idx="${idx}" style="--wf-delay: ${160 + idx * 380}ms; --fx-delay: ${140 + idx * 380}ms;">
              ${wireframeSvgHtml('#38bdf8')}
              <div class="issue-top-row">
                <span class="asset-pill asset-${escapeHtml(assetId)}">${escapeHtml(assetLabel)}</span>
                ${pctStr ? `<span class="ticker-chg ${chgCls} mono">${escapeHtml(pctStr)}</span>` : ''}
              </div>
              <div class="issue-title">${escapeHtml(item.title)}</div>
              ${snippet ? `<div class="issue-snippet">${escapeHtml(snippet)}</div>` : ''}
              <div class="issue-foot mono">
                <span class="bnews-source">${escapeHtml(item.source)}</span>
                <span>${escapeHtml(item.time)}</span>
              </div>
            </button>
          `;
        })
        .join('');

      briefingMarketIssues.querySelectorAll('[data-issue-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-issue-idx'));
          const chosen = issues[idx];
          if (chosen) openReaderModal(chosen, chosen.asset || '시장 브리핑');
        });
      });
    }

    // 3. 뉴스 탭 렌더링
    renderBriefingNews(snap, { animateFeed: animateBoot });

    // 모션 실행 분기
    if (animateBoot) {
      triggerDossierBootFX(snap);
    } else {
      if (dossierShell) {
        syncWireframes(dossierShell);
        dossierShell.classList.remove('is-sequenced');
        dossierShell.querySelectorAll('.dossier-section, .dossier-substage').forEach((el) => el.classList.add('is-stage-active'));
      }
    }
  }

  const NEWS_TAB_LABELS = {
    hub: 'Tactical Hub',
    ai: 'AI · IT',
    work: '고용 · 취업 · 교육',
    finance: '금융',
    headline: '주요 뉴스'
  };

  function renderBriefingNews(snap, opts = {}) {
    if (!briefingNewsList || !snap) return;
    const animateFeed = opts.animateFeed !== false;
    const rawList = (snap.news && snap.news[activeNewsTab]) || [];
    // 기사(5~10건)와 영상(4~10편)을 각각 독립적으로 최대 10건까지 분리 렌더링
    const articles = rawList.filter((item) => item.type !== 'video').slice(0, 10);
    const videos = rawList.filter((item) => item.type === 'video' && item.videoId).slice(0, 10);

    if (briefingFeedLabel) {
      const vidTag = videos.length > 0 ? ` · 영상 ${videos.length}편` : '';
      const labelTxt = `PRESS INTELLIGENCE · 기사 ${articles.length}건${vidTag}`;
      briefingFeedLabel.textContent = labelTxt;
      briefingFeedLabel.dataset.finalText = labelTxt;
    }

    if (briefingNewsTabs) {
      briefingNewsTabs.querySelectorAll('.bnews-tab').forEach((btn) => {
        const isAct = btn.dataset.news === activeNewsTab;
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-selected', String(isAct));
      });
    }

    if (articles.length === 0 && videos.length === 0) {
      briefingNewsList.innerHTML = `<div class="empty-state">수집된 최신 콘텐츠가 없습니다. 다음 브리핑 주기에 자동 갱신됩니다.</div>`;
      return;
    }

    // 1) 기사 섹션 (순차 스캔 모션 — 탭 전환 시 즉시 활성화, 최초 열기 시 스크롤 스테이지 따름)
    const immediateCls = opts.immediate ? 'is-now-active' : '';
    const articlesSectionHtml =
      articles.length > 0
        ? `
          <div class="bfeed-group">
            <div class="bfeed-group-head mono">
              <span>📰 뉴스 브리핑</span>
              <span>${articles.length} ARTICLES</span>
            </div>
            <div class="bfeed-article-stack">
              ${articles
                .map((item, idx) => {
                  const num = String(idx + 1).padStart(2, '0');
                  const snippet =
                    (Array.isArray(item.summaryPoints) && item.summaryPoints[0]) || item.summary || '';
                  return `
                    <button type="button" class="bnews-item ${animateFeed ? `dossier-row-fx ${immediateCls}` : ''}" data-art-idx="${idx}" style="--fx-delay: ${idx * 220}ms;">
                      <span class="bnews-idx mono" aria-hidden="true">${num}</span>
                      <span class="bnews-copy">
                        <span class="bnews-title">${escapeHtml(item.title)}</span>
                        ${snippet ? `<span class="bnews-snippet">${escapeHtml(snippet)}</span>` : ''}
                      </span>
                      <span class="bnews-meta mono">
                        <span class="bnews-source">${escapeHtml(item.source)}</span>
                        <span>${escapeHtml(item.time)}</span>
                      </span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : '';

    // 2) 언론사 브리핑 영상 섹션 (2열 16:9 카드 + 스크롤 도달 시 홀로그램 레이저 스캔 썸네일)
    const videosSectionHtml =
      videos.length > 0
        ? `
          <div class="bfeed-group dossier-substage ${opts.immediate ? 'is-stage-active' : ''}" data-scroll-stage="videos">
            <div class="bfeed-group-head is-video-head mono">
              <span>▶ 언론사 브리핑 영상</span>
              <span>${videos.length} VIDEOS</span>
            </div>
            <div class="bvideo-grid">
              ${videos
                .map((item, idx) => {
                  const thumb = item.thumbnail || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`;
                  return `
                    <button type="button" class="bvideo-card wf-host ${animateFeed ? `dossier-row-fx ${immediateCls}` : ''}" data-vid-idx="${idx}" style="--fx-delay: ${160 + idx * 360}ms; --wf-delay: ${160 + idx * 360}ms;">
                      ${wireframeSvgHtml('#fb7185')}
                      <span class="bvideo-thumb-box ${animateFeed ? `is-holo-scan ${immediateCls}` : ''}" style="--fx-delay: ${340 + idx * 360}ms;" aria-hidden="true">
                        <img class="bvideo-thumb" src="${escapeHtml(thumb)}" alt="" loading="lazy" />
                        <span class="bvideo-play-btn">
                          <span class="bvideo-play-circle">▶</span>
                        </span>
                      </span>
                      <span class="bvideo-body">
                        <span class="bvideo-title">${escapeHtml(item.title)}</span>
                        <span class="bvideo-meta mono">
                          <span class="bnews-source">${escapeHtml(item.source)}</span>
                          <span>${escapeHtml(item.time)}</span>
                        </span>
                      </span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : '';

    briefingNewsList.innerHTML = articlesSectionHtml + videosSectionHtml;
    // 탭 전환 직후에도 영상 카드의 레이저 선 박스가 98x98 축소 크기로 뜨지 않도록 실제 크기로 즉시 보정
    syncWireframes(briefingNewsList);

    briefingNewsList.querySelectorAll('[data-art-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-art-idx'));
        const chosen = articles[idx];
        if (chosen) openReaderModal(chosen, NEWS_TAB_LABELS[activeNewsTab] || '브리핑');
      });
    });

    briefingNewsList.querySelectorAll('[data-vid-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-vid-idx'));
        const chosen = videos[idx];
        if (chosen) openReaderModal(chosen, NEWS_TAB_LABELS[activeNewsTab] || '공식 영상');
      });
    });
  }

  /* KSIS 다크 우주 콘셉트 인앱 뷰어 (공식 언론사 유튜브 정상 사운드 재생 + 기사 핵심 요약 리더) */
  function extractCleanSummaryPoints(item) {
    const bannedPatterns = /(고향드림|기부하면|답례품|네이버페이|tinyurl|구독과\s*좋아요|제보\s*문의|카카오톡\s*제보|무단전재|재배포|https?:\/\/)/i;
    if (Array.isArray(item.summaryPoints) && item.summaryPoints.length > 0) {
      const cleaned = item.summaryPoints
        .map((s) => String(s || '').trim())
        .filter((s) => s.length >= 12 && !bannedPatterns.test(s));
      if (cleaned.length > 0) return cleaned.slice(0, 3);
    }
    const raw = (item.summary || '').trim();
    if (!raw) return [];
    const compactRaw = raw.replace(/\s+/g, ' ');
    const compactTitle = (item.title || '').replace(/\s+/g, ' ').trim();
    if (compactRaw === compactTitle || compactRaw === `${compactTitle} ${item.source || ''}`.trim()) {
      return [];
    }
    return compactRaw
      .split(/(?<=[.!?다요])\s+|\s*[*※•]\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 14 && !bannedPatterns.test(s))
      .slice(0, 3);
  }

  function openReaderModal(item, categoryLabel) {
    if (!readerModal || !readerModalBody) return;
    const isVideo = item.type === 'video' && Boolean(item.videoId);
    const points = extractCleanSummaryPoints(item);

    if (readerTypeBadge) {
      readerTypeBadge.textContent = isVideo ? '▶ PRESS VIDEO · IN-APP' : 'KSIS NEWS READER';
      readerTypeBadge.classList.toggle('is-yt', isVideo);
    }
    if (readerSourceMeta) {
      readerSourceMeta.textContent = `${categoryLabel} · ${item.source || '공식 언론사'} · ${item.time || ''}`;
    }
    if (readerModalTitle) {
      readerModalTitle.textContent = item.title || '브리핑 상세';
    }

    if (isVideo) {
      // autoplay=1 제거 + mute=0 명시 -> 브라우저 자동 무음 정책을 피해 클릭 시 소리가 100% 정상 출력되도록 수정
      const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(item.videoId)}?rel=0&playsinline=1&mute=0`;
      readerModalBody.innerHTML = `
        <div class="reader-video-frame">
          <iframe
            src="${escapeHtml(embedUrl)}"
            title="${escapeHtml(item.title || '공식 언론사 유튜브 영상')}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
          ></iframe>
        </div>
        <div class="reader-audio-tip">🔊 영상 중앙의 <strong>재생(▶)</strong> 버튼을 누르면 소리와 함께 바로 재생됩니다. (자동재생 무음 방지 적용)</div>
        ${
          points.length > 0
            ? `<div class="reader-card-box">
                 <div class="modal-section-label">SUMMARY · 영상 요약</div>
                 <ul class="reader-summary-list">
                   ${points.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
                 </ul>
               </div>`
            : ''
        }
        <div class="reader-actions">
          <div class="reader-actions-left">
            <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">YouTube에서 열기 ↗</a>
            <button type="button" class="btn btn-ghost reader-copy-btn" id="reader-copy-link">제목·링크 복사</button>
          </div>
          <span class="sub-privacy-note mono">KSIS ORBITAL PLAYER</span>
        </div>
      `;
    } else {
      const displayPoints = points.length > 0 ? points : [item.title];
      readerModalBody.innerHTML = `
        <div class="reader-card-box">
          <div class="reader-info-grid">
            <div class="reader-info-cell">
              <span class="mono">CATEGORY</span>
              <strong>${escapeHtml(categoryLabel || '브리핑')}</strong>
            </div>
            <div class="reader-info-cell">
              <span class="mono">PUBLISHER</span>
              <strong>${escapeHtml(item.source || '공식 언론사')}</strong>
            </div>
            <div class="reader-info-cell">
              <span class="mono">PUBLISHED</span>
              <strong class="mono">${escapeHtml(item.time || '최신')}</strong>
            </div>
          </div>
          <div>
            <div class="modal-section-label">SUMMARY · 기사 요약</div>
            <ul class="reader-summary-list">
              ${displayPoints.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="reader-actions">
          <div class="reader-actions-left">
            <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">원문 기사 전체 보기 ↗</a>
            <button type="button" class="btn btn-ghost reader-copy-btn" id="reader-copy-link">제목·링크 복사</button>
          </div>
          <span class="sub-privacy-note mono">KSIS DARK READER</span>
        </div>
      `;
    }

    const copyBtn = document.getElementById('reader-copy-link');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = `[KSIS 브리핑] ${item.title}\n${item.url}`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          }
          copyBtn.textContent = '✓ 복사 완료';
          window.setTimeout(() => {
            copyBtn.textContent = '제목·링크 복사';
          }, 1800);
        } catch {
          copyBtn.textContent = '복사 실패';
        }
      });
    }

    readerModal.hidden = false;
    syncModalState();
    if (readerModalClose) readerModalClose.focus();
  }

  function closeReaderModal() {
    if (!readerModal || readerModal.hidden) return;
    readerModal.hidden = true;
    // 유튜브 재생 즉시 중지
    if (readerModalBody) readerModalBody.innerHTML = '';
    syncModalState();
  }

  function openBriefingModal(slot) {
    if (!briefingModal) return;
    if (slot === 'day' || slot === 'night') {
      activeBriefingSlot = slot;
    } else {
      activeBriefingSlot = getCurrentKstSlot();
    }
    briefingModal.hidden = false;
    if (briefingScrollBody) briefingScrollBody.scrollTop = 0;
    syncModalState();
    renderBriefingModal({ animateBoot: true });
    if (briefingModalCloseBottom) briefingModalCloseBottom.focus();
  }

  function closeBriefingModal() {
    if (!briefingModal || briefingModal.hidden) return;
    stopBriefingMotionFX();
    if (dossierShell) {
      dossierShell.classList.remove('is-booting', 'is-sequenced');
      dossierShell.querySelectorAll('.is-stage-active').forEach((el) => el.classList.remove('is-stage-active'));
    }
    briefingModal.hidden = true;
    syncModalState();
  }

  /* Tactical Hub 하위 카테고리 / 메일 브리핑 / 공유 팝업 전용 FX 풀 */
  const hubFxRafs = new Set();
  const hubFxTimers = new Set();
  const subFxRafs = new Set();
  const subFxTimers = new Set();
  const shareFxRafs = new Set();
  const shareFxTimers = new Set();

  function stopShareModalFX() {
    stopPoolFX(shareFxRafs, shareFxTimers, shareModal);
    if (shareModalPanel) shareModalPanel.classList.remove('is-booting', 'is-drawing');
  }

  function runShareModalFX() {
    stopShareModalFX();
    if (prefersReducedMotion || !shareModalPanel) return;
    syncWireframes(shareModalPanel);
    const shOpts = { rafPool: shareFxRafs, timerPool: shareFxTimers };

    shareModalPanel.classList.remove('is-booting', 'is-drawing');
    void shareModalPanel.offsetWidth;
    shareModalPanel.classList.add('is-booting', 'is-drawing');

    if (shareModalCode) {
      const txt = shareModalCode.dataset.finalText || shareModalCode.textContent;
      shareModalCode.dataset.finalText = txt;
      scrambleDecode(shareModalCode, txt, { ...shOpts, duration: 1050, delay: 40, mode: 'cipher' });
    }
    if (shareModalTitle) {
      const txt = shareModalTitle.dataset.finalText || shareModalTitle.textContent;
      shareModalTitle.dataset.finalText = txt;
      scrambleDecode(shareModalTitle, txt, { ...shOpts, duration: 1100, delay: 280, mode: 'cipher' });
    }
    if (shareModalSubtitle) {
      const txt = shareModalSubtitle.dataset.finalText || shareModalSubtitle.textContent;
      shareModalSubtitle.dataset.finalText = txt;
      typewriterStream(shareModalSubtitle, txt, { ...shOpts, duration: 1450, delay: 600 });
    }
  }

  function stopPoolFX(rafPool, timerPool, rootEl) {
    rafPool.forEach((id) => window.cancelAnimationFrame(id));
    rafPool.clear();
    timerPool.forEach((id) => window.clearTimeout(id));
    timerPool.clear();
    if (rootEl) {
      rootEl.querySelectorAll('.is-decoding, .is-typing-cursor').forEach((el) => {
        el.classList.remove('is-decoding', 'is-typing-cursor');
        el.style.minHeight = '';
      });
    }
  }

  function runTacticalHubCategoryFX() {
    stopPoolFX(hubFxRafs, hubFxTimers, gositeContainer);
    if (prefersReducedMotion || !gositeContainer) return;
    syncWireframes(gositeContainer);
    const hubOpts = { rafPool: hubFxRafs, timerPool: hubFxTimers };

    const catTitle = gositeContainer.querySelector('[data-hub-type]');
    const catEn = gositeContainer.querySelector('.category-en[data-hub-cipher]');
    if (catTitle) {
      typewriterStream(catTitle, catTitle.dataset.hubType || catTitle.textContent, {
        ...hubOpts,
        duration: 750,
        delay: 40
      });
    }
    if (catEn) {
      scrambleDecode(catEn, catEn.dataset.hubCipher || catEn.textContent, {
        ...hubOpts,
        duration: 1050,
        delay: 80,
        mode: 'cipher'
      });
    }

    gositeContainer.querySelectorAll('.site-domain[data-hub-cipher]').forEach((el, idx) => {
      scrambleDecode(el, el.dataset.hubCipher || el.textContent, {
        ...hubOpts,
        duration: 950,
        delay: 200 + Math.min(idx, 10) * 95,
        mode: 'cipher'
      });
    });
  }

  function runSubscribeModalFX() {
    stopPoolFX(subFxRafs, subFxTimers, subscribeModal);
    if (prefersReducedMotion || !subscribeModalPanel) return;
    syncWireframes(subscribeModalPanel);
    const subOpts = { rafPool: subFxRafs, timerPool: subFxTimers };

    subscribeModalPanel.classList.remove('is-booting', 'is-drawing');
    void subscribeModalPanel.offsetWidth;
    subscribeModalPanel.classList.add('is-booting', 'is-drawing');

    if (subscribeModalCode) {
      const txt = subscribeModalCode.dataset.finalText || subscribeModalCode.textContent;
      subscribeModalCode.dataset.finalText = txt;
      scrambleDecode(subscribeModalCode, txt, { ...subOpts, duration: 1050, delay: 40, mode: 'cipher' });
    }
    if (subscribeModalTitle) {
      const txt = subscribeModalTitle.dataset.finalText || subscribeModalTitle.textContent;
      subscribeModalTitle.dataset.finalText = txt;
      scrambleDecode(subscribeModalTitle, txt, { ...subOpts, duration: 1100, delay: 280, mode: 'cipher' });
    }
    if (subscribeModalSubtitle) {
      const txt = subscribeModalSubtitle.dataset.finalText || subscribeModalSubtitle.textContent;
      subscribeModalSubtitle.dataset.finalText = txt;
      typewriterStream(subscribeModalSubtitle, txt, { ...subOpts, duration: 1550, delay: 620 });
    }
  }

  function openSubscribeModal() {
    if (!subscribeModal) return;
    if (briefingData) {
      populateRegionSelects((briefingData[getCurrentKstSlot()] || briefingData.day)?.weather || []);
    }
    if (subRegionSelect) subRegionSelect.value = selectedRegionId;
    subscribeModal.hidden = false;
    syncModalState();
    runSubscribeModalFX();
    if (subscribeModalClose) subscribeModalClose.focus();
  }

  function closeSubscribeModal() {
    if (!subscribeModal || subscribeModal.hidden) return;
    stopPoolFX(subFxRafs, subFxTimers, subscribeModal);
    if (subscribeModalPanel) subscribeModalPanel.classList.remove('is-booting', 'is-drawing');
    subscribeModal.hidden = true;
    syncModalState();
  }

  if (openActiveBriefBtn) openActiveBriefBtn.addEventListener('click', () => openBriefingModal(getCurrentKstSlot()));
  if (openSubscribeBtn) openSubscribeBtn.addEventListener('click', openSubscribeModal);
  if (subscribeModal && subscribeModalClose) {
    subscribeModalClose.addEventListener('click', closeSubscribeModal);
    subscribeModal.addEventListener('click', (e) => {
      if (e.target === subscribeModal) closeSubscribeModal();
    });
  }
  if (heroTicker) {
    heroTicker.addEventListener('click', () => openBriefingModal(getCurrentKstSlot()));
    heroTicker.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openBriefingModal(getCurrentKstSlot());
      }
    });
  }
  if (briefingModal) {
    briefingModal.addEventListener('click', (e) => {
      if (e.target === briefingModal) closeBriefingModal();
    });
  }
  if (briefingModalClose) {
    briefingModalClose.addEventListener('click', closeBriefingModal);
  }
  if (briefingModalCloseBottom) {
    briefingModalCloseBottom.addEventListener('click', closeBriefingModal);
  }
  if (briefingScrollTopBtn && briefingScrollBody) {
    briefingScrollTopBtn.addEventListener('click', () => {
      briefingScrollBody.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (readerModal && readerModalClose) {
    readerModalClose.addEventListener('click', closeReaderModal);
    readerModal.addEventListener('click', (e) => {
      if (e.target === readerModal) closeReaderModal();
    });
  }
  if (briefingRegionSelect) {
    briefingRegionSelect.addEventListener('change', (e) => {
      selectedRegionId = e.target.value || 'seoul';
      try {
        window.localStorage.setItem('ksis_region', selectedRegionId);
      } catch {}
      if (subRegionSelect) subRegionSelect.value = selectedRegionId;
      renderHeroTicker();
      renderBriefingModal({ animateWeatherOnly: true });
    });
  }
  if (briefingNewsTabs) {
    briefingNewsTabs.querySelectorAll('.bnews-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeNewsTab = btn.dataset.news || 'headline';
        renderBriefingNews(getActiveSnapshot(), { animateFeed: true, immediate: true });
      });
    });
  }

  // 이메일 브리핑 구독 신청 처리 (Google Apps Script 웹 앱 연동)
  if (subForm) {
    subForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameVal = (document.getElementById('sub-name')?.value || '').trim();
      const emailVal = (document.getElementById('sub-email')?.value || '').trim();
      const regionVal = (subRegionSelect?.value || 'seoul').trim();
      const regionName = subRegionSelect?.options[subRegionSelect.selectedIndex]?.text || '서울';
      const scheduleVal = (document.getElementById('sub-schedule')?.value || 'both').trim();
      const pressSelect = document.getElementById('sub-press');
      const pressVal = (pressSelect?.value || 'ksis_default').trim();
      const pressLabel = (pressSelect?.options[pressSelect.selectedIndex]?.text || '기본 추천').split(' (')[0];

      if (!nameVal || !emailVal) return;

      const endpoint = typeof BRIEFING_SUBSCRIBE_ENDPOINT === 'string' ? BRIEFING_SUBSCRIBE_ENDPOINT.trim() : '';
      if (!endpoint) {
        if (subToast) {
          subToast.textContent = '현재 메일 발송 서버가 점검 중입니다. 잠시 후 다시 시도해 주세요.';
          subToast.hidden = false;
        }
        return;
      }

      if (subSubmitBtn) {
        subSubmitBtn.disabled = true;
        subSubmitBtn.textContent = '구독 등록 중...';
      }
      try {
        await fetch(endpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            regionId: regionVal,
            regionName: regionName,
            schedule: scheduleVal,
            pressPreset: pressVal,
            pressPresetName: pressLabel
          })
        });
        if (subToast) {
          subToast.textContent = `✓ ${nameVal}님(${regionName} · ${pressLabel})의 KSIS 브리핑 설정이 저장되었습니다! (기존 이메일은 중복 없이 자동 변경)`;
          subToast.hidden = false;
        }
        subForm.reset();
        if (subRegionSelect) subRegionSelect.value = selectedRegionId;
      } catch {
        if (subToast) {
          subToast.textContent = '구독 요청 중 네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
          subToast.hidden = false;
        }
      } finally {
        if (subSubmitBtn) {
          subSubmitBtn.disabled = false;
          subSubmitBtn.textContent = '정기 브리핑 신청 / 설정 변경';
        }
      }
    });
  }

  async function loadBriefingData() {
    try {
      const bucket = Math.floor(Date.now() / 600000); // 10분 단위 캐시 갱신
      const resp = await fetch(`data/briefing.json?t=${bucket}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      briefingData = await resp.json();
      activeBriefingSlot = getCurrentKstSlot();
      renderHeroTicker();
      populateRegionSelects((briefingData[activeBriefingSlot] || briefingData.day)?.weather || []);
    } catch {
      if (heroTicker) {
        heroTicker.innerHTML = `<span class="ticker-loading mono">BRIEFING STANDBY · 07:30 / 18:00 KST</span>`;
      }
    }
  }

  /* ======================================================================
     10. KSIS 범용 통합 취업 · 훈련 레이더 (전국 17개 시·도 · 자유 검색어)
     ====================================================================== */
  let activeCareerTab = 'jobs';
  let recentCareerQueries = [];
  try {
    const saved = JSON.parse(window.localStorage.getItem('ksis_career_recent') || '[]');
    if (Array.isArray(saved)) recentCareerQueries = saved.slice(0, 5);
  } catch {}

  function saveRecentCareerQuery(q) {
    const clean = String(q || '').trim();
    if (!clean) return;
    recentCareerQueries = [clean, ...recentCareerQueries.filter((x) => x !== clean)].slice(0, 5);
    try {
      window.localStorage.setItem('ksis_career_recent', JSON.stringify(recentCareerQueries));
    } catch {}
  }

  function getCheckedValues(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map((el) => el.value);
  }

  function formatMultiLabel(list, emptyText) {
    if (!list.length) return emptyText;
    if (list.length <= 2) return list.join('·');
    return `${list.slice(0, 2).join('·')} 외 ${list.length - 2}`;
  }

  function closeCareerDropdowns() {
    if (careerRegionPanel) careerRegionPanel.hidden = true;
    if (careerRegionTrigger) careerRegionTrigger.setAttribute('aria-expanded', 'false');
    if (careerExpPanel) careerExpPanel.hidden = true;
    if (careerExpTrigger) careerExpTrigger.setAttribute('aria-expanded', 'false');
  }

  function buildCareerSearchTerms() {
    const rawQ = (careerQueryInput ? careerQueryInput.value : '').trim();
    const regions = getCheckedValues(careerRegionChecks);
    const exps = getCheckedValues(careerExpChecks);
    const regionJoined = regions.map((r) => (r === '온라인' ? '재택 온라인' : r)).join(' ');
    const expJoined = exps.join(' ');
    const combinedJob = [regionJoined, rawQ, expJoined].filter(Boolean).join(' ').trim();
    const combinedTrain = [regions.join(' '), rawQ].filter(Boolean).join(' ').trim();
    return {
      rawQ,
      regions,
      exps,
      combinedJob,
      combinedTrain,
      displayKeyword: rawQ || '전체 직무 · 과정',
      displayRegion: regions.length ? regions.join(' · ') : '전국 전체',
      displayExp: exps.length ? exps.join(' · ') : '조건 전체'
    };
  }

  const WORK24_LOC_MAP = {
    서울: '11000',
    부산: '26000',
    대구: '27000',
    인천: '28000',
    광주: '29000',
    대전: '30000',
    울산: '31000',
    세종: '36110',
    경기: '41000',
    강원: '51000',
    충북: '43000',
    충남: '44000',
    전북: '52000',
    전남: '46000',
    경북: '47000',
    경남: '48000',
    제주: '50000'
  };

  const SARAMIN_LOC_MAP = {
    서울: '101000',
    경기: '102000',
    광주: '103000',
    대구: '104000',
    대전: '105000',
    부산: '106000',
    울산: '107000',
    인천: '108000',
    강원: '109000',
    경남: '110000',
    경북: '111000',
    전남: '112000',
    전북: '113000',
    충북: '114000',
    충남: '115000',
    제주: '116000',
    세종: '118000'
  };

  const JOBKOREA_LOC_MAP = {
    서울: 'I000',
    경기: 'B000',
    인천: 'K000',
    대전: 'G000',
    세종: '1000',
    충남: 'O000',
    충북: 'P000',
    광주: 'E000',
    전남: 'L000',
    전북: 'M000',
    대구: 'F000',
    경북: 'D000',
    부산: 'H000',
    울산: 'J000',
    경남: 'C000',
    강원: 'A000',
    제주: 'N000'
  };

  function getJobRadarChannels(t) {
    const rawQ = t.rawQ;
    const physicalRegions = t.regions.filter((r) => r !== '온라인');
    const encRaw = encodeURIComponent(rawQ);

    // 1순위: 고용24(워크넷) 공식 파라미터 + 17개 시·도 행정코드 + 조건코드
    const wParts = [
      'keywordWantedTitle=Y',
      'keywordBusiNm=Y',
      'keywordJobCont=Y',
      'keywordStaAreaNm=Y'
    ];
    if (rawQ) {
      wParts.push(`srcKeyword=${encRaw}`);
      wParts.push(`keyword=${encRaw}`);
    }
    const wLocs = physicalRegions.map((r) => WORK24_LOC_MAP[r]).filter(Boolean);
    if (wLocs.length) wParts.push(`region=${wLocs.join(',')}`);
    const wCareers = [];
    if (t.exps.includes('신입')) wCareers.push('N');
    if (t.exps.includes('경력')) wCareers.push('E');
    if (wCareers.length) wParts.push(`careerTypes=${wCareers.join(',')}`);
    const wEdus = [];
    if (t.exps.includes('학력무관')) wEdus.push('00');
    if (t.exps.includes('고졸')) wEdus.push('03');
    if (t.exps.includes('초대졸')) wEdus.push('04');
    if (t.exps.includes('대졸')) wEdus.push('05');
    if (wEdus.length) wParts.push(`education=${wEdus.join(',')}`);
    if (t.exps.includes('정규직')) wParts.push('empTpGbcd=10');
    const work24Url = `https://www.work24.go.kr/wk/a/b/1200/retriveDtlEmpSrchList.do?${wParts.join('&')}`;

    // 2) 잡코리아: 순수 키워드 + 공식 다중 지역코드(local)
    const jkParts = ['tabType=recruit'];
    if (rawQ) jkParts.push(`stext=${encRaw}`);
    const jkLocs = physicalRegions.map((r) => JOBKOREA_LOC_MAP[r]).filter(Boolean);
    if (jkLocs.length) jkParts.push(`local=${jkLocs.join(',')}`);
    if (t.exps.includes('신입')) jkParts.push('careerType=1');
    const jobkoreaUrl = `https://www.jobkorea.co.kr/Search/?${jkParts.join('&')}`;

    // 3) 사람인: 순수 키워드 + 공식 다중 지역코드(loc_mcd) + 조건 코드
    const sParts = ['searchType=search'];
    if (rawQ) sParts.push(`searchword=${encRaw}`);
    const sLocs = physicalRegions.map((r) => SARAMIN_LOC_MAP[r]).filter(Boolean);
    if (sLocs.length) sParts.push(`loc_mcd=${sLocs.join(',')}`);
    const sExps = [];
    if (t.exps.includes('신입')) sExps.push('1');
    if (t.exps.includes('경력')) sExps.push('2');
    if (sExps.length) sParts.push(`exp_cd=${sExps.join(',')}`);
    if (t.exps.includes('학력무관')) sParts.push('edu_none=y');
    const sEdus = [];
    if (t.exps.includes('고졸')) sEdus.push('1');
    if (t.exps.includes('초대졸')) sEdus.push('2');
    if (t.exps.includes('대졸')) sEdus.push('3');
    if (sEdus.length) sParts.push(`edu_lv=${sEdus.join(',')}`);
    const sTypes = [];
    if (t.exps.includes('정규직')) sTypes.push('1');
    if (t.exps.includes('계약직')) sTypes.push('2');
    if (sTypes.length) sParts.push(`job_type=${sTypes.join(',')}`);
    if (t.regions.includes('온라인') || t.exps.includes('재택')) sParts.push('is_remote=y');
    const saraminUrl = `https://www.saramin.co.kr/zf_user/search/recruit?${sParts.join('&')}`;

    // 4) 공공·기타 채용 플랫폼
    const gojobsUrl = rawQ
      ? `https://www.google.com/search?q=${encodeURIComponent(`site:gojobs.go.kr ${rawQ} ${physicalRegions[0] || ''}`.trim())}`
      : 'https://www.gojobs.go.kr/apmList.do?menuNo=401';
    const jobalioUrl = rawQ
      ? `https://www.google.com/search?q=${encodeURIComponent(`site:job.alio.go.kr ${rawQ} ${physicalRegions[0] || ''}`.trim())}`
      : 'https://job.alio.go.kr/recruit.do';
    const incruitUrl = rawQ
      ? `https://search.incruit.com/list/search.asp?col=job&kw=${encRaw}`
      : 'https://job.incruit.com/jobdb_list/searchjob.asp';
    // 국가 공인 고용24 최우선 -> 공공(나라일터·잡알리오) -> 민간(사람인) : 100% 초고속·정상 열림 검증 4대 채널
    return [
      {
        id: '고용24',
        name: '고용24',
        label: '🟢 고용24',
        live: true,
        badge: '국가 공인',
        queryPreview: `${t.displayRegion} · ${rawQ || '전체 공고'}`,
        url: work24Url,
        memo: '고용노동부·한국고용정보원 국가 공식 통합 채용망입니다. 전국 시·군·구 일자리센터 연계 공고를 최신순으로 조회합니다.'
      },
      {
        id: '나라일터',
        name: '나라일터',
        label: '🔵 나라일터',
        live: true,
        badge: '국가·지자체',
        queryPreview: rawQ ? `공공 · ${rawQ}` : '국가·지자체 채용',
        url: gojobsUrl,
        memo: '인사혁신처 운영 중앙부처·지자체·보건소·공공기관 경력경쟁·공무직 공고를 최신순으로 조회합니다.'
      },
      {
        id: '잡알리오',
        name: '잡알리오',
        label: '🟣 잡알리오',
        live: true,
        badge: '국가 공기업',
        queryPreview: rawQ ? `공기업 · ${rawQ}` : '공공기관 공고',
        url: jobalioUrl,
        memo: '기획재정부 운영 전국 공기업·준정부기관 정규직 및 체험형 인턴 공식 공고를 최신순으로 조회합니다.'
      },
      {
        id: '사람인',
        name: '사람인',
        label: '🔷 사람인',
        live: true,
        badge: '민간 대형',
        queryPreview: `${t.displayRegion} · ${rawQ || '전체'}`,
        url: saraminUrl,
        memo: '선택한 복수 지역(loc_mcd)과 학력·경력·고용형태 코드가 적용된 사람인 공고를 최신 등록순으로 조회합니다.'
      }
    ];
  }

  function getTrainingRadarChannels(t) {
    const rawQ = t.rawQ;
    const physicalRegions = t.regions.filter((r) => r !== '온라인');
    const qWithReg = [physicalRegions[0] || '', rawQ].filter(Boolean).join(' ').trim();
    const encRaw = encodeURIComponent(rawQ || '');
    return [
      {
        id: '고용24 국비',
        name: '고용24 국비',
        label: '🏛️ 고용24 국비',
        live: true,
        badge: '정부 공식',
        queryPreview: rawQ || '전체 국비과정',
        url: rawQ
          ? `https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do?keyword=${encRaw}&keywordType=1`
          : 'https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do',
        memo: '전국 국민내일배움카드 국비지원 학원·산대특 훈련과정(기관·회차·기간·자비부담액)을 실시간 조회합니다.'
      },
      {
        id: 'K-디지털 온라인',
        name: 'K-디지털 온라인',
        label: '💻 K-디지털 온라인',
        live: true,
        badge: '100% 온라인',
        queryPreview: rawQ ? `K-디지털 · ${rawQ}` : 'AI·SW 온라인',
        url: `https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do?keyword=${encodeURIComponent(rawQ || '')}&keywordType=1&crseTracseSe=C0105&traingMthCd=M1002`,
        memo: '집에서 수강하는 K-디지털 기초역량 온라인 국비지원 과정을 실시간 조회합니다.'
      },
      {
        id: '큐넷 자격',
        name: '큐넷 자격',
        label: '🎓 큐넷 자격 ↗',
        live: false,
        aux: true,
        badge: '보조 정보 · 국가자격',
        queryPreview: rawQ ? `자격 · ${rawQ}` : '국가기술자격',
        url: rawQ
          ? `https://www.google.com/search?q=${encodeURIComponent(`site:q-net.or.kr ${rawQ}`)}`
          : 'https://www.q-net.or.kr/',
        memo: '[보조 정보 사이트] 한국산업인력공단 큐넷(Q-Net) 국가기술자격 시험 일정·응시자격·출제기준 화면으로 바로 연결합니다.'
      },
      {
        id: 'NCS 학습모듈',
        name: 'NCS 학습모듈',
        label: '📘 NCS 학습모듈 ↗',
        live: false,
        aux: true,
        badge: '보조 정보 · 무료 교재',
        queryPreview: rawQ ? `NCS · ${rawQ}` : 'NCS 전체',
        url: rawQ
          ? `https://www.google.com/search?q=${encodeURIComponent(`site:ncs.go.kr ${rawQ}`)}`
          : 'https://www.ncs.go.kr/',
        memo: '[보조 정보 사이트] 직무별 국가표준 공식 NCS 학습모듈 PDF 무료 자료 화면으로 바로 연결합니다.'
      }
    ];
  }

  let liveCareerReqSeq = 0;
  let activeCareerChannel = 'ALL';
  let liveCareerPayload = null;
  let liveCareerTerms = null;
  let liveCareerChannels = [];

  function normalizeCareerItemUrl(rawUrl) {
    const clean = String(rawUrl || '').replace(/&amp;/g, '&').trim();
    if (!clean) return '#';
    // 사람인: &amp; 꼬임·불필요한 추적 파라미터 제거 후 공식 공고 직통 주소로 정규화
    const mSaramin = clean.match(/saramin\.co\.kr[\s\S]*?rec_idx=(\d+)/i);
    if (mSaramin) {
      return `https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx=${mSaramin[1]}`;
    }
    // 인크루트: 불필요한 &src=etc*search 제거 후 공식 공고 번호 직통 주소 사용
    const mIncruit = clean.match(/incruit\.com[\s\S]*?job=(\d+)/i);
    if (mIncruit) {
      return `https://job.incruit.com/jobdb_info/jobpost.asp?job=${mIncruit[1]}`;
    }
    return clean;
  }

  function getCareerSourceClass(source) {
    if (source === '고용24' || source === '고용24 국비') return 'src-work24';
    if (source === '나라일터') return 'src-gojobs';
    if (source === '잡알리오') return 'src-alio';
    if (source === '잡플러스') return 'src-cleaneye';
    if (source === '사람인') return 'src-saramin';
    if (source === 'K-디지털 온라인') return 'src-kdigital';
    if (source === '큐넷 자격') return 'src-qnet';
    return '';
  }

  function renderCareerCategoryBar(channels, payload) {
    const counts = (payload && payload.sourceCounts) || {};
    const totalCount = payload && Array.isArray(payload.items) ? payload.items.length : 0;
    const allBtn = `
      <button type="button" class="career-cat-btn ${activeCareerChannel === 'ALL' ? 'is-active' : ''}" data-cat-id="ALL">
        <span>🌐 전체 최신순</span>
        ${payload ? `<span class="career-cat-cnt">(${totalCount})</span>` : ''}
      </button>
    `;
    const liveChs = channels.filter((ch) => !ch.aux);
    const auxChs = channels.filter((ch) => ch.aux);
    const renderBtn = (ch) => {
      const cnt = ch.live && payload ? counts[ch.id] ?? 0 : null;
      const srcCls = getCareerSourceClass(ch.id);
      return `
        <button type="button" class="career-cat-btn ${srcCls} ${activeCareerChannel === ch.id ? 'is-active' : ''}" data-cat-id="${escapeHtml(ch.id)}">
          <span>${escapeHtml(ch.label)}</span>
          ${cnt !== null ? `<span class="career-cat-cnt">(${cnt})</span>` : ''}
        </button>
      `;
    };
    const liveBtns = liveChs.map(renderBtn).join('');
    const auxHtml = auxChs.length
      ? `<span style="font-size:0.68rem;color:#64748b;margin:0 0.25rem;user-select:none;">| 보조 정보</span>${auxChs.map(renderBtn).join('')}`
      : '';

    return `<div class="career-cat-bar" role="tablist" aria-label="플랫폼별 결과 카테고리">${allBtn}${liveBtns}${auxHtml}</div>`;
  }

  function renderCareerCategoryView(t, channels, payload, isLoading) {
    if (!careerTableWrap) return;
    const catBarHtml = renderCareerCategoryBar(channels, payload);
    const activeCh = channels.find((c) => c.id === activeCareerChannel);

    // 1) 직통 전용 채널(잡코리아·NCS·수강후기) 클릭 시 대기 0초로 즉시 안내 패널 표시
    if (activeCh && !activeCh.live) {
      careerTableWrap.innerHTML =
        catBarHtml +
        `<div class="career-direct-panel">
          <span class="career-query-pill">${escapeHtml(activeCh.queryPreview)}</span>
          <h4>${escapeHtml(activeCh.name)} 공식 검색 결과 바로 열기</h4>
          <p>${escapeHtml(activeCh.memo)}</p>
          <a href="${escapeHtml(activeCh.url)}" target="_blank" rel="noopener noreferrer" class="career-direct-cta">${escapeHtml(activeCh.name)} 결과 바로 열기 ↗</a>
        </div>`;
      bindCareerCategoryEvents(t, channels, payload);
      return;
    }

    // 2) 스캔 로딩 중
    if (isLoading) {
      careerTableWrap.innerHTML =
        catBarHtml +
        `<div class="career-live-loading mono">📡 [${escapeHtml(t.displayRegion)}] "${escapeHtml(t.displayKeyword)}" 전체 채널 실시간 스캔 중... (약 2~4초)</div>`;
      bindCareerCategoryEvents(t, channels, payload);
      return;
    }

    // 3) 아직 스캔 전 초기 화면 (정렬 기준 투명 안내 + 개별 탭 선택 시에만 해당 공식 링크 표시)
    if (!payload) {
      const liveSummary =
        activeCareerTab === 'trainings'
          ? '고용24 국비 · K-디지털 온라인'
          : '고용24 · 나라일터 · 잡알리오 · 사람인';
      const sortRuleHtml =
        activeCareerTab === 'trainings'
          ? `<div style="margin:0.75rem auto 0;max-width:520px;text-align:left;padding:0.65rem 0.85rem;border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid rgba(56,189,248,0.22);font-size:0.74rem;line-height:1.65;color:#cbd5e1;">
               <div style="color:#7dd3fc;font-weight:700;margin-bottom:0.2rem;">📋 배열 기준 안내</div>
               <div>1. <strong>가장 가까운 최신 개강일 순</strong>으로 상단에 배열됩니다.</div>
               <div>2. 같은 개강일은 각 채널 최신순으로 번갈아 표시하며, 중복 과정은 자동 제거됩니다.</div>
             </div>`
          : `<div style="margin:0.75rem auto 0;max-width:520px;text-align:left;padding:0.65rem 0.85rem;border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid rgba(56,189,248,0.22);font-size:0.74rem;line-height:1.65;color:#cbd5e1;">
               <div style="color:#7dd3fc;font-weight:700;margin-bottom:0.2rem;">📋 배열 기준 안내</div>
               <div>1. <strong>최신 등록일 순</strong>(오늘 등록된 공고가 최상단)으로 배열됩니다.</div>
               <div>2. 같은 날 등록된 공고는 <strong>고용24 · 나라일터 · 잡알리오 · 사람인</strong> 최신 1위부터 공정하게 교차 배열하며, 중복 공고는 자동 제거됩니다.</div>
             </div>`;
      careerTableWrap.innerHTML =
        catBarHtml +
        `<div class="career-direct-panel">
          <h4>검색어와 지역·조건을 고른 뒤 [🔍 스캔]을 눌러보세요</h4>
          <p><strong>🌐 전체 최신순</strong>에서는 <strong>${liveSummary}</strong>의 공고를 최신순으로 통합해 보여드리며, 위 사이트 탭을 누르면 해당 사이트 정보만 따로 모아볼 수 있습니다.</p>
          ${sortRuleHtml}
          ${activeCh ? `<div style="margin-top:0.85rem;"><a href="${escapeHtml(activeCh.url)}" target="_blank" rel="noopener noreferrer" class="career-link-btn">${escapeHtml(activeCh.name)} 공식 사이트 바로 열기 ↗</a></div>` : ''}
        </div>`;
      bindCareerCategoryEvents(t, channels, payload);
      return;
    }

    // 4) 실시간 데이터 표시 (전체 추천 vs 개별 사이트 전체)
    let list = [];
    if (activeCareerChannel === 'ALL') {
      list = Array.isArray(payload.items) ? payload.items : [];
    } else if (payload.bySource && Array.isArray(payload.bySource[activeCareerChannel])) {
      list = payload.bySource[activeCareerChannel];
    } else {
      list = (payload.items || []).filter((it) => it.source === activeCareerChannel);
    }

    const subBarHtml = activeCh
      ? `<div class="career-tab-subbar">
           <span><strong>${escapeHtml(activeCh.name)}</strong> 실시간 결과 <strong>${list.length}건</strong> · ${escapeHtml(activeCh.memo)}</span>
           <a href="${escapeHtml(activeCh.url)}" target="_blank" rel="noopener noreferrer" class="career-link-btn">${escapeHtml(activeCh.name)} 전체 보기 ↗</a>
         </div>`
      : `<div class="career-tab-subbar">
           <span><strong>🌐 전체 최신순</strong> · ${activeCareerTab === 'trainings' ? '가장 가까운 최신 개강 과정 순' : '최신 등록 공고 순'} 통합 정렬 (<strong>${list.length}건</strong>)</span>
           <span>원하는 사이트 탭을 누르면 해당 사이트 정보만 모아봅니다</span>
         </div>`;

    if (list.length === 0) {
      careerTableWrap.innerHTML =
        catBarHtml +
        subBarHtml +
        `<div class="career-empty">
          <strong>[${escapeHtml(t.displayRegion)}] "${escapeHtml(t.displayKeyword)}"</strong> 조건의 검색 결과가 없습니다.<br />
          다른 사이트 탭을 눌러보시거나 지역·조건을 넓혀 다시 스캔해 보세요.
        </div>`;
      bindCareerCategoryEvents(t, channels, payload);
      return;
    }

    const cardsHtml = list
      .map((item, idx) => {
        const srcCls = getCareerSourceClass(item.source || '');
        const safeUrl = normalizeCareerItemUrl(item.url);
        return `
          <article class="career-card ${srcCls}">
            <div>
              <div class="career-card-top">
                <div class="career-card-badges">
                  <span class="career-source-tag ${srcCls}">${escapeHtml(item.source || '')}</span>
                  ${item.postedDate ? `<span class="career-card-reg">등록 ${escapeHtml(item.postedDate.slice(5))}</span>` : ''}
                </div>
                <span class="career-dday-pill is-open">${escapeHtml(item.deadline || '확인')}</span>
              </div>
              <div class="career-card-company" style="margin-top:0.42rem;">${escapeHtml(item.company || '')}</div>
              <h4 class="career-card-title" style="margin:0.18rem 0 0.34rem;">${escapeHtml(item.title || '')}</h4>
              <p class="career-card-cond" style="margin:0;">${escapeHtml(item.condition || '세부 조건은 공고 원문에서 확인하세요.')}</p>
            </div>
            <div class="career-card-foot">
              <button type="button" class="career-card-ai-btn" data-ai-card-idx="${idx}">🤖 AI 분석</button>
              <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="career-link-btn">공고 열기 ↗</a>
            </div>
          </article>
        `;
      })
      .join('');

    careerTableWrap.innerHTML =
      catBarHtml +
      subBarHtml +
      `<div class="career-card-grid">${cardsHtml}</div>`;

    bindCareerCategoryEvents(t, channels, payload, list);
  }

  function bindCareerCategoryEvents(t, channels, payload, currentList = []) {
    if (!careerTableWrap) return;
    careerTableWrap.querySelectorAll('[data-cat-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCareerChannel = btn.dataset.catId || 'ALL';
        renderCareerCategoryView(t, channels, payload, false);
      });
    });
    careerTableWrap.querySelectorAll('[data-ai-card-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.aiCardIdx);
        const item = currentList[idx];
        if (!item) return;
        const q = `"${item.company} - ${item.title}" 공고에 지원할 때 핵심 준비 포인트와 관련 검색어를 알려줘`;
        askCareerAiAssistant(q, item);
      });
    });
  }

  // 우측 KSIS AI 커리어 비서 (Apps Script Gemini 연동 + 미설정 시 즉시 스마트 폴백)
  const careerAiFeed = document.getElementById('career-ai-feed');
  const careerAiChips = document.getElementById('career-ai-chips');
  const careerAiForm = document.getElementById('career-ai-form');
  const careerAiInput = document.getElementById('career-ai-input');
  const careerAiSend = document.getElementById('career-ai-send');

  function appendCareerAiMsg(role, htmlText, keywords = []) {
    if (!careerAiFeed) return null;
    const box = document.createElement('div');
    box.className = `career-ai-msg ${role === 'user' ? 'is-user' : 'is-bot'}`;
    box.innerHTML = htmlText;
    if (Array.isArray(keywords) && keywords.length > 0) {
      const kwRow = document.createElement('div');
      kwRow.className = 'career-ai-kw-row';
      keywords.slice(0, 5).forEach((kw) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'career-ai-kw-btn';
        b.textContent = `🔍 ${kw}`;
        b.addEventListener('click', () => {
          if (careerQueryInput) careerQueryInput.value = kw;
          saveRecentCareerQuery(kw);
          renderCareerModal({ scanFx: true });
        });
        kwRow.appendChild(b);
      });
      box.appendChild(kwRow);
    }
    careerAiFeed.appendChild(box);
    careerAiFeed.scrollTop = careerAiFeed.scrollHeight;
    return box;
  }

  function buildLocalCareerAiFallback(question, focusItem) {
    const t = buildCareerSearchTerms();
    const q = t.rawQ || '';
    const items = (liveCareerPayload && Array.isArray(liveCareerPayload.items) && liveCareerPayload.items) || [];
    if (focusItem) {
      return {
        reply:
          `<strong>[${escapeHtml(focusItem.source)}] ${escapeHtml(focusItem.company)}</strong><br />` +
          `• <strong>공고명:</strong> ${escapeHtml(focusItem.title)}<br />` +
          `• <strong>조건:</strong> ${escapeHtml(focusItem.condition || '원문 확인')}<br />` +
          `• <strong>준비 팁:</strong> 공고 제목의 핵심 직무 키워드를 이력서 상단 경력 요약에 먼저 배치하고, 마감일(<strong>${escapeHtml(focusItem.deadline || '확인')}</strong>) 전 미리 지원하는 것이 유리합니다.`,
        keywords: [q || focusItem.title.split(/\s+/)[0] || '채용', '국민취업지원제도', '공공기관']
      };
    }
    if (/요약|핵심|스캔/.test(question) && items.length > 0) {
      const top3 = items.slice(0, 3).map((it) => `• [${escapeHtml(it.source)}] <strong>${escapeHtml(it.company)}</strong> — ${escapeHtml(it.title.slice(0, 36))}`).join('<br />');
      return {
        reply: `현재 <strong>[${escapeHtml(t.displayRegion)}]</strong> 최신 공고 <strong>${items.length}건</strong>이 스캔되었습니다.<br /><br />${top3}<br /><br />카드 하단의 <strong>🤖 AI 분석</strong>을 누르면 개별 공고별 팁도 바로 확인하실 수 있습니다.`,
        keywords: q ? [q, `${q} 신입`, `${q} 공공기관`] : ['직업상담사', '행정 사무', '파이썬 데이터']
      };
    }
    const baseKws = /상담|복지/.test(question + ' ' + q)
      ? ['직업상담사', '국민취업지원제도', '취업지원관', '일자리센터']
      : /개발|파이썬|AI|데이터/i.test(question + ' ' + q)
        ? ['파이썬', '생성형 AI', '데이터 분석', '업무 자동화']
        : ['직업상담사', '회계 사무', '공공기관 행정', '생성형 AI'];
    return {
      reply:
        `<strong>[${escapeHtml(t.displayRegion)} · ${escapeHtml(t.displayExp)}]</strong> 기준으로 바로 스캔해 볼 만한 실용 검색어를 추천해 드립니다.<br />` +
        `아래 초록색 키워드를 누르시면 <strong>즉시 실시간 스캔</strong>이 실행됩니다.`,
      keywords: baseKws
    };
  }

  async function askCareerAiAssistant(rawQuestion, focusItem = null) {
    const question = String(rawQuestion || '').trim();
    if (!question) return;
    appendCareerAiMsg('user', escapeHtml(question));
    const loadingEl = appendCareerAiMsg('bot', '🛰️ KSIS AI가 조건과 공고를 분석 중입니다...');
    if (careerAiSend) careerAiSend.disabled = true;

    const endpoint = String(SUBSCRIBE_CFG.endpoint || '').trim();
    const t = buildCareerSearchTerms();
    const topSample = ((liveCareerPayload && liveCareerPayload.items) || [])
      .slice(0, 6)
      .map((it) => `[${it.source}] ${it.company} - ${it.title} (${it.deadline})`)
      .join(' | ');
    const ctxObj = {
      tab: activeCareerTab,
      keyword: t.rawQ || '',
      region: t.displayRegion,
      cond: t.displayExp,
      focus: focusItem ? `${focusItem.source} ${focusItem.company} ${focusItem.title} ${focusItem.condition}` : '',
      scanned: topSample
    };

    try {
      if (!endpoint) throw new Error('NO_ENDPOINT');
      const params = new URLSearchParams({
        ai: 'career',
        q: question.slice(0, 180),
        ctx: JSON.stringify(ctxObj).slice(0, 900),
        t: String(Date.now())
      });
      const resp = await fetch(`${endpoint}?${params.toString()}`, { method: 'GET' });
      const data = await resp.json();
      if (data && data.ok && data.reply) {
        if (loadingEl) loadingEl.remove();
        const formatted = escapeHtml(data.reply).replace(/\n/g, '<br />');
        appendCareerAiMsg('bot', formatted, Array.isArray(data.keywords) ? data.keywords : []);
        return;
      }
      throw new Error('FALLBACK');
    } catch {
      if (loadingEl) loadingEl.remove();
      const fb = buildLocalCareerAiFallback(question, focusItem);
      appendCareerAiMsg('bot', fb.reply, fb.keywords);
    } finally {
      if (careerAiSend) careerAiSend.disabled = false;
    }
  }

  if (careerAiForm) {
    careerAiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!careerAiInput) return;
      const q = careerAiInput.value.trim();
      if (!q) return;
      careerAiInput.value = '';
      askCareerAiAssistant(q);
    });
  }
  if (careerAiChips) {
    careerAiChips.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.dataset.aiPrompt || '';
        if (prompt) askCareerAiAssistant(prompt);
      });
    });
  }

  async function fetchLiveRadarResults(t, channels, reqSeq) {
    const endpoint = typeof BRIEFING_SUBSCRIBE_ENDPOINT === 'string' ? BRIEFING_SUBSCRIBE_ENDPOINT.trim() : '';
    if (!endpoint || !careerTableWrap) return;

    const params = new URLSearchParams({
      radar: activeCareerTab,
      q: t.rawQ || '',
      regions: t.regions.join(','),
      exps: t.exps.join(','),
      t: String(Date.now())
    });

    const scanBtn = careerSearchForm ? careerSearchForm.querySelector('.career-scan-btn') : null;
    if (scanBtn) {
      scanBtn.disabled = true;
      scanBtn.textContent = '⏳ 스캔 중...';
    }
    try {
      const resp = await fetch(`${endpoint}?${params.toString()}`, { method: 'GET' });
      const text = await resp.text();
      if (reqSeq !== liveCareerReqSeq) return;

      let data = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }

      if (!data || !data.ok || !Array.isArray(data.items)) {
        liveCareerPayload = null;
        renderCareerCategoryView(t, channels, { items: [], bySource: {}, sourceCounts: {} }, false);
        return;
      }

      // 이전 배포 버전에서 인크루트·점핏 데이터가 올 경우 화면에서 깔끔하게 제외
      if (data.bySource) {
        delete data.bySource['인크루트'];
        delete data.bySource['점핏'];
      }
      if (data.sourceCounts) {
        delete data.sourceCounts['인크루트'];
        delete data.sourceCounts['점핏'];
      }
      data.items = data.items.filter((it) => it.source !== '인크루트' && it.source !== '점핏');

      liveCareerPayload = data;
      liveCareerTerms = t;
      liveCareerChannels = channels;
      renderCareerCategoryView(t, channels, data, false);

      careerTableWrap.classList.remove('is-scanned');
      void careerTableWrap.offsetWidth;
      careerTableWrap.classList.add('is-scanned');
    } catch {
      if (reqSeq !== liveCareerReqSeq) return;
      liveCareerPayload = null;
      renderCareerCategoryView(t, channels, { items: [], bySource: {}, sourceCounts: {} }, false);
    } finally {
      if (scanBtn && reqSeq === liveCareerReqSeq) {
        scanBtn.disabled = false;
        scanBtn.textContent = '🔍 스캔';
      }
    }
  }

  function renderCareerModal(opts = {}) {
    if (!careerTableWrap) return;
    const isScanAction = Boolean(opts.scanFx);
    const t = buildCareerSearchTerms();
    const channels = activeCareerTab === 'jobs' ? getJobRadarChannels(t) : getTrainingRadarChannels(t);

    if (careerRegionLabel) {
      careerRegionLabel.textContent = formatMultiLabel(t.regions, '전국 전체');
    }
    if (careerRegionTrigger) {
      careerRegionTrigger.classList.toggle('has-selection', t.regions.length > 0);
    }
    if (careerExpLabel) {
      careerExpLabel.textContent = formatMultiLabel(t.exps, '조건 전체');
    }
    if (careerExpTrigger) {
      careerExpTrigger.classList.toggle('has-selection', t.exps.length > 0);
    }

    if (careerUpdatedMeta) {
      careerUpdatedMeta.textContent = `${formatMultiLabel(t.regions, '전국 전체')} // ${activeCareerTab === 'jobs' ? 'LIVE JOB RADAR' : 'LIVE TRAINING RADAR'}`;
    }

    if (careerSummaryBar) {
      const statusLine = isScanAction
        ? `<div class="career-scan-status">📡 <strong>[${escapeHtml(t.displayRegion)}] "${escapeHtml(t.displayKeyword)}"</strong> 통합 스캔 완료 · <strong>전체 추천</strong> 또는 원하는 사이트 탭을 눌러 확인하세요!</div>`
        : `<div class="career-scan-status" style="color:#94a3b8;border-top-color:rgba(148,163,184,0.14);">💡 검색어를 입력하고 <strong>[🔍 스캔]</strong>을 누르면 전체 추천과 사이트별 카테고리가 실시간으로 채워집니다!</div>`;
      careerSummaryBar.innerHTML = `
        <span class="career-stat-chip is-new">🎯 검색어 <strong>${escapeHtml(t.displayKeyword)}</strong></span>
        <span class="career-stat-chip is-train">📍 지역 <strong>${escapeHtml(t.displayRegion)}</strong></span>
        <span class="career-stat-chip">⚙ 조건 <strong>${escapeHtml(t.displayExp)}</strong></span>
        ${statusLine}
      `;
      careerSummaryBar.classList.toggle('is-scanned', isScanAction);
    }

    if (careerRecentRow) {
      if (recentCareerQueries.length > 0) {
        careerRecentRow.innerHTML =
          `<span class="career-quick-label mono">내 최근</span>` +
          recentCareerQueries
            .map(
              (rq) =>
                `<button type="button" class="career-quick-chip ${t.rawQ === rq ? 'is-active' : ''}" data-recent-q="${escapeHtml(rq)}">${escapeHtml(rq)}</button>`
            )
            .join('');
        careerRecentRow.hidden = false;
        careerRecentRow.querySelectorAll('[data-recent-q]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (careerQueryInput) careerQueryInput.value = btn.dataset.recentQ || '';
            activeCareerChannel = 'ALL';
            renderCareerModal({ scanFx: true });
          });
        });
      } else {
        careerRecentRow.hidden = true;
      }
    }

    if (careerQuickChips) {
      careerQuickChips.querySelectorAll('[data-q]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.q === t.rawQ);
      });
    }

    if (isScanAction) {
      liveCareerReqSeq += 1;
      const mySeq = liveCareerReqSeq;
      liveCareerPayload = null;
      if (careerScrollBody) careerScrollBody.scrollTo({ top: 0, behavior: 'smooth' });
      renderCareerCategoryView(t, channels, null, true);
      fetchLiveRadarResults(t, channels, mySeq);
    } else {
      careerTableWrap.classList.remove('is-scanned');
      renderCareerCategoryView(t, channels, liveCareerPayload, false);
    }
  }

  const careerFxRafs = new Set();
  const careerFxTimers = new Set();

  function runCareerModalFX() {
    stopPoolFX(careerFxRafs, careerFxTimers, careerModal);
    if (prefersReducedMotion || !careerModalShell) return;
    syncWireframes(careerModalShell);
    const fxOpts = { rafPool: careerFxRafs, timerPool: careerFxTimers };

    careerModalShell.classList.remove('is-booting', 'is-drawing');
    void careerModalShell.offsetWidth;
    careerModalShell.classList.add('is-booting', 'is-drawing');

    const tagEl = document.getElementById('career-modal-tag');
    const titleEl = document.getElementById('career-modal-title');
    const subEl = document.getElementById('career-modal-subtitle');

    if (tagEl) {
      const txt = tagEl.dataset.finalText || tagEl.textContent;
      tagEl.dataset.finalText = txt;
      scrambleDecode(tagEl, txt, { ...fxOpts, duration: 950, delay: 40, mode: 'cipher' });
    }
    if (careerUpdatedMeta) {
      const txt = careerUpdatedMeta.dataset.finalText || careerUpdatedMeta.textContent;
      careerUpdatedMeta.dataset.finalText = txt;
      scrambleDecode(careerUpdatedMeta, txt, { ...fxOpts, duration: 980, delay: 160, mode: 'cipher' });
    }
    if (titleEl) {
      const txt = titleEl.dataset.finalText || titleEl.textContent;
      titleEl.dataset.finalText = txt;
      scrambleDecode(titleEl, txt, { ...fxOpts, duration: 1100, delay: 260, mode: 'cipher' });
    }
    if (subEl) {
      const txt = subEl.dataset.finalText || subEl.textContent;
      subEl.dataset.finalText = txt;
      typewriterStream(subEl, txt, { ...fxOpts, duration: 1550, delay: 560 });
    }
  }

  function openCareerModal() {
    if (!careerModal) return;
    closeCareerDropdowns();
    careerModal.hidden = false;
    if (careerScrollBody) careerScrollBody.scrollTop = 0;
    syncModalState();
    renderCareerModal();
    runCareerModalFX();
    if (careerQueryInput) {
      careerQueryInput.focus();
    } else if (careerModalClose) {
      careerModalClose.focus();
    }
  }

  function closeCareerModal() {
    if (!careerModal || careerModal.hidden) return;
    stopPoolFX(careerFxRafs, careerFxTimers, careerModal);
    closeCareerDropdowns();
    if (careerModalShell) careerModalShell.classList.remove('is-booting', 'is-drawing');
    careerModal.hidden = true;
    syncModalState();
  }

  if (openCareerBtn) openCareerBtn.addEventListener('click', openCareerModal);
  if (careerModal && careerModalClose) {
    careerModalClose.addEventListener('click', closeCareerModal);
    careerModal.addEventListener('click', (e) => {
      if (e.target === careerModal) closeCareerModal();
    });
  }
  if (careerScrollTop && careerScrollBody) {
    careerScrollTop.addEventListener('click', () => {
      careerScrollBody.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (careerSearchForm) {
    const scanBtnEl = careerSearchForm.querySelector('.career-scan-btn');
    if (scanBtnEl) {
      scanBtnEl.addEventListener('mousedown', () => {
        // 드롭다운이 열려 있어도 첫 클릭 한 번에 바로 스캔이 실행되도록 닫기 선처리
        closeCareerDropdowns();
      });
    }
    careerSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeCareerDropdowns();
      if (careerQueryInput && careerQueryInput.value.trim()) {
        saveRecentCareerQuery(careerQueryInput.value.trim());
      }
      renderCareerModal({ scanFx: true });
    });
  }
  if (careerRegionTrigger && careerRegionPanel) {
    careerRegionTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = careerRegionPanel.hidden;
      closeCareerDropdowns();
      careerRegionPanel.hidden = !willOpen;
      careerRegionTrigger.setAttribute('aria-expanded', String(willOpen));
    });
  }
  if (careerExpTrigger && careerExpPanel) {
    careerExpTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = careerExpPanel.hidden;
      closeCareerDropdowns();
      careerExpPanel.hidden = !willOpen;
      careerExpTrigger.setAttribute('aria-expanded', String(willOpen));
    });
  }
  if (careerRegionChecks) careerRegionChecks.addEventListener('change', () => renderCareerModal({ scanFx: false }));
  if (careerExpChecks) careerExpChecks.addEventListener('change', () => renderCareerModal({ scanFx: false }));
  if (careerRegionReset && careerRegionChecks) {
    careerRegionReset.addEventListener('click', () => {
      careerRegionChecks.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.checked = false;
      });
      renderCareerModal({ scanFx: false });
    });
  }
  if (careerExpReset && careerExpChecks) {
    careerExpReset.addEventListener('click', () => {
      careerExpChecks.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.checked = false;
      });
      renderCareerModal({ scanFx: false });
    });
  }
  if (careerRegionDone) {
    careerRegionDone.addEventListener('click', () => {
      closeCareerDropdowns();
      renderCareerModal({ scanFx: true });
    });
  }
  if (careerExpDone) {
    careerExpDone.addEventListener('click', () => {
      closeCareerDropdowns();
      renderCareerModal({ scanFx: true });
    });
  }
  document.addEventListener('click', (e) => {
    if (careerRegionWrap && !careerRegionWrap.contains(e.target) && careerRegionPanel && !careerRegionPanel.hidden) {
      careerRegionPanel.hidden = true;
      if (careerRegionTrigger) careerRegionTrigger.setAttribute('aria-expanded', 'false');
    }
    if (careerExpWrap && !careerExpWrap.contains(e.target) && careerExpPanel && !careerExpPanel.hidden) {
      careerExpPanel.hidden = true;
      if (careerExpTrigger) careerExpTrigger.setAttribute('aria-expanded', 'false');
    }
  });
  if (careerQuickChips) {
    careerQuickChips.querySelectorAll('[data-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.q || '';
        if (careerQueryInput) careerQueryInput.value = q;
        saveRecentCareerQuery(q);
        renderCareerModal({ scanFx: true });
      });
    });
  }
  if (careerTabsEl) {
    careerTabsEl.querySelectorAll('[data-career-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCareerTab = btn.dataset.careerTab || 'jobs';
        activeCareerChannel = 'ALL';
        liveCareerPayload = null;
        careerTabsEl.querySelectorAll('[data-career-tab]').forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-selected', String(isAct));
        });
        if (careerScrollBody) careerScrollBody.scrollTop = 0;
        renderCareerModal({ scanFx: true });
      });
    });
  }

  // 페이지 하단 푸터 은은한 방문자 카운터 (하루 1회 중복 방지 + 자체 Apps Script 연동)
  async function initSubtleVisitorCounter() {
    const statWrap = document.getElementById('footer-visitor-stat');
    const statText = document.getElementById('visitor-count-text');
    const endpoint = String(SUBSCRIBE_CFG.endpoint || '').trim();
    if (!statWrap || !statText || !endpoint) return;
    try {
      const kstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
      const todayKey = kstNow.toISOString().slice(0, 10);
      const storageKey = 'ksis_visited_kst';
      const alreadyToday = window.localStorage && window.localStorage.getItem(storageKey) === todayKey;
      const hitFlag = alreadyToday ? '0' : '1';
      const resp = await fetch(`${endpoint}?visit=1&hit=${hitFlag}&t=${Date.now()}`, { method: 'GET' });
      const data = await resp.json();
      if (data && data.ok && typeof data.today === 'number' && typeof data.total === 'number') {
        if (!alreadyToday && window.localStorage) {
          window.localStorage.setItem(storageKey, todayKey);
        }
        statText.textContent = `T ${data.today.toLocaleString()} · A ${data.total.toLocaleString()}`;
        statWrap.title = `오늘 방문자 ${data.today.toLocaleString()}명 / 누적 방문자 ${data.total.toLocaleString()}명`;
        statWrap.hidden = false;
      }
    } catch {
      // 배포 전이거나 일시 오류 시 조용히 숨김 유지
    }
  }
  initSubtleVisitorCounter();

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
  runHomepageBootFX();
  loadBriefingData();
})();

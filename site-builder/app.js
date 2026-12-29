(function () {
  const STORAGE_DONE = 'laravel_arch_completed_v1';
  const STORAGE_CHECKS = 'laravel_arch_checklist_v1';
  const STORAGE_THEME = 'laravel_arch_theme_v1';
  const STORAGE_LAST = 'laravel_arch_last_lesson_v1';
  const STORAGE_FONT = 'laravel_arch_font_size_v1';
  const STORAGE_FLOW = 'laravel_arch_svg_flow_v1';
  const TOTAL_LESSONS = 8;

  const rootPath = document.body.dataset.root || './';
  const currentLessonId = document.body.dataset.lessonId || '';

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  // 1. Theme toggle (Default: Crisp Gallery Light, toggleable to Deep Ink Dark)
  const savedTheme = localStorage.getItem(STORAGE_THEME) || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  const themeBtn = document.getElementById('themeToggle');
  function syncThemeIcon() {
    if (!themeBtn) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    themeBtn.textContent = isLight ? '🌙' : '☀️';
    themeBtn.title = isLight ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f6f6f3' : '#0c0e12');
  }
  syncThemeIcon();
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(STORAGE_THEME, next);
      syncThemeIcon();
    });
  }

  // 1b. Clean scrolled header separation
  function syncScrolledHeader() {
    document.body.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', syncScrolledHeader, { passive: true });
  syncScrolledHeader();

  // 2. Mobile Off-Canvas Sidebar
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const menuBtn = document.getElementById('menuToggle');
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn && sidebar && backdrop) {
    menuBtn.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('open');
      backdrop.classList.toggle('open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
    backdrop.addEventListener('click', closeSidebar);
  }

  // 3. Reading Progress Bar
  const readBar = document.getElementById('readProgress');
  if (readBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      readBar.style.width = pct.toFixed(1) + '%';
    }, { passive: true });
  }

  // 4. Completed Lessons Tracking
  if (currentLessonId && currentLessonId.startsWith('bai-')) {
    try {
      localStorage.setItem(STORAGE_LAST, currentLessonId);
    } catch {}
  }

  function getCompletedSet() {
    const arr = readJson(STORAGE_DONE, []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function saveCompletedSet(set) {
    writeJson(STORAGE_DONE, Array.from(set));
  }

  function renderCompletionUI() {
    const doneSet = getCompletedSet();
    let count = 0;
    doneSet.forEach((id) => {
      if (id.startsWith('bai-')) count++;
    });
    const pct = Math.round((count / TOTAL_LESSONS) * 100);

    document.querySelectorAll('[data-book-progress-text="laravel"]').forEach((el) => {
      el.textContent = `${count}/${TOTAL_LESSONS} bài (${pct}%)`;
    });
    document.querySelectorAll('[data-book-progress-fill="laravel"]').forEach((el) => {
      el.style.width = pct + '%';
    });

    document.querySelectorAll('[data-progress-text]').forEach((el) => {
      el.textContent = `${count}/${TOTAL_LESSONS} bài (${pct}%)`;
    });
    document.querySelectorAll('[data-progress-pill]').forEach((el) => {
      el.textContent = `${count}/${TOTAL_LESSONS} bài`;
    });
    document.querySelectorAll('[data-progress-fill]').forEach((el) => {
      el.style.width = pct + '%';
    });

    document.querySelectorAll('.sidebar-link[data-lesson-id]').forEach((link) => {
      const id = link.dataset.lessonId;
      const dot = link.querySelector('.lesson-idx');
      if (doneSet.has(id)) {
        link.classList.add('completed');
        if (dot) dot.textContent = '✓';
      } else {
        link.classList.remove('completed');
        if (dot) dot.textContent = link.dataset.lessonNum || '';
      }
    });

    document.querySelectorAll('.lesson-card[data-lesson-id]').forEach((card) => {
      const id = card.dataset.lessonId;
      const pill = card.querySelector('.lesson-status-text');
      if (doneSet.has(id)) {
        card.classList.add('completed');
        if (pill) pill.textContent = '✓ Đã xong';
      } else {
        card.classList.remove('completed');
        if (pill) pill.textContent = 'Chưa học';
      }
    });

    if (currentLessonId) {
      const isDone = doneSet.has(currentLessonId);
      document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
        btn.classList.toggle('is-done', isDone);
        if (btn.classList.contains('msb-done')) {
          btn.textContent = isDone ? '✓ Đã xong' : '○ Hoàn thành';
        } else {
          btn.textContent = isDone ? '✓ Đã hoàn thành bài này' : '○ Đánh dấu hoàn thành bài này';
        }
      });
    }

    const resumeLink = document.getElementById('resumeLessonLink');
    if (resumeLink) {
      let lastId = null;
      try { lastId = localStorage.getItem(STORAGE_LAST); } catch {}
      const hasHistory = !!lastId || count > 0;
      if (hasHistory) {
        let targetCard = lastId ? document.querySelector(`.lesson-card[data-lesson-id="${lastId}"]`) : null;
        if (!targetCard) {
          targetCard = document.querySelector('.lesson-card[data-lesson-id]:not(.completed)') || document.querySelector('.lesson-card[data-lesson-id]');
        }
        if (targetCard) {
          resumeLink.href = targetCard.getAttribute('href');
          const num = targetCard.dataset.lessonNum || '1';
          resumeLink.textContent = `Tiếp tục Bài ${num} →`;
          resumeLink.style.display = 'inline-block';
        }
      } else {
        resumeLink.style.display = 'none';
      }
    }
  }

  document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentLessonId) return;
      const doneSet = getCompletedSet();
      if (doneSet.has(currentLessonId)) {
        doneSet.delete(currentLessonId);
      } else {
        doneSet.add(currentLessonId);
      }
      saveCompletedSet(doneSet);
      renderCompletionUI();
    });
  });

  const resetProgressBtn = document.getElementById('resetProgressBtn');
  if (resetProgressBtn) {
    resetProgressBtn.addEventListener('click', () => {
      if (!confirm('Đặt lại toàn bộ tiến độ bài học và checklist về 0%?')) return;
      saveCompletedSet(new Set());
      writeJson(STORAGE_CHECKS, {});
      try { localStorage.removeItem(STORAGE_LAST); } catch {}
      document.querySelectorAll('.task-item input[type="checkbox"]').forEach((cb) => {
        cb.checked = false;
        cb.closest('.task-item').classList.remove('checked');
      });
      renderCompletionUI();
      showToast('↺ Đã đặt lại tiến độ học tập về 0%.', 3000);
    });
  }

  renderCompletionUI();

  // Auto-collapse mobile TOC after click
  document.querySelectorAll('.mobile-toc a').forEach((a) => {
    a.addEventListener('click', () => {
      const det = a.closest('details.mobile-toc');
      if (det) det.open = false;
    });
  });

  // 5. Interactive Checklists
  const checkState = readJson(STORAGE_CHECKS, {});
  document.querySelectorAll('.task-item input[type="checkbox"]').forEach((cb) => {
    const id = cb.id;
    if (id in checkState) {
      cb.checked = !!checkState[id];
    }
    cb.closest('.task-item').classList.toggle('checked', cb.checked);
    cb.addEventListener('change', () => {
      checkState[id] = cb.checked;
      writeJson(STORAGE_CHECKS, checkState);
      cb.closest('.task-item').classList.toggle('checked', cb.checked);
    });
  });

  // 6. Code Block Copy Buttons
  document.querySelectorAll('.copy-code-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const wrap = btn.closest('.code-block-wrap');
      const code = wrap ? wrap.querySelector('pre code') : null;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        btn.textContent = '✓ Đã chép';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Sao chép';
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        // Fallback for non-HTTPS file:// contexts
        const ta = document.createElement('textarea');
        ta.value = code.textContent;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          btn.textContent = '✓ Đã chép';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = 'Sao chép';
            btn.classList.remove('copied');
          }, 1800);
        } catch {
          btn.textContent = 'Lỗi copy';
        }
        document.body.removeChild(ta);
      }
    });
  });

  // 7. Expand / Collapse All Answers
  const expandAllBtn = document.getElementById('expandAllDetails');
  const collapseAllBtn = document.getElementById('collapseAllDetails');
  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', () => {
      document.querySelectorAll('.article-body details').forEach((d) => (d.open = true));
    });
  }
  if (collapseAllBtn) {
    collapseAllBtn.addEventListener('click', () => {
      document.querySelectorAll('.article-body details').forEach((d) => (d.open = false));
    });
  }

  // 8. SVG Lightbox Modal
  const lightbox = document.getElementById('lightboxOverlay');
  const lightboxBody = lightbox ? lightbox.querySelector('.lightbox-body') : null;
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lbZoomResetBtn = document.getElementById('lbZoomReset');
  let zoomScale = 1;

  function applyZoom() {
    if (!lightboxImg) return;
    if (zoomScale <= 1) {
      lightboxImg.style.width = '';
      if (lightboxBody) lightboxBody.classList.remove('is-zoomed');
    } else {
      const baseW = Math.min(window.innerWidth * 0.94, 1320);
      lightboxImg.style.width = Math.round(baseW * zoomScale) + 'px';
      if (lightboxBody) lightboxBody.classList.add('is-zoomed');
    }
    if (lbZoomResetBtn) lbZoomResetBtn.textContent = Math.round(zoomScale * 100) + '%';
  }

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    if (lightboxTitle) lightboxTitle.textContent = title || 'Sơ đồ Kiến trúc SVG';
    zoomScale = 1;
    applyZoom();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.diagram-figure').forEach((fig) => {
    const img = fig.querySelector('.diagram-stage img');
    const stage = fig.querySelector('.diagram-stage');
    const btn = fig.querySelector('.diagram-zoom-btn');
    const caption = fig.querySelector('.diagram-caption');
    const open = () => img && openLightbox(img.src, caption ? caption.textContent : img.alt);
    if (stage) stage.addEventListener('click', open);
    if (btn) btn.addEventListener('click', open);
  });

  const lbZoomIn = document.getElementById('lbZoomIn');
  const lbZoomOut = document.getElementById('lbZoomOut');
  const lbZoomReset = document.getElementById('lbZoomReset');
  const lbClose = document.getElementById('lbClose');
  if (lbZoomIn) lbZoomIn.addEventListener('click', () => { zoomScale = Math.min(2.6, zoomScale + 0.25); applyZoom(); });
  if (lbZoomOut) lbZoomOut.addEventListener('click', () => { zoomScale = Math.max(0.6, zoomScale - 0.25); applyZoom(); });
  if (lbZoomReset) lbZoomReset.addEventListener('click', () => { zoomScale = 1; applyZoom(); });
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-body')) closeLightbox();
    });
  }

  // 9. Right-side TOC ScrollSpy
  const tocLinks = Array.from(document.querySelectorAll('.toc-item a'));
  if (tocLinks.length > 0) {
    const headings = tocLinks
      .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
      .filter(Boolean);

    function updateActiveToc() {
      let currentId = headings[0] ? headings[0].id : '';
      const scrollPos = window.scrollY + 110;
      for (const h of headings) {
        if (h.offsetTop <= scrollPos) currentId = h.id;
      }
      tocLinks.forEach((a) => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
      });
    }
    window.addEventListener('scroll', updateActiveToc, { passive: true });
    updateActiveToc();
  }

  // 10. Glossary Live Table Filter (hides empty category sections cleanly)
  const glossaryInput = document.getElementById('glossaryFilterInput');
  const glossaryCount = document.getElementById('glossaryFilterCount');
  if (glossaryInput) {
    const tables = Array.from(document.querySelectorAll('.article-body .table-wrap'));
    const rows = Array.from(document.querySelectorAll('.article-body tbody tr'));
    const total = rows.length;
    if (glossaryCount) glossaryCount.textContent = `${total} mục`;
    glossaryInput.addEventListener('input', () => {
      const q = glossaryInput.value.trim().toLowerCase();
      let shown = 0;
      tables.forEach((wrap) => {
        const tRows = Array.from(wrap.querySelectorAll('tbody tr'));
        let tableShown = 0;
        tRows.forEach((tr) => {
          const match = !q || tr.textContent.toLowerCase().includes(q);
          tr.style.display = match ? '' : 'none';
          if (match) {
            shown++;
            tableShown++;
          }
        });
        const isEmpty = tableShown === 0;
        wrap.style.display = isEmpty ? 'none' : '';
        const prev = wrap.previousElementSibling;
        if (prev && prev.tagName === 'H2') {
          prev.style.display = isEmpty ? 'none' : '';
          const prevHr = prev.previousElementSibling;
          if (prevHr && prevHr.tagName === 'HR') {
            prevHr.style.display = isEmpty ? 'none' : '';
          }
        }
      });
      if (glossaryCount) glossaryCount.textContent = `${shown}/${total} mục`;
    });
  }

  // 11. Global Search Modal (Ctrl + K)
  const searchModal = document.getElementById('searchModal');
  const searchInput = document.getElementById('globalSearchInput');
  const searchResults = document.getElementById('globalSearchResults');
  const searchBtn = document.getElementById('searchTrigger');
  let searchIndex = null;

  async function loadSearchIndex() {
    if (searchIndex) return searchIndex;
    if (Array.isArray(window.LARAVEL_ACADEMY_SEARCH_INDEX) && window.LARAVEL_ACADEMY_SEARCH_INDEX.length > 0) {
      searchIndex = window.LARAVEL_ACADEMY_SEARCH_INDEX;
      return searchIndex;
    }
    try {
      const res = await fetch(rootPath + 'search-index.json');
      searchIndex = await res.json();
    } catch {
      searchIndex = [];
    }
    return searchIndex;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async function runSearch(query) {
    const data = await loadSearchIndex();
    const q = query.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML = `<div class="search-empty">Gõ từ khóa Laravel &amp; N-Layer (vd: <code>Lifecycle</code>, <code>FormRequest</code>, <code>N+1</code>, <code>Policy</code>, <code>Service</code>, <code>Queue</code>, <code>AGENTS.md</code>)...</div>`;
      return;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const item of data) {
      const titleLow = item.title.toLowerCase();
      const textLow = item.text.toLowerCase();
      let score = 0;
      let matchedAll = true;
      for (const t of tokens) {
        const inTitle = titleLow.includes(t);
        const inText = textLow.includes(t);
        if (!inTitle && !inText) {
          matchedAll = false;
          break;
        }
        if (inTitle) score += 10;
        if (inText) score += 2;
      }
      if (matchedAll) scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 18);
    if (!top.length) {
      searchResults.innerHTML = `<div class="search-empty">Không tìm thấy kết quả cho "<strong>${escapeHtml(query)}</strong>".</div>`;
      return;
    }
    searchResults.innerHTML = top
      .map(({ item }) => {
        const idx = item.text.toLowerCase().indexOf(tokens[0]);
        const start = Math.max(0, idx - 55);
        const rawSnippet = item.text.slice(start, start + 165).trim();
        const snippet = (start > 0 ? '…' : '') + escapeHtml(rawSnippet) + (start + 165 < item.text.length ? '…' : '');
        return `
          <a class="search-result-item" href="${rootPath}${item.url}">
            <div class="search-result-meta">${escapeHtml(item.category)}</div>
            <div class="search-result-title">${escapeHtml(item.title)}</div>
            <div class="search-result-snippet">${snippet}</div>
          </a>`;
      })
      .join('');
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add('open');
    loadSearchIndex();
    if (searchInput) {
      searchInput.focus();
      runSearch(searchInput.value);
    }
  }

  function closeSearch() {
    if (searchModal) searchModal.classList.remove('open');
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }

  let selectedSearchIdx = -1;
  function updateSearchHighlight() {
    const items = Array.from(searchResults.querySelectorAll('.search-result-item'));
    items.forEach((el, idx) => el.classList.toggle('is-selected', idx === selectedSearchIdx));
    if (selectedSearchIdx >= 0 && items[selectedSearchIdx]) {
      items[selectedSearchIdx].scrollIntoView({ block: 'nearest' });
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      selectedSearchIdx = -1;
      runSearch(searchInput.value);
    });
    searchInput.addEventListener('keydown', (e) => {
      const items = Array.from(searchResults.querySelectorAll('.search-result-item'));
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedSearchIdx = (selectedSearchIdx + 1) % items.length;
        updateSearchHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedSearchIdx = (selectedSearchIdx - 1 + items.length) % items.length;
        updateSearchHighlight();
      } else if (e.key === 'Enter' && selectedSearchIdx >= 0 && items[selectedSearchIdx]) {
        e.preventDefault();
        window.location.href = items[selectedSearchIdx].getAttribute('href');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchModal && searchModal.classList.contains('open')) closeSearch();
      else openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
      closeLightbox();
      closeSidebar();
      closePwaGuide();
    }
  });

  // 12. Toast helper & Offline ZIP feedback
  const toastEl = document.getElementById('toastBanner');
  let toastTimer = null;
  function showToast(htmlMsg, duration = 6000) {
    if (!toastEl) return;
    toastEl.innerHTML = htmlMsg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  document.querySelectorAll('[data-offline-download]').forEach((el) => {
    el.addEventListener('click', () => {
      showToast(
        '<strong>⬇ Đang tải Tech-Dev-Academy-Offline.zip</strong><br/>Giải nén xong mở thẳng file <code>index.html</code> là vào Tech Dev học ngay không cần mạng (đủ 8 bài Laravel, 8 sơ đồ SVG, 8 Flow Labs &amp; <code>Ctrl+K</code>)!'
      );
    });
  });

  // 13. Desktop & Mobile PWA Install App + Guided OS Sheet + Service Worker
  let deferredInstallPrompt = null;
  const installBtns = document.querySelectorAll('[data-pwa-install]');
  const pwaModal = document.getElementById('pwaInstallModal');
  const pwaModalBody = document.getElementById('pwaModalBody');
  const pwaCloseBtn = document.getElementById('pwaCloseBtn');

  const isStandalone =
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isInAppBrowser = /FBAN|FBAV|Zalo|Instagram|Line\/|MicroMessenger/i.test(ua);
  const isHttp = /^https?:$/.test(location.protocol);

  // Show Install App button on desktop & mobile whenever not already running as installed standalone app
  if (!isStandalone) {
    installBtns.forEach((btn) => {
      btn.style.display = 'inline-flex';
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (!isStandalone) {
      installBtns.forEach((btn) => {
        btn.style.display = 'inline-flex';
        btn.textContent = btn.dataset.pwaInstall === 'topbar' ? 'Cài App' : 'Cài Tech Dev thành App';
      });
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installBtns.forEach((btn) => {
      btn.style.display = 'none';
    });
    showToast('<strong>✅ Đã cài biểu tượng Tech Dev ra màn hình chính!</strong><br/>Từ giờ bấm thẳng icon App để mở học toàn màn hình (kể cả khi mất mạng).');
  });

  function openPwaGuide() {
    if (!pwaModal || !pwaModalBody) return;
    let warnHtml = '';
    if (!isHttp) {
      warnHtml = `<div class="pwa-inapp-warn">💡 Bạn đang mở trực tiếp từ file cục bộ (<code>file://</code>). Để kéo icon ra màn hình như App PWA chuẩn, hãy truy cập qua đường dẫn <strong>HTTPS (GitHub Pages)</strong> hoặc <code>http://localhost</code> — còn trên máy tính bạn có thể kéo thẳng tab <code>index.html</code> lên thanh Bookmark để mở 1 chạm!</div>`;
    } else if (isInAppBrowser) {
      warnHtml = `<div class="pwa-inapp-warn">⚠️ Bạn đang mở link bên trong Zalo / Facebook / Messenger nên trình duyệt ẩn nút cài App. Hãy bấm nút <strong>⋯</strong> góc phải chọn <strong>"Mở bằng ${isIOS ? 'Safari' : 'Chrome'}"</strong> trước nhé!</div>`;
    }

    let stepsHtml = '';
    if (isIOS) {
      stepsHtml = `
        <p style="margin:0 0 12px;color:var(--text-muted);">Trên <strong>iPhone / iPad (Safari)</strong>, làm đúng 3 chạm để kéo icon App ra màn hình chính:</p>
        <ol class="pwa-steps">
          <li><span class="pwa-step-num">1</span><span>Mở trang này bằng <strong>Safari</strong>, bấm nút <strong>Chia sẻ (ô vuông mũi tên lên ⬆️)</strong> ở thanh dưới cùng.</span></li>
          <li><span class="pwa-step-num">2</span><span>Cuộn xuống chọn <strong>"Thêm vào MH chính"</strong> <em>(Add to Home Screen)</em>.</span></li>
          <li><span class="pwa-step-num">3</span><span>Bấm <strong>"Thêm" (Add)</strong> góc trên phải → Icon <strong>Tech Dev</strong> xuất hiện ngay ngoài màn hình chính!</span></li>
        </ol>`;
    } else if (isAndroid) {
      stepsHtml = `
        <p style="margin:0 0 12px;color:var(--text-muted);">Trên <strong>Android (Chrome / Edge / Samsung Internet)</strong>, làm 3 bước nhanh:</p>
        <ol class="pwa-steps">
          <li><span class="pwa-step-num">1</span><span>Mở trang này bằng <strong>Google Chrome</strong>.</span></li>
          <li><span class="pwa-step-num">2</span><span>Bấm nút menu <strong>⋮ (3 chấm dọc)</strong> góc trên bên phải.</span></li>
          <li><span class="pwa-step-num">3</span><span>Chọn <strong>"Cài đặt ứng dụng"</strong> <em>(Install app)</em> → Icon <strong>Tech Dev</strong> sẽ nằm ngay ngoài màn hình và chạy toàn màn hình!</span></li>
        </ol>`;
    } else {
      stepsHtml = `
        <p style="margin:0 0 12px;color:var(--text-muted);">Trên <strong>Máy tính (Chrome / Microsoft Edge / Brave)</strong>, kéo icon ra Desktop / Taskbar cực dễ:</p>
        <ol class="pwa-steps">
          <li><span class="pwa-step-num">1</span><span>Bấm vào biểu tượng <strong>Cài đặt App (🖥️↓)</strong> ở góc phải thanh địa chỉ URL (hoặc Menu <code>⋮ → Lưu và chia sẻ → Cài đặt trang dưới dạng ứng dụng</code>).</span></li>
          <li><span class="pwa-step-num">2</span><span>Bấm <strong>Cài đặt (Install)</strong> → Hệ thống tự tạo icon trên Desktop &amp; Start Menu, mở cửa sổ học riêng không vướng tab trình duyệt.</span></li>
          <li><span class="pwa-step-num">3</span><span>Trên điện thoại, mở cùng URL bằng <strong>Safari (iOS)</strong> hoặc <strong>Chrome (Android)</strong> để thêm ra màn hình chính!</span></li>
        </ol>`;
    }

    pwaModalBody.innerHTML = warnHtml + stepsHtml;
    pwaModal.classList.add('open');
  }

  function closePwaGuide() {
    if (pwaModal) pwaModal.classList.remove('open');
  }

  if (pwaCloseBtn) pwaCloseBtn.addEventListener('click', closePwaGuide);
  if (pwaModal) {
    pwaModal.addEventListener('click', (e) => {
      if (e.target === pwaModal) closePwaGuide();
    });
  }

  installBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const { outcome } = await deferredInstallPrompt.userChoice;
        if (outcome === 'accepted') {
          showToast('<strong>✅ Đang cài App Tech Dev ra màn hình chính!</strong>');
        }
        deferredInstallPrompt = null;
        return;
      }
      openPwaGuide();
    });
  });

  if ('serviceWorker' in navigator && isHttp) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(rootPath + 'sw.js', { scope: rootPath }).catch(() => {});
    });
  }

  // 14. Global SVG Flow Animation Toggle
  const flowToggleBtn = document.getElementById('flowToggleBtn');
  let flowEnabled = localStorage.getItem(STORAGE_FLOW) !== 'off';
  function applySvgFlowMode() {
    document.querySelectorAll('.diagram-stage img[data-anim-src]').forEach((img) => {
      const target = flowEnabled ? img.dataset.animSrc : img.dataset.staticSrc;
      if (target && img.getAttribute('src') !== target) {
        img.setAttribute('src', target);
      }
    });
    if (flowToggleBtn) {
      flowToggleBtn.setAttribute('aria-pressed', String(flowEnabled));
      flowToggleBtn.textContent = flowEnabled ? '✨' : '⏸';
      flowToggleBtn.title = flowEnabled ? 'Hiệu ứng Flow SVG: Đang BẬT (bấm để tắt)' : 'Hiệu ứng Flow SVG: Đang TẮT (bấm để bật)';
    }
  }
  applySvgFlowMode();
  if (flowToggleBtn) {
    flowToggleBtn.addEventListener('click', () => {
      flowEnabled = !flowEnabled;
      localStorage.setItem(STORAGE_FLOW, flowEnabled ? 'on' : 'off');
      applySvgFlowMode();
      showToast(flowEnabled ? '✨ Đã <strong>BẬT</strong> hiệu ứng dòng chảy request trên toàn bộ sơ đồ SVG.' : '⏸ Đã <strong>TẠM DỪNG</strong> hiệu ứng động trên sơ đồ SVG.', 3000);
    });
  }

  // 15. Reader Font Size Comfort Controls (A− / A+)
  const savedFont = Number(localStorage.getItem(STORAGE_FONT) || 15);
  let currentFont = Number.isFinite(savedFont) ? Math.min(19, Math.max(13, savedFont)) : 15;
  function applyFontSize() {
    document.documentElement.style.setProperty('--text-body', (currentFont / 16) + 'rem');
  }
  if (localStorage.getItem(STORAGE_FONT)) applyFontSize();
  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');
  if (fontDecBtn) {
    fontDecBtn.addEventListener('click', () => {
      currentFont = Math.max(13, currentFont - 1);
      localStorage.setItem(STORAGE_FONT, String(currentFont));
      applyFontSize();
    });
  }
  if (fontIncBtn) {
    fontIncBtn.addEventListener('click', () => {
      currentFont = Math.min(19, currentFont + 1);
      localStorage.setItem(STORAGE_FONT, String(currentFont));
      applyFontSize();
    });
  }

  // 16. Back-to-top button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      backToTopBtn.classList.toggle('visible', window.scrollY > 420);
    }, { passive: true });
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();

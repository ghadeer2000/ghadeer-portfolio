/* ==========================================================================
   GHADEER NEDAL — PORTFOLIO SYNC, ANALYTICS TRACKER & CTRL+G LIVE EDITOR
   1. Applies saved edits, deletions, hidden sections, and custom items.
   2. Tracks visits, unique visitors, device/browser/timezone, duration,
      contact clicks, and every opened post/board/print/reel/story/project.
   3. Secret Ctrl + G shortcut (password protected) enables Live In-Page
      Editing of any text, image, or card directly inside index.html.
   ========================================================================== */
(function () {
  'use strict';

  const STUDIO_KEY = 'gn_portfolio_studio_v1';
  const ANALYTICS_KEY = 'gn_portfolio_analytics_v1';
  const VISITOR_ID_KEY = 'gn_visitor_uid';
  const PIN_STORAGE_KEY = 'gn_portfolio_studio_pin';
  const DEFAULT_PIN = 'Gh0598559892';

  function getSavedPin() {
    return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN;
  }

  function loadStudioState() {
    try {
      const raw = localStorage.getItem(STUDIO_KEY);
      if (!raw) {
        return { items: [], texts: {}, deletedIds: [], hiddenSections: [], editedBuiltins: {}, editedImages: {}, cloudUrl: '' };
      }
      const p = JSON.parse(raw);
      return {
        items: Array.isArray(p.items) ? p.items : [],
        texts: p.texts && typeof p.texts === 'object' ? p.texts : {},
        deletedIds: Array.isArray(p.deletedIds) ? p.deletedIds : [],
        hiddenSections: Array.isArray(p.hiddenSections) ? p.hiddenSections : [],
        editedBuiltins: p.editedBuiltins && typeof p.editedBuiltins === 'object' ? p.editedBuiltins : {},
        editedImages: p.editedImages && typeof p.editedImages === 'object' ? p.editedImages : {},
        cloudUrl: p.cloudUrl || ''
      };
    } catch (e) {
      return { items: [], texts: {}, deletedIds: [], hiddenSections: [], editedBuiltins: {}, editedImages: {}, cloudUrl: '' };
    }
  }

  function saveStudioState(state) {
    try {
      localStorage.setItem(STUDIO_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      alert('مساحة التخزين ممتلئة. يُفضل استخدام روابط الصور أو تقليل حجم الصورة.');
      return false;
    }
  }

  function extractYouTubeId(url) {
    if (!url) return '';
    const trimmed = url.trim();
    const patterns = [
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
      /youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/
    ];
    for (const p of patterns) {
      const m = trimmed.match(p);
      if (m && m[1]) return m[1];
    }
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    return '';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function compressImageFile(file, maxWidth) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let w = img.width;
          let h = img.height;
          const limit = maxWidth || 1200;
          if (w > limit) {
            h = Math.round((h * limit) / w);
            w = limit;
          }
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // =========================================================================
  // 1. BUILT-IN CATALOG TAGGING & SYNC
  // =========================================================================
  const EDITABLE_SELECTOR = [
    '.hero-title',
    '.hero-availability-pill span:last-child',
    '.section-tag',
    '.section-title',
    '.section-subtitle',
    '.about-name',
    '.about-bio-text p',
    '.about-chip',
    '.timeline-role',
    '.timeline-company',
    '.timeline-badge',
    '.timeline-card > p',
    '.timeline-duties li',
    '.client-brand-emblem',
    '.client-brand-sub',
    '.contact-lead-centered',
    '.footer-copyright',
    '.board-title',
    '.board-brand-tag',
    '.project-title',
    '.project-desc',
    '.print-spec-name',
    '.print-spec-badge'
  ].join(', ');

  function assignKeys() {
    document.querySelectorAll(EDITABLE_SELECTOR).forEach((el, idx) => {
      if (!el.getAttribute('data-studio-editable')) {
        el.setAttribute('data-studio-editable', `txt_${idx}`);
      }
    });
    document.querySelectorAll('img').forEach((img, idx) => {
      if (!img.getAttribute('data-studio-img')) {
        img.setAttribute('data-studio-img', `img_${idx}`);
      }
    });
  }

  function getTargetContainer(section) {
    switch (section) {
      case 'social': return document.getElementById('socialCardsTrack');
      case 'boards': return document.querySelector('.social-boards-grid');
      case 'print': return document.getElementById('printCardsTrack');
      case 'reels': return document.getElementById('videoReelsTrack');
      case 'stories': return document.getElementById('reelsTrack');
      case 'projects': return document.querySelector('.projects-grid');
      default: return null;
    }
  }

  function tagBuiltins() {
    const map = [
      { section: 'social', container: '#socialCardsTrack', selector: '.social-square-card:not(.studio-custom-item)' },
      { section: 'boards', container: '.social-boards-grid', selector: '.social-board-card:not(.studio-custom-item)' },
      { section: 'print', container: '#printCardsTrack', selector: '.print-square-card:not(.studio-custom-item)' },
      { section: 'reels', container: '#videoReelsTrack', selector: '.video-reel-card:not(.studio-custom-item)' },
      { section: 'stories', container: '#reelsTrack', selector: '.reel-card:not(.studio-custom-item)' },
      { section: 'projects', container: '.projects-grid', selector: '.project-card:not(.studio-custom-item)' }
    ];

    map.forEach((group) => {
      const parent = document.querySelector(group.container);
      if (!parent) return;
      parent.querySelectorAll(group.selector).forEach((el, idx) => {
        if (!el.getAttribute('data-builtin-id')) {
          el.setAttribute('data-builtin-id', `builtin_${group.section}_${idx}`);
        }
      });
    });
  }

  function createCustomCardElement(item) {
    const title = escapeHtml(item.title || 'New Design');
    const brand = escapeHtml(item.brand || 'Creative Work');

    if (item.section === 'social') {
      const div = document.createElement('div');
      div.className = 'social-square-card studio-custom-item';
      div.setAttribute('data-studio-id', item.id);
      div.setAttribute('data-full-img', item.media);
      div.setAttribute('data-caption', `${title}${item.brand ? ' &bull; ' + brand : ''}`);
      div.title = 'Click to view full design';
      div.innerHTML = `
        <div class="square-card-inner"><img src="${escapeHtml(item.media)}" alt="${title}" loading="lazy"></div>
        <div class="square-card-glow-line"></div>
      `;
      return div;
    }

    if (item.section === 'boards') {
      const div = document.createElement('div');
      div.className = 'social-board-card studio-custom-item';
      div.setAttribute('data-studio-id', item.id);
      div.setAttribute('data-full-img', item.media);
      div.setAttribute('data-caption', `${title}${item.brand ? ' &bull; ' + brand : ''}`);
      div.title = 'Click to view full board';
      div.innerHTML = `
        <div class="social-board-media">
          <img src="${escapeHtml(item.media)}" alt="${title}" loading="lazy">
          <div class="social-board-overlay">
            <span class="board-view-btn"><span>View Full Campaign Visual</span></span>
          </div>
        </div>
        <div class="social-board-info">
          <span class="board-brand-tag">&#10022; ${brand}</span>
          <h4 class="board-title">${title}</h4>
        </div>
        <div class="square-card-glow-line"></div>
      `;
      return div;
    }

    if (item.section === 'print') {
      const div = document.createElement('div');
      div.className = 'social-square-card print-square-card studio-custom-item';
      div.setAttribute('data-studio-id', item.id);
      div.setAttribute('data-full-img', item.media);
      div.setAttribute('data-caption', `${title}${item.brand ? ' &bull; ' + brand : ''}`);
      div.title = 'Click to view full design';
      div.innerHTML = `
        <div class="print-card-chip"><span>${brand}</span></div>
        <div class="square-card-inner print-card-inner">
          <div class="print-ambient-stage-glow"></div>
          <img src="${escapeHtml(item.media)}" alt="${title}" loading="lazy" class="print-cutout-img">
        </div>
        <div class="print-card-footer-spec">
          <span class="print-spec-badge">&#10022; ${brand}</span>
          <span class="print-spec-name">${title}</span>
        </div>
        <div class="square-card-glow-line"></div>
      `;
      return div;
    }

    if (item.section === 'reels') {
      const div = document.createElement('div');
      div.className = 'video-reel-card studio-custom-item';
      div.setAttribute('data-studio-id', item.id);
      const ytId = item.ytId || extractYouTubeId(item.media);
      if (ytId) div.setAttribute('data-yt-id', ytId);
      else div.setAttribute('data-video-src', item.media);
      div.setAttribute('data-caption', `${title}${item.brand ? ' &bull; ' + brand : ''}`);
      div.title = 'Click to play Reel';
      const thumb = item.thumb || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '');
      const mediaHtml = thumb
        ? `<img src="${escapeHtml(thumb)}" alt="${title}" class="reel-poster-img" loading="lazy">`
        : `<video src="${escapeHtml(item.media)}" class="reel-poster-img" muted playsinline preload="metadata"></video>`;
      div.innerHTML = `
        <div class="reel-phone-mockup">
          <div class="reel-island-bar"></div>
          <div class="reel-media-wrapper">
            ${mediaHtml}
            <div class="video-reel-overlay">
              <span class="video-play-circle" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </span>
              <span class="video-reel-badge">${brand || 'REEL'}</span>
            </div>
          </div>
        </div>
      `;
      return div;
    }

    if (item.section === 'stories') {
      const div = document.createElement('div');
      div.className = 'reel-card reel-active-center studio-custom-item';
      div.setAttribute('data-studio-id', item.id);
      div.setAttribute('data-full-img', item.media);
      div.setAttribute('data-caption', `${title}${item.brand ? ' &bull; ' + brand : ''}`);
      div.title = 'Click to view full story';
      div.innerHTML = `
        <div class="reel-phone-mockup">
          <div class="reel-island-bar"></div>
          <div class="reel-media-wrapper">
            <img src="${escapeHtml(item.media)}" alt="${title}" class="reel-poster-img" loading="lazy">
          </div>
        </div>
      `;
      return div;
    }

    if (item.section === 'projects') {
      const article = document.createElement('article');
      article.className = 'project-card studio-custom-item';
      article.setAttribute('data-studio-id', item.id);
      article.setAttribute('data-category', 'branding');
      article.innerHTML = `
        <div class="project-media" style="cursor:pointer;">
          <span class="project-media-badge">&#9733; ${brand}</span>
          <img src="${escapeHtml(item.media)}" alt="${title}" class="project-main-img" loading="lazy">
        </div>
        <div class="project-content">
          <div class="project-meta-row">
            <span class="project-category">${brand}</span>
            <span class="project-year">Featured</span>
          </div>
          <h3 class="project-title">${title}</h3>
          <p class="project-desc">${escapeHtml(item.desc || 'Creative visual design & brand execution.')}</p>
        </div>
      `;
      return article;
    }

    return null;
  }

  function applyStudioChanges() {
    const state = loadStudioState();
    tagBuiltins();
    assignKeys();

    // Hidden sections
    state.hiddenSections.forEach((secId) => {
      const sec = document.getElementById(secId);
      if (sec) sec.style.display = 'none';
    });

    // Deleted built-in items
    state.deletedIds.forEach((id) => {
      const el = document.querySelector(`[data-builtin-id="${id}"]`);
      if (el) el.remove();
    });

    // Edited built-in items
    Object.keys(state.editedBuiltins).forEach((id) => {
      const el = document.querySelector(`[data-builtin-id="${id}"]`);
      const patch = state.editedBuiltins[id];
      if (!el || !patch) return;
      if (patch.caption) el.setAttribute('data-caption', patch.caption);
      if (patch.title) {
        const h4 = el.querySelector('.board-title, .project-title, .print-spec-name');
        if (h4) h4.textContent = patch.title;
        if (!patch.caption) el.setAttribute('data-caption', patch.title);
      }
      if (patch.desc) {
        const descEl = el.querySelector('.project-desc');
        if (descEl) descEl.textContent = patch.desc;
      }
      if (patch.brand) {
        const brandEl = el.querySelector('.board-brand-tag, .project-category, .print-spec-badge');
        if (brandEl) brandEl.textContent = patch.brand;
      }
      if (patch.media) {
        const ytId = extractYouTubeId(patch.media);
        if (ytId && el.classList.contains('video-reel-card')) {
          el.setAttribute('data-yt-id', ytId);
          const img = el.querySelector('img');
          if (img) img.src = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
        } else {
          el.setAttribute('data-full-img', patch.media);
          const img = el.querySelector('.project-real-img') || el.querySelector('img');
          if (img) img.src = patch.media;
        }
      }
    });

    // Custom items
    state.items.forEach((item) => {
      const container = getTargetContainer(item.section);
      if (!container) return;
      const el = createCustomCardElement(item);
      if (el) {
        if (item.position === 'end') container.appendChild(el);
        else container.prepend(el);
      }
    });

    // Edited standalone images
    assignKeys();
    Object.keys(state.editedImages).forEach((imgKey) => {
      const img = document.querySelector(`[data-studio-img="${imgKey}"]`);
      if (img) {
        img.src = state.editedImages[imgKey];
        const card = img.closest('[data-full-img]');
        if (card) card.setAttribute('data-full-img', state.editedImages[imgKey]);
      }
    });

    // Saved texts
    Object.keys(state.texts).forEach((key) => {
      const el = document.querySelector(`[data-studio-editable="${key}"]`);
      if (el && typeof state.texts[key] === 'string') {
        el.innerHTML = state.texts[key];
      }
    });

    return state;
  }

  // =========================================================================
  // 2. CTRL + G LIVE VISUAL EDITOR INSIDE INDEX.HTML
  // =========================================================================
  let liveEditActive = false;
  let studioUnlocked = false;
  let hiddenFileInput = null;
  let pendingImageTarget = null;

  function ensureLiveEditTools() {
    if (!document.getElementById('liveEditToolbar')) {
      const bar = document.createElement('div');
      bar.className = 'studio-edit-banner';
      bar.id = 'liveEditToolbar';
      bar.innerHTML = `
        <span>وضع التعديل المباشر مفعّل (Ctrl+G) — اضغطي على أي نص أو صورة للتعديل أو الحذف</span>
        <a href="admin.html" class="studio-btn-secondary" style="width:auto;padding:6px 12px;text-decoration:none;">لوحة التحكم والإحصائيات</a>
        <button type="button" class="studio-btn-danger" id="exitLiveEditBtn">إنهاء وحفظ</button>
      `;
      document.body.appendChild(bar);
      document.getElementById('exitLiveEditBtn').addEventListener('click', () => toggleLiveEdit(false));
    }

    if (!hiddenFileInput) {
      hiddenFileInput = document.createElement('input');
      hiddenFileInput.type = 'file';
      hiddenFileInput.accept = 'image/*';
      hiddenFileInput.style.display = 'none';
      document.body.appendChild(hiddenFileInput);

      hiddenFileInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file || !pendingImageTarget) return;
        const dataUrl = await compressImageFile(file, 1200);
        const state = loadStudioState();
        const imgKey = pendingImageTarget.getAttribute('data-studio-img');
        if (imgKey) {
          state.editedImages[imgKey] = dataUrl;
          saveStudioState(state);
          pendingImageTarget.src = dataUrl;
          const parentCard = pendingImageTarget.closest('[data-full-img]');
          if (parentCard) parentCard.setAttribute('data-full-img', dataUrl);
        }
        pendingImageTarget = null;
        hiddenFileInput.value = '';
      });
    }
  }

  function attachCardControls() {
    document.querySelectorAll('.studio-card-action-bar').forEach((el) => el.remove());
    if (!liveEditActive) return;

    const cards = document.querySelectorAll(
      '.social-square-card, .social-board-card, .print-square-card, .video-reel-card, .reel-card, .project-card'
    );
    cards.forEach((card) => {
      const bar = document.createElement('div');
      bar.className = 'studio-card-action-bar';
      bar.style.cssText = 'position:absolute;top:10px;left:10px;z-index:25;display:flex;gap:6px;direction:rtl;';
      bar.innerHTML = `
        <button type="button" class="studio-btn-secondary" data-action="replace" style="width:auto;padding:5px 9px;font-size:0.72rem;background:rgba(15,6,30,0.92);">تعديل</button>
        <button type="button" class="studio-btn-danger" data-action="delete" style="padding:5px 9px;font-size:0.72rem;">حذف</button>
      `;

      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const action = e.target.getAttribute('data-action');
        const state = loadStudioState();

        if (action === 'delete') {
          if (!confirm('حذف هذا العنصر من الصفحة؟')) return;
          const customId = card.getAttribute('data-studio-id');
          const builtinId = card.getAttribute('data-builtin-id');
          if (customId) {
            state.items = state.items.filter((i) => i.id !== customId);
          } else if (builtinId && !state.deletedIds.includes(builtinId)) {
            state.deletedIds.push(builtinId);
          }
          saveStudioState(state);
          card.remove();
        } else if (action === 'replace') {
          if (card.classList.contains('video-reel-card')) {
            const newUrl = prompt('أدخلي رابط YouTube Shorts الجديد:', card.getAttribute('data-yt-id') || '');
            if (!newUrl) return;
            const ytId = extractYouTubeId(newUrl);
            if (!ytId) {
              alert('الرابط غير صالح.');
              return;
            }
            const builtinId = card.getAttribute('data-builtin-id');
            const customId = card.getAttribute('data-studio-id');
            if (builtinId) {
              state.editedBuiltins[builtinId] = Object.assign(state.editedBuiltins[builtinId] || {}, { media: newUrl });
            } else if (customId) {
              const item = state.items.find((i) => i.id === customId);
              if (item) { item.media = newUrl; item.ytId = ytId; }
            }
            saveStudioState(state);
            card.setAttribute('data-yt-id', ytId);
            const img = card.querySelector('img');
            if (img) img.src = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
          } else {
            const img = card.querySelector('img');
            if (img) {
              pendingImageTarget = img;
              hiddenFileInput.click();
            }
          }
        }
      });

      if (getComputedStyle(card).position === 'static') {
        card.style.position = 'relative';
      }
      card.appendChild(bar);
    });
  }

  function toggleLiveEdit(force) {
    const next = typeof force === 'boolean' ? force : !liveEditActive;
    if (next && !studioUnlocked) {
      const entered = prompt('أدخلي كلمة السر لتفعيل التعديل المباشر:');
      if (entered === null) return;
      if (entered.trim() !== getSavedPin()) {
        alert('كلمة السر غير صحيحة.');
        return;
      }
      studioUnlocked = true;
    }

    liveEditActive = next;
    ensureLiveEditTools();
    assignKeys();
    document.body.classList.toggle('studio-edit-mode', liveEditActive);
    document.querySelectorAll('[data-studio-editable]').forEach((el) => {
      el.setAttribute('contenteditable', liveEditActive ? 'true' : 'false');
    });
    attachCardControls();
  }

  document.addEventListener('input', (e) => {
    if (!liveEditActive) return;
    const target = e.target.closest('[data-studio-editable]');
    if (!target) return;
    const state = loadStudioState();
    state.texts[target.getAttribute('data-studio-editable')] = target.innerHTML;
    saveStudioState(state);
  });

  // =========================================================================
  // 3. ANALYTICS TRACKER (VISITS, DURATION, DEVICES, CLICKS, REELS)
  // =========================================================================
  function getVisitorUid() {
    let uid = localStorage.getItem(VISITOR_ID_KEY);
    if (!uid) {
      uid = 'V-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      localStorage.setItem(VISITOR_ID_KEY, uid);
    }
    return uid;
  }

  function detectDeviceInfo() {
    const ua = navigator.userAgent || '';
    let device = 'Desktop';
    if (/Mobi|Android|iPhone|iPad/i.test(ua)) device = /iPad|Tablet/i.test(ua) ? 'Tablet' : 'Mobile';

    let os = 'Other';
    if (/Windows/i.test(ua)) os = 'Windows';
    else if (/iPhone|iPad|Mac OS/i.test(ua)) os = /iPhone|iPad/i.test(ua) ? 'iOS' : 'macOS';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let browser = 'Browser';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/Chrome\//i.test(ua)) browser = 'Chrome';
    else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';

    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
    return { device, os, browser, tz, lang: navigator.language || 'en' };
  }

  function loadAnalytics() {
    try {
      const raw = localStorage.getItem(ANALYTICS_KEY);
      if (!raw) {
        return {
          totalVisits: 0,
          uniqueVisitors: [],
          totalDurationSec: 0,
          contactClicks: { whatsapp: 0, email: 0, behance: 0, instagram: 0, form: 0 },
          itemClicks: {},
          sessions: []
        };
      }
      const p = JSON.parse(raw);
      return {
        totalVisits: p.totalVisits || 0,
        uniqueVisitors: Array.isArray(p.uniqueVisitors) ? p.uniqueVisitors : [],
        totalDurationSec: p.totalDurationSec || 0,
        contactClicks: p.contactClicks || { whatsapp: 0, email: 0, behance: 0, instagram: 0, form: 0 },
        itemClicks: p.itemClicks || {},
        sessions: Array.isArray(p.sessions) ? p.sessions : []
      };
    } catch (e) {
      return { totalVisits: 0, uniqueVisitors: [], totalDurationSec: 0, contactClicks: { whatsapp: 0, email: 0, behance: 0, instagram: 0, form: 0 }, itemClicks: {}, sessions: [] };
    }
  }

  function saveAnalytics(data) {
    try {
      if (data.sessions.length > 80) data.sessions = data.sessions.slice(-80);
      localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function syncSessionToCloud(cloudUrl, sessionRecord) {
    if (!cloudUrl) return;
    try {
      const clean = cloudUrl.replace(/\/+$/, '');
      if (clean.includes('firebaseio.com')) {
        fetch(`${clean}/sessions/${sessionRecord.id}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sessionRecord)
        }).catch(() => {});
      }
    } catch (e) {}
  }

  function initAnalytics(studioState) {
    const uid = getVisitorUid();
    const info = detectDeviceInfo();
    const startTime = Date.now();
    const sessionId = 'S_' + startTime + '_' + Math.random().toString(36).slice(2, 6);

    const analytics = loadAnalytics();
    analytics.totalVisits += 1;
    if (!analytics.uniqueVisitors.includes(uid)) analytics.uniqueVisitors.push(uid);

    const sessionRecord = {
      id: sessionId,
      visitorId: uid,
      startedAt: new Date(startTime).toISOString(),
      device: info.device,
      os: info.os,
      browser: info.browser,
      tz: info.tz,
      referrer: document.referrer || 'Direct',
      durationSec: 0,
      events: []
    };

    analytics.sessions.push(sessionRecord);
    saveAnalytics(analytics);
    syncSessionToCloud(studioState.cloudUrl, sessionRecord);

    let lastRecordedSec = 0;
    function updateDuration() {
      const sec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const delta = sec - lastRecordedSec;
      if (delta <= 0) return;
      lastRecordedSec = sec;

      const latest = loadAnalytics();
      latest.totalDurationSec = (latest.totalDurationSec || 0) + delta;
      const target = latest.sessions.find((s) => s.id === sessionId);
      if (target) {
        target.durationSec = sec;
        syncSessionToCloud(studioState.cloudUrl, target);
      }
      saveAnalytics(latest);
    }

    const durationTimer = setInterval(updateDuration, 5000);
    window.addEventListener('beforeunload', () => {
      clearInterval(durationTimer);
      updateDuration();
    });

    function recordEvent(type, label, category) {
      const latest = loadAnalytics();
      if (category === 'contact') {
        latest.contactClicks[type] = (latest.contactClicks[type] || 0) + 1;
      } else if (label) {
        if (!latest.itemClicks[label]) latest.itemClicks[label] = { count: 0, type: category || 'item' };
        latest.itemClicks[label].count += 1;
      }
      const target = latest.sessions.find((s) => s.id === sessionId);
      if (target) {
        target.events.push({
          t: new Date().toLocaleTimeString(),
          type: category || type,
          label: label || type
        });
        syncSessionToCloud(studioState.cloudUrl, target);
      }
      saveAnalytics(latest);
    }

    document.addEventListener('click', (e) => {
      if (liveEditActive) return;

      const wa = e.target.closest('a[href*="wa.me"]');
      if (wa) { recordEvent('whatsapp', 'WhatsApp Contact Button', 'contact'); return; }

      const mail = e.target.closest('a[href^="mailto:"]');
      if (mail) { recordEvent('email', 'Email Contact', 'contact'); return; }

      const bh = e.target.closest('.box-behance');
      if (bh) { recordEvent('behance', 'Behance Card', 'contact'); return; }

      const ig = e.target.closest('.box-instagram');
      if (ig) { recordEvent('instagram', 'Instagram Card', 'contact'); return; }

      const reelCard = e.target.closest('.video-reel-card');
      if (reelCard) {
        const cap = (reelCard.getAttribute('data-caption') || reelCard.getAttribute('data-yt-id') || 'Video Reel').replace(/&bull;|<[^>]*>/g, ' ').trim();
        recordEvent('reel', cap, 'reel');
        return;
      }

      const mediaCard = e.target.closest('[data-full-img]');
      if (mediaCard) {
        const cap = (mediaCard.getAttribute('data-caption') || mediaCard.querySelector('img')?.alt || 'Design').replace(/&bull;|<[^>]*>/g, ' ').trim();
        let cat = 'social';
        if (mediaCard.classList.contains('social-board-card')) cat = 'board';
        else if (mediaCard.classList.contains('print-square-card')) cat = 'print';
        else if (mediaCard.classList.contains('reel-card')) cat = 'story';
        recordEvent(cat, cap, cat);
        return;
      }

      const proj = e.target.closest('.open-project-modal');
      if (proj) {
        const card = proj.closest('.project-card');
        const title = card ? (card.querySelector('.project-title')?.textContent || 'Project') : 'Project';
        recordEvent('project', title.trim(), 'project');
      }
    });

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', () => {
        recordEvent('form', 'Contact Form Submit', 'contact');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const state = applyStudioChanges();
    initAnalytics(state);

    // Ctrl + G toggles password-protected Live In-Page Editor directly inside index.html
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        toggleLiveEdit();
      }
    });

    if (window.location.search.includes('edit=1')) {
      toggleLiveEdit(true);
    }
  });
})();

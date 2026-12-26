/* ==========================================================================
   GHADEER NEDAL — PORTFOLIO STUDIO CONTROL PANEL (CMS)
   Allows adding images, videos, YouTube links to any section,
   plus live visual editing of any text on the portfolio.
   Persists changes in localStorage with JSON export/import backup.
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'gn_portfolio_studio_v1';
  const PIN_STORAGE_KEY = 'gn_portfolio_studio_pin';
  const DEFAULT_PIN = 'Gh0598559892';
  let studioUnlocked = false;

  function getSavedPin() {
    return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { items: [], texts: {} };
      const parsed = JSON.parse(raw);
      return {
        items: Array.isArray(parsed.items) ? parsed.items : [],
        texts: parsed.texts && typeof parsed.texts === 'object' ? parsed.texts : {}
      };
    } catch (e) {
      return { items: [], texts: {} };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      alert('تنبيه: مساحة التخزين المؤقت ممتلئة. يُفضل استخدام روابط الصور/يوتيوب أو تصدير نسخة احتياطية.');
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
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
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
  // 1. RENDER CUSTOM ITEMS INTO TARGET SECTIONS
  // =========================================================================
  function createCardElement(item) {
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
        <div class="square-card-inner">
          <img src="${escapeHtml(item.media)}" alt="${title}" loading="lazy">
        </div>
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
            <span class="board-view-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>View Full Campaign Visual</span>
            </span>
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
        <div class="print-card-chip">
          <span>${brand}</span>
        </div>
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
      if (ytId) {
        div.setAttribute('data-yt-id', ytId);
      } else {
        div.setAttribute('data-video-src', item.media);
      }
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
      div.addEventListener('click', () => {
        const lb = document.getElementById('designLightbox');
        const lbImg = document.getElementById('lightboxImg');
        const lbCap = document.getElementById('lightboxCaption');
        if (lb && lbImg) {
          lbImg.src = item.media;
          lbImg.alt = title;
          if (lbCap) lbCap.innerHTML = `${title}${item.brand ? ' &bull; ' + brand : ''}`;
          lb.classList.add('active');
          lb.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
        }
      });
      return div;
    }

    if (item.section === 'projects') {
      const article = document.createElement('article');
      article.className = 'project-card studio-custom-item';
      article.setAttribute('data-studio-id', item.id);
      article.setAttribute('data-category', 'branding');
      article.innerHTML = `
        <div class="project-media" style="cursor:pointer;" onclick="window.__openStudioDesign('${escapeHtml(item.media)}', '${title}')">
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

  window.__openStudioDesign = function (src, caption) {
    const lb = document.getElementById('designLightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbCap = document.getElementById('lightboxCaption');
    if (lb && lbImg) {
      lbImg.src = src;
      lbImg.alt = caption || 'Design';
      if (lbCap) lbCap.innerHTML = caption || '';
      lb.classList.add('active');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  };

  function getTargetContainer(section) {
    switch (section) {
      case 'social': return document.getElementById('socialCardsTrack');
      case 'boards': return document.querySelector('.social-boards-grid');
      case 'print': return document.getElementById('printCardsTrack');
      case 'reels': return document.getElementById('videoReelsTrack');
      case 'stories': return document.getElementById('reelsTrack');
      case 'projects': return document.getElementById('projectsGrid');
      default: return null;
    }
  }

  function renderAllCustomItems(state) {
    document.querySelectorAll('.studio-custom-item').forEach((el) => el.remove());
    state.items.forEach((item) => {
      const container = getTargetContainer(item.section);
      if (!container) return;
      const el = createCardElement(item);
      if (el) {
        if (item.position === 'end') {
          container.appendChild(el);
        } else {
          container.prepend(el);
        }
      }
    });
  }

  // =========================================================================
  // 2. VISUAL TEXT EDITING (CLICK ANY TEXT TO EDIT)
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
    '.footer-copyright'
  ].join(', ');

  function assignTextKeys() {
    const els = document.querySelectorAll(EDITABLE_SELECTOR);
    els.forEach((el, idx) => {
      if (!el.getAttribute('data-studio-editable')) {
        el.setAttribute('data-studio-editable', `txt_${idx}`);
      }
    });
  }

  function applySavedTexts(state) {
    assignTextKeys();
    Object.keys(state.texts).forEach((key) => {
      const el = document.querySelector(`[data-studio-editable="${key}"]`);
      if (el && typeof state.texts[key] === 'string') {
        el.innerHTML = state.texts[key];
      }
    });
  }

  // =========================================================================
  // 3. BUILD CONTROL PANEL UI
  // =========================================================================
  function injectStudioUI() {
    const backdrop = document.createElement('div');
    backdrop.className = 'studio-backdrop';
    backdrop.id = 'studioBackdrop';

    const drawer = document.createElement('aside');
    drawer.className = 'studio-drawer';
    drawer.id = 'studioDrawer';
    drawer.setAttribute('aria-label', 'Portfolio Control Panel');

    drawer.innerHTML = `
      <div class="studio-header">
        <div class="studio-title-wrap">
          <h2 class="studio-title">&#10022; لوحة تحكم البورتفوليو</h2>
          <span class="studio-subtitle">أضيفي تصاميم، صور، ريلز يوتيوب، وعدّلي أي نص بسهولة</span>
        </div>
        <button type="button" class="studio-close-btn" id="studioCloseBtn" aria-label="إغلاق">&times;</button>
      </div>

      <div class="studio-tabs">
        <button type="button" class="studio-tab-btn active" data-tab="add">إضافة تصميم</button>
        <button type="button" class="studio-tab-btn" data-tab="text">تعديل النصوص</button>
        <button type="button" class="studio-tab-btn" data-tab="manage">إدارة المضاف</button>
        <button type="button" class="studio-tab-btn" data-tab="backup">حفظ وتصدير</button>
      </div>

      <div class="studio-body">
        <div class="studio-status-msg" id="studioStatusMsg"></div>

        <!-- TAB 1: ADD DESIGN / VIDEO / YOUTUBE -->
        <div class="studio-panel active" data-panel="add">
          <div class="studio-field">
            <label class="studio-label" for="studioSection">القسم المستهدف</label>
            <select class="studio-select" id="studioSection">
              <option value="social">Social Media &amp; Ad Creatives</option>
              <option value="boards">Full Campaign Boards</option>
              <option value="print">Print &amp; Brand Collateral</option>
              <option value="reels">Reels &amp; Video (YouTube / فيديو)</option>
              <option value="stories">Vertical Stories Showcase</option>
              <option value="projects">Selected Works (المشاريع)</option>
            </select>
          </div>

          <div class="studio-field">
            <label class="studio-label" for="studioTitle">عنوان التصميم / الفيديو</label>
            <input type="text" class="studio-input" id="studioTitle" placeholder="مثال: حملة سلة جو الصيفية">
          </div>

          <div class="studio-field">
            <label class="studio-label" for="studioBrand">اسم البراند أو التصنيف</label>
            <input type="text" class="studio-input" id="studioBrand" placeholder="مثال: Salla Go / Big Cola / Print">
          </div>

          <div class="studio-field" id="studioFileField">
            <label class="studio-label" for="studioFileInput">رفع صورة من الجهاز (أو فيديو قصير)</label>
            <input type="file" class="studio-input" id="studioFileInput" accept="image/*,video/*">
          </div>

          <div class="studio-field">
            <label class="studio-label" for="studioMediaUrl">أو رابط مباشر (رابط YouTube Shorts / رابط صورة)</label>
            <input type="text" class="studio-input" id="studioMediaUrl" placeholder="https://youtube.com/shorts/... أو images/...">
          </div>

          <div class="studio-field" id="studioDescField" style="display:none;">
            <label class="studio-label" for="studioDesc">وصف المشروع</label>
            <textarea class="studio-textarea" id="studioDesc" rows="2" placeholder="وصف مختصر للمشروع..."></textarea>
          </div>

          <div class="studio-field">
            <label class="studio-label" for="studioPosition">مكان الإضافة</label>
            <select class="studio-select" id="studioPosition">
              <option value="start">في البداية (أول عنصر)</option>
              <option value="end">في النهاية</option>
            </select>
          </div>

          <button type="button" class="studio-btn-primary" id="studioAddBtn">+ إضافة التصميم للموقع فوراً</button>
        </div>

        <!-- TAB 2: EDIT TEXTS -->
        <div class="studio-panel" data-panel="text">
          <div class="studio-card-box">
            <strong style="font-size:0.9rem;">التعديل المباشر على الصفحة (Click-to-Edit)</strong>
            <p style="font-size:0.8rem; color:#cbbde8; margin:0; line-height:1.6;">
              فعّلي الوضع أدناه ثم اضغطي على أي نص في الموقع (العنوان، النبذة، الخبرات، أي فقرة) وعدّليه مباشرة، وسيتم حفظه تلقائياً.
            </p>
            <button type="button" class="studio-btn-primary" id="studioToggleEditModeBtn">تفعيل تعديل النصوص المباشر</button>
          </div>

          <div class="studio-card-box">
            <strong style="font-size:0.9rem;">تعديل سريع للبيانات الأساسية</strong>
            <div class="studio-field">
              <label class="studio-label" for="studioQuickName">الاسم في التعريف (About Name)</label>
              <input type="text" class="studio-input" id="studioQuickName">
            </div>
            <div class="studio-field">
              <label class="studio-label" for="studioQuickBio">الفقرة الأولى في التعريف عن النفس</label>
              <textarea class="studio-textarea" id="studioQuickBio" rows="3"></textarea>
            </div>
            <button type="button" class="studio-btn-secondary" id="studioSaveQuickTextBtn">حفظ التعديلات</button>
          </div>
        </div>

        <!-- TAB 3: MANAGE ADDED ITEMS -->
        <div class="studio-panel" data-panel="manage">
          <p style="font-size:0.82rem; color:#cbbde8; margin:0;">العناصر والتصاميم التي أضفتِها من لوحة التحكم:</p>
          <div id="studioItemsList" style="display:flex; flex-direction:column; gap:8px;"></div>
        </div>

        <!-- TAB 4: BACKUP & EXPORT -->
        <div class="studio-panel" data-panel="backup">
          <div class="studio-card-box">
            <strong style="font-size:0.9rem;">النسخ الاحتياطي ونقل التعديلات</strong>
            <p style="font-size:0.8rem; color:#cbbde8; margin:0; line-height:1.6;">
              كل تعديلاتك تُحفظ تلقائياً في المتصفح. يمكنك تصدير ملف النسخة الاحتياطية للاحتفاظ به أو استيراده من أي جهاز آخر.
            </p>
            <button type="button" class="studio-btn-primary" id="studioExportBtn">تحميل نسخة احتياطية (JSON)</button>
            <label class="studio-btn-secondary" style="text-align:center; display:block;">
              استيراد نسخة احتياطية (JSON)
              <input type="file" id="studioImportInput" accept=".json,application/json" style="display:none;">
            </label>
          </div>

          <div class="studio-card-box">
            <strong style="font-size:0.9rem;">الرمز السري للوحة التحكم (PIN)</strong>
            <div class="studio-field">
              <label class="studio-label" for="studioNewPin">تغيير الرمز السري</label>
              <input type="password" class="studio-input" id="studioNewPin" placeholder="أدخلي الرمز السري الجديد">
            </div>
            <button type="button" class="studio-btn-secondary" id="studioSavePinBtn">حفظ الرمز السري الجديد</button>
          </div>

          <div class="studio-card-box" style="border-color: rgba(255,107,107,0.3);">
            <strong style="font-size:0.88rem; color:#ffb3b3;">استعادة الوضع الافتراضي</strong>
            <p style="font-size:0.78rem; color:#cbbde8; margin:0;">يحذف جميع الإضافات والتعديلات المخصصة ويعيد الموقع لحالته الأصلية.</p>
            <button type="button" class="studio-btn-danger" id="studioResetBtn">إعادة ضبط كل التعديلات</button>
          </div>
        </div>
      </div>
    `;

    const editBanner = document.createElement('div');
    editBanner.className = 'studio-edit-banner';
    editBanner.innerHTML = `
      <span>وضع تعديل النصوص مفعّل — اضغطي على أي نص للتعديل</span>
      <button type="button" class="studio-btn-danger" id="studioExitEditBannerBtn">إنهاء وحفظ</button>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
    document.body.appendChild(editBanner);
  }

  // =========================================================================
  // 4. INITIALIZE STUDIO LOGIC
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    let state = loadState();
    applySavedTexts(state);
    renderAllCustomItems(state);
    injectStudioUI();

    const drawer = document.getElementById('studioDrawer');
    const backdrop = document.getElementById('studioBackdrop');
    const openBtn = document.getElementById('openStudioBtn');
    const closeBtn = document.getElementById('studioCloseBtn');
    const statusMsg = document.getElementById('studioStatusMsg');

    function showStatus(msg) {
      if (!statusMsg) return;
      statusMsg.textContent = msg;
      statusMsg.classList.add('visible');
      setTimeout(() => statusMsg.classList.remove('visible'), 3500);
    }

    function openStudio() {
      if (!studioUnlocked) {
        const entered = prompt('أدخلي الرمز السري للوحة التحكم الخاصة بك:');
        if (entered === null) return;
        if (entered.trim() !== getSavedPin()) {
          alert('الرمز السري غير صحيح.');
          return;
        }
        studioUnlocked = true;
      }
      drawer.classList.add('open');
      backdrop.classList.add('open');
      refreshQuickFields();
      renderManageList();
    }

    function closeStudio() {
      drawer.classList.remove('open');
      backdrop.classList.remove('open');
    }

    if (openBtn) openBtn.addEventListener('click', openStudio);
    if (closeBtn) closeBtn.addEventListener('click', closeStudio);
    if (backdrop) backdrop.addEventListener('click', closeStudio);

    const savePinBtn = document.getElementById('studioSavePinBtn');
    if (savePinBtn) {
      savePinBtn.addEventListener('click', () => {
        const newPin = document.getElementById('studioNewPin').value.trim();
        if (newPin.length < 4) {
          alert('اختاري رمزاً سرياً من 4 أرقام أو أحرف على الأقل.');
          return;
        }
        localStorage.setItem(PIN_STORAGE_KEY, newPin);
        document.getElementById('studioNewPin').value = '';
        showStatus('تم تحديث الرمز السري بنجاح!');
      });
    }

    // Secret Shortcut Ctrl + Shift + A or ?studio=ghadeer / #studio
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        drawer.classList.contains('open') ? closeStudio() : openStudio();
      }
    });
    if (window.location.search.includes('studio=ghadeer') || window.location.hash === '#studio') {
      openStudio();
    }

    // Tabs switching
    drawer.querySelectorAll('.studio-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        drawer.querySelectorAll('.studio-tab-btn').forEach((b) => b.classList.remove('active'));
        drawer.querySelectorAll('.studio-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        drawer.querySelector(`.studio-panel[data-panel="${tab}"]`).classList.add('active');
        if (tab === 'manage') renderManageList();
      });
    });

    // Show description field only for projects
    const sectionSelect = document.getElementById('studioSection');
    const descField = document.getElementById('studioDescField');
    sectionSelect.addEventListener('change', () => {
      descField.style.display = sectionSelect.value === 'projects' ? 'flex' : 'none';
    });

    // File upload handler
    let uploadedDataUrl = '';
    const fileInput = document.getElementById('studioFileInput');
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.type.startsWith('image/')) {
        try {
          uploadedDataUrl = await compressImageFile(file, 1280);
          showStatus('تم تجهيز الصورة بنجاح! اضغطي "إضافة التصميم للموقع فوراً".');
        } catch (err) {
          showStatus('تعذر قراءة الصورة.');
        }
      } else if (file.type.startsWith('video/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          uploadedDataUrl = ev.target.result;
          showStatus('تم تجهيز الفيديو! اضغطي "إضافة التصميم للموقع فوراً".');
        };
        reader.readAsDataURL(file);
      }
    });

    // Add Design / Video Button
    document.getElementById('studioAddBtn').addEventListener('click', () => {
      const section = sectionSelect.value;
      const title = document.getElementById('studioTitle').value.trim() || 'Creative Design';
      const brand = document.getElementById('studioBrand').value.trim() || 'Ghadeer Nedal';
      const mediaUrl = document.getElementById('studioMediaUrl').value.trim();
      const desc = document.getElementById('studioDesc').value.trim();
      const position = document.getElementById('studioPosition').value;

      const media = uploadedDataUrl || mediaUrl;
      if (!media) {
        alert('من فضلك ارفعي صورة/فيديو أو اكتبي رابط يوتيوب / رابط الصورة أولاً.');
        return;
      }

      const ytId = extractYouTubeId(media);
      const newItem = {
        id: 'item_' + Date.now(),
        section,
        title,
        brand,
        media,
        ytId,
        desc,
        position
      };

      state.items.push(newItem);
      if (saveState(state)) {
        renderAllCustomItems(state);
        uploadedDataUrl = '';
        fileInput.value = '';
        document.getElementById('studioTitle').value = '';
        document.getElementById('studioBrand').value = '';
        document.getElementById('studioMediaUrl').value = '';
        document.getElementById('studioDesc').value = '';
        showStatus('تمت إضافة التصميم بنجاح وظهوره في القسم!');
        const targetEl = getTargetContainer(section);
        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    // Manage List
    function renderManageList() {
      const listEl = document.getElementById('studioItemsList');
      if (!listEl) return;
      if (state.items.length === 0) {
        listEl.innerHTML = '<div style="font-size:0.82rem;color:#9585b5;text-align:center;padding:18px;">لا توجد عناصر مضافة من لوحة التحكم بعد.</div>';
        return;
      }
      listEl.innerHTML = '';
      state.items.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'studio-item-row';
        row.innerHTML = `
          <div class="studio-item-info">
            <span class="studio-item-title">${escapeHtml(item.title)}</span>
            <span class="studio-item-meta">${escapeHtml(item.section)} &bull; ${escapeHtml(item.brand)}</span>
          </div>
          <button type="button" class="studio-btn-danger">حذف</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          state.items = state.items.filter((i) => i.id !== item.id);
          saveState(state);
          renderAllCustomItems(state);
          renderManageList();
          showStatus('تم حذف العنصر بنجاح.');
        });
        listEl.appendChild(row);
      });
    }

    // Visual Click-to-Edit Mode
    let editMode = false;
    const toggleEditBtn = document.getElementById('studioToggleEditModeBtn');
    const exitBannerBtn = document.getElementById('studioExitEditBannerBtn');

    function setEditMode(enabled) {
      editMode = enabled;
      document.body.classList.toggle('studio-edit-mode', enabled);
      assignTextKeys();
      document.querySelectorAll('[data-studio-editable]').forEach((el) => {
        el.setAttribute('contenteditable', enabled ? 'true' : 'false');
      });
      if (toggleEditBtn) {
        toggleEditBtn.textContent = enabled ? 'إيقاف وضع التعديل وحفظ النصوص' : 'تفعيل تعديل النصوص المباشر';
      }
      if (enabled) {
        closeStudio();
      }
    }

    document.addEventListener('input', (e) => {
      if (!editMode) return;
      const target = e.target.closest('[data-studio-editable]');
      if (!target) return;
      const key = target.getAttribute('data-studio-editable');
      state.texts[key] = target.innerHTML;
      saveState(state);
    });

    if (toggleEditBtn) toggleEditBtn.addEventListener('click', () => setEditMode(!editMode));
    if (exitBannerBtn) exitBannerBtn.addEventListener('click', () => setEditMode(false));

    // Quick Text Fields
    function refreshQuickFields() {
      const nameEl = document.querySelector('.about-name');
      const bioEl = document.querySelector('.about-bio-text p');
      const qName = document.getElementById('studioQuickName');
      const qBio = document.getElementById('studioQuickBio');
      if (nameEl && qName) qName.value = nameEl.textContent.trim();
      if (bioEl && qBio) qBio.value = bioEl.textContent.trim();
    }

    document.getElementById('studioSaveQuickTextBtn').addEventListener('click', () => {
      assignTextKeys();
      const nameEl = document.querySelector('.about-name');
      const bioEl = document.querySelector('.about-bio-text p');
      const qName = document.getElementById('studioQuickName').value.trim();
      const qBio = document.getElementById('studioQuickBio').value.trim();
      if (nameEl && qName) {
        nameEl.textContent = qName;
        state.texts[nameEl.getAttribute('data-studio-editable')] = nameEl.innerHTML;
      }
      if (bioEl && qBio) {
        bioEl.textContent = qBio;
        state.texts[bioEl.getAttribute('data-studio-editable')] = bioEl.innerHTML;
      }
      saveState(state);
      showStatus('تم حفظ التعديلات على النصوص بنجاح!');
    });

    // Export / Import / Reset
    document.getElementById('studioExportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ghadeer-portfolio-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      showStatus('تم تحميل النسخة الاحتياطية.');
    });

    document.getElementById('studioImportInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          state = {
            items: Array.isArray(imported.items) ? imported.items : [],
            texts: imported.texts && typeof imported.texts === 'object' ? imported.texts : {}
          };
          saveState(state);
          applySavedTexts(state);
          renderAllCustomItems(state);
          renderManageList();
          showStatus('تم استيراد النسخة الاحتياطية بنجاح!');
        } catch (err) {
          alert('الملف غير صالح.');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('studioResetBtn').addEventListener('click', () => {
      if (!confirm('هل أنت متأكدة من حذف جميع التعديلات المخصصة والعودة للوضع الافتراضي؟')) return;
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    });
  });
})();

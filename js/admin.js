/* ==========================================================================
   GHADEER NEDAL — STANDALONE ADMIN DASHBOARD LOGIC (admin.html)
   ========================================================================== */
(function () {
  'use strict';

  const STUDIO_KEY = 'gn_portfolio_studio_v1';
  const ANALYTICS_KEY = 'gn_portfolio_analytics_v1';
  const PIN_KEY = 'gn_portfolio_studio_pin';
  const DEFAULT_PIN = 'Gh0598559892';

  const SECTIONS_META = [
    { id: 'social-designs', label: 'Social Media & Ad Creatives' },
    { id: 'print-designs', label: 'Print & Brand Collateral' },
    { id: 'reels', label: 'Vertical Reels & Video' },
    { id: 'stories', label: 'Vertical Stories Showcase' },
    { id: 'projects', label: 'Selected Works & Projects' },
    { id: 'about', label: 'About Me' },
    { id: 'stats', label: 'Stats Counter' },
    { id: 'tools', label: 'Software & Stack' },
    { id: 'experience', label: 'Professional Experience' },
    { id: 'clients', label: 'Brands & Clients' },
    { id: 'workflow', label: 'Creative Process' },
    { id: 'contact', label: 'Contact Section' }
  ];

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

  let parsedDoc = null;

  function getSavedPin() {
    return localStorage.getItem(PIN_KEY) || DEFAULT_PIN;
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
      alert('مساحة التخزين ممتلئة. يُفضل استخدام روابط الصور أو تقليل حجمها.');
      return false;
    }
  }

  function loadAnalytics() {
    try {
      const raw = localStorage.getItem(ANALYTICS_KEY);
      if (!raw) {
        return { totalVisits: 0, uniqueVisitors: [], totalDurationSec: 0, contactClicks: {}, itemClicks: {}, sessions: [] };
      }
      const p = JSON.parse(raw);
      return {
        totalVisits: p.totalVisits || 0,
        uniqueVisitors: Array.isArray(p.uniqueVisitors) ? p.uniqueVisitors : [],
        totalDurationSec: p.totalDurationSec || 0,
        contactClicks: p.contactClicks || {},
        itemClicks: p.itemClicks || {},
        sessions: Array.isArray(p.sessions) ? p.sessions : []
      };
    } catch (e) {
      return { totalVisits: 0, uniqueVisitors: [], totalDurationSec: 0, contactClicks: {}, itemClicks: {}, sessions: [] };
    }
  }

  function showToast(msg) {
    const t = document.getElementById('admToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3200);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDuration(sec) {
    const s = Math.round(sec || 0);
    if (s < 60) return `${s} ث`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m} د ${rem} ث`;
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
  // 1. ANALYTICS RENDERING
  // =========================================================================
  async function renderAnalytics() {
    let data = loadAnalytics();
    const state = loadStudioState();

    // Optional Cloud Sync pull
    if (state.cloudUrl && state.cloudUrl.includes('firebaseio.com')) {
      try {
        const clean = state.cloudUrl.replace(/\/+$/, '');
        const res = await fetch(`${clean}/sessions.json`);
        if (res.ok) {
          const remote = await res.json();
          if (remote && typeof remote === 'object') {
            const sessions = Object.values(remote);
            const visitors = new Set();
            let totalDur = 0;
            const contacts = { whatsapp: 0, email: 0, behance: 0, instagram: 0, form: 0 };
            const items = {};

            sessions.forEach((s) => {
              if (s.visitorId) visitors.add(s.visitorId);
              totalDur += Number(s.durationSec || 0);
              (s.events || []).forEach((ev) => {
                if (ev.type === 'contact') {
                  if (ev.label.includes('WhatsApp')) contacts.whatsapp++;
                  else if (ev.label.includes('Email')) contacts.email++;
                  else if (ev.label.includes('Behance')) contacts.behance++;
                  else if (ev.label.includes('Instagram')) contacts.instagram++;
                  else if (ev.label.includes('Form')) contacts.form++;
                } else if (ev.label) {
                  if (!items[ev.label]) items[ev.label] = { count: 0, type: ev.type };
                  items[ev.label].count++;
                }
              });
            });

            data = {
              totalVisits: sessions.length,
              uniqueVisitors: Array.from(visitors),
              totalDurationSec: totalDur,
              contactClicks: contacts,
              itemClicks: items,
              sessions: sessions.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
            };
          }
        }
      } catch (e) {}
    }

    const totalVisits = data.totalVisits || 0;
    const uniqueCount = data.uniqueVisitors.length;
    const avgSec = totalVisits > 0 ? Math.round((data.totalDurationSec || 0) / totalVisits) : 0;
    const contactSum = Object.values(data.contactClicks || {}).reduce((a, b) => a + (b || 0), 0);
    const mediaOpens = Object.values(data.itemClicks || {}).reduce((a, b) => a + ((b && b.count) || 0), 0);

    document.getElementById('kpiTotalVisits').textContent = totalVisits;
    document.getElementById('kpiUniqueVisitors').textContent = uniqueCount;
    document.getElementById('kpiAvgDuration').textContent = formatDuration(avgSec);
    document.getElementById('kpiTotalDuration').textContent = `الإجمالي: ${formatDuration(data.totalDurationSec || 0)}`;
    document.getElementById('kpiContactClicks').textContent = contactSum;
    document.getElementById('kpiMediaOpens').textContent = mediaOpens;

    // Top Items
    const topEl = document.getElementById('admTopItemsList');
    const sortedItems = Object.entries(data.itemClicks || {}).sort((a, b) => (b[1].count || 0) - (a[1].count || 0));
    if (sortedItems.length === 0) {
      topEl.innerHTML = '<div style="color:var(--adm-muted);font-size:0.84rem;">لم يتم تسجيل فتح منشورات أو ريلز بعد.</div>';
    } else {
      topEl.innerHTML = sortedItems.slice(0, 12).map(([label, info]) => `
        <div class="adm-row">
          <div>
            <div style="font-weight:600;font-size:0.86rem;">${escapeHtml(label)}</div>
            <div style="font-size:0.74rem;color:var(--adm-muted);">النوع: ${escapeHtml(info.type || 'item')}</div>
          </div>
          <span class="adm-badge">${info.count} مشاهدة/نقرة</span>
        </div>
      `).join('');
    }

    // Contact Breakdown
    const cEl = document.getElementById('admContactBreakdown');
    const cMap = [
      ['whatsapp', 'نقرات واتساب (WhatsApp)'],
      ['email', 'نقرات الإيميل (Email)'],
      ['form', 'إرسال نموذج التواصل'],
      ['behance', 'نقرات Behance'],
      ['instagram', 'نقرات Instagram']
    ];
    cEl.innerHTML = cMap.map(([k, name]) => `
      <div class="adm-row">
        <span>${name}</span>
        <span class="adm-badge">${(data.contactClicks && data.contactClicks[k]) || 0}</span>
      </div>
    `).join('');

    // Devices summary
    const devCounts = {};
    (data.sessions || []).forEach((s) => {
      const key = `${s.device || 'Desktop'} (${s.os || ''}) - ${s.browser || ''}`;
      devCounts[key] = (devCounts[key] || 0) + 1;
    });
    const dEl = document.getElementById('admDevicesList');
    const devEntries = Object.entries(devCounts);
    dEl.innerHTML = devEntries.length
      ? devEntries.map(([k, v]) => `<div class="adm-row"><span>${escapeHtml(k)}</span><span class="adm-badge">${v}</span></div>`).join('')
      : '';

    // Sessions Table
    const tbody = document.getElementById('admSessionsBody');
    const recent = [...(data.sessions || [])].reverse().slice(0, 40);
    if (recent.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--adm-muted);">لا توجد زيارات مسجلة بعد. افتحي الموقع لتجربة التسجيل المباشر.</td></tr>';
    } else {
      tbody.innerHTML = recent.map((s) => {
        const dt = s.startedAt ? new Date(s.startedAt).toLocaleString('ar-EG') : '-';
        const evs = (s.events || []).map((ev) => `${ev.label} (${ev.t})`).join(' • ') || 'تصفح الصفحة';
        return `
          <tr>
            <td><strong>${escapeHtml(s.visitorId)}</strong></td>
            <td>${escapeHtml(dt)}</td>
            <td>${escapeHtml(s.device)} / ${escapeHtml(s.os)} / ${escapeHtml(s.browser)}</td>
            <td>${escapeHtml(s.tz)}<br><small style="color:var(--adm-muted);">${escapeHtml(s.referrer)}</small></td>
            <td><span class="adm-badge">${formatDuration(s.durationSec || 0)}</span></td>
            <td style="max-width:280px;font-size:0.78rem;color:#e9d5ff;">${escapeHtml(evs)}</td>
          </tr>
        `;
      }).join('');
    }
  }

  // =========================================================================
  // 2. FETCH & PARSE INDEX.HTML FOR BUILT-IN ITEMS & TEXTS
  // =========================================================================
  async function loadIndexDocument() {
    try {
      const res = await fetch('index.html');
      const html = await res.text();
      parsedDoc = new DOMParser().parseFromString(html, 'text/html');
    } catch (e) {
      parsedDoc = null;
    }
  }

  function getBuiltinItems() {
    if (!parsedDoc) return [];
    const list = [];
    const groups = [
      { section: 'social', container: '#socialCardsTrack', selector: '.social-square-card' },
      { section: 'boards', container: '.social-boards-grid', selector: '.social-board-card' },
      { section: 'print', container: '#printCardsTrack', selector: '.print-square-card' },
      { section: 'reels', container: '#videoReelsTrack', selector: '.video-reel-card' },
      { section: 'stories', container: '#reelsTrack', selector: '.reel-card' },
      { section: 'projects', container: '.projects-grid', selector: '.project-card' }
    ];

    groups.forEach((g) => {
      const parent = parsedDoc.querySelector(g.container);
      if (!parent) return;
      parent.querySelectorAll(g.selector).forEach((el, idx) => {
        const id = `builtin_${g.section}_${idx}`;
        const img = el.querySelector('.project-real-img') || el.querySelector('img');
        const thumb = img ? img.getAttribute('src') : '';
        const title = el.querySelector('.board-title, .project-title, .print-spec-name')?.textContent?.trim()
          || el.getAttribute('data-caption')?.replace(/&bull;|<[^>]*>/g, ' ').trim()
          || img?.getAttribute('alt')
          || `${g.section} #${idx + 1}`;
        const brand = el.querySelector('.board-brand-tag, .project-category, .print-spec-badge')?.textContent?.trim() || '';
        const desc = el.querySelector('.project-desc')?.textContent?.trim() || '';
        const ytId = el.getAttribute('data-yt-id') || '';
        list.push({ id, isBuiltin: true, section: g.section, title, brand, desc, thumb, ytId });
      });
    });

    return list;
  }

  // =========================================================================
  // 3. CONTENT & SECTIONS MANAGEMENT
  // =========================================================================
  function renderContentManagement() {
    const state = loadStudioState();

    // Section toggles
    const secWrap = document.getElementById('admSectionsToggle');
    secWrap.innerHTML = '';
    SECTIONS_META.forEach((sec) => {
      const isHidden = state.hiddenSections.includes(sec.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isHidden ? 'adm-btn-danger' : 'adm-btn-sec';
      btn.textContent = `${isHidden ? 'مخفي:' : 'ظاهر:'} ${sec.label}`;
      btn.addEventListener('click', () => {
        const st = loadStudioState();
        if (st.hiddenSections.includes(sec.id)) {
          st.hiddenSections = st.hiddenSections.filter((x) => x !== sec.id);
        } else {
          st.hiddenSections.push(sec.id);
        }
        saveStudioState(st);
        renderContentManagement();
        showToast('تم تحديث حالة القسم!');
      });
      secWrap.appendChild(btn);
    });

    // Items Grid
    const filter = document.getElementById('admFilterSection').value;
    const builtins = getBuiltinItems();
    const customs = state.items.map((it) => ({
      id: it.id,
      isBuiltin: false,
      section: it.section,
      title: it.title,
      brand: it.brand || '',
      desc: it.desc || '',
      thumb: it.thumb || (it.ytId ? `https://i.ytimg.com/vi/${it.ytId}/hqdefault.jpg` : it.media),
      ytId: it.ytId || ''
    }));

    const all = [...customs, ...builtins].filter((it) => filter === 'all' || it.section === filter);
    const grid = document.getElementById('admAllItemsGrid');
    grid.innerHTML = '';

    all.forEach((item) => {
      const isDeleted = item.isBuiltin && state.deletedIds.includes(item.id);
      const patch = item.isBuiltin ? state.editedBuiltins[item.id] : null;
      const displayTitle = (patch && patch.title) || item.title;
      const displayBrand = (patch && patch.brand) || item.brand || '';
      const displayDesc = (patch && patch.desc) || item.desc || '';
      const displayThumb = (patch && patch.media && !extractYouTubeId(patch.media) ? patch.media : item.thumb);

      const card = document.createElement('div');
      card.className = 'adm-item-card';
      if (isDeleted) card.style.opacity = '0.45';
      card.innerHTML = `
        <img src="${escapeHtml(displayThumb)}" alt="" class="adm-item-thumb">
        <div class="adm-item-body">
          <div class="adm-item-title">${escapeHtml(displayTitle)}</div>
          <div class="adm-item-meta">${escapeHtml(item.section)} &bull; ${item.isBuiltin ? 'أساسي' : 'مضاف'} ${isDeleted ? '(محذوف/مخفي)' : ''}</div>
          <div class="adm-item-actions">
            <button type="button" class="adm-btn-sec" data-act="edit">تعديل</button>
            <button type="button" class="adm-btn-danger" data-act="toggle">${isDeleted ? 'استعادة' : 'حذف'}</button>
          </div>
        </div>
      `;

      card.querySelector('[data-act="toggle"]').addEventListener('click', () => {
        const st = loadStudioState();
        if (item.isBuiltin) {
          if (st.deletedIds.includes(item.id)) {
            st.deletedIds = st.deletedIds.filter((x) => x !== item.id);
          } else {
            st.deletedIds.push(item.id);
          }
        } else {
          st.items = st.items.filter((x) => x.id !== item.id);
        }
        saveStudioState(st);
        renderContentManagement();
        showToast('تم تحديث العنصر!');
      });

      card.querySelector('[data-act="edit"]').addEventListener('click', () => {
        openEditModal({
          id: item.id,
          isBuiltin: item.isBuiltin,
          section: item.section,
          title: displayTitle,
          brand: displayBrand,
          desc: displayDesc
        });
      });

      grid.appendChild(card);
    });
  }

  let editingItemRef = null;
  let editUploadedImage = '';

  function openEditModal(ref) {
    editingItemRef = ref;
    editUploadedImage = '';
    const modal = document.getElementById('admEditModal');
    document.getElementById('admEditTitle').value = ref.title || '';
    document.getElementById('admEditBrand').value = ref.brand || '';
    document.getElementById('admEditDesc').value = ref.desc || '';
    document.getElementById('admEditFile').value = '';
    document.getElementById('admEditMediaUrl').value = '';
    document.getElementById('admEditDescWrap').style.display = ref.section === 'projects' ? 'flex' : 'none';
    modal.style.display = 'flex';
  }

  function closeEditModal() {
    document.getElementById('admEditModal').style.display = 'none';
    editingItemRef = null;
    editUploadedImage = '';
  }

  // =========================================================================
  // 4. EDIT TEXTS LIST
  // =========================================================================
  function renderTextsList() {
    if (!parsedDoc) return;
    const state = loadStudioState();
    const wrap = document.getElementById('admTextsList');
    wrap.innerHTML = '';

    const els = parsedDoc.querySelectorAll(EDITABLE_SELECTOR);
    els.forEach((el, idx) => {
      const key = `txt_${idx}`;
      const currentVal = typeof state.texts[key] === 'string' ? state.texts[key] : el.innerHTML.trim();
      const plainPreview = currentVal.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

      const row = document.createElement('div');
      row.className = 'adm-row';
      row.style.flexDirection = 'column';
      row.style.alignItems = 'stretch';
      row.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <small style="color:var(--adm-gold);">${escapeHtml(el.className || el.tagName)}</small>
          <button type="button" class="adm-btn-sec">حفظ النص</button>
        </div>
        <textarea class="adm-textarea" rows="2">${escapeHtml(plainPreview)}</textarea>
      `;

      row.querySelector('button').addEventListener('click', () => {
        const val = row.querySelector('textarea').value.trim();
        const st = loadStudioState();
        st.texts[key] = val;
        saveStudioState(st);
        showToast('تم حفظ النص!');
      });

      wrap.appendChild(row);
    });
  }

  // =========================================================================
  // 5. INIT & EVENT LISTENERS
  // =========================================================================
  document.addEventListener('DOMContentLoaded', async () => {
    const loginScreen = document.getElementById('admLoginScreen');
    const app = document.getElementById('admApp');
    const loginForm = document.getElementById('admLoginForm');
    const pinInput = document.getElementById('admPinInput');
    const loginErr = document.getElementById('admLoginError');

    async function unlockApp() {
      loginScreen.style.display = 'none';
      app.classList.add('unlocked');
      await loadIndexDocument();
      renderAnalytics();
      renderContentManagement();
      renderTextsList();
      const st = loadStudioState();
      const cloudInput = document.getElementById('admCloudUrl');
      if (cloudInput) cloudInput.value = st.cloudUrl || '';
    }

    if (sessionStorage.getItem('gn_adm_unlocked') === '1') {
      unlockApp();
    }

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (pinInput.value.trim() === getSavedPin()) {
        sessionStorage.setItem('gn_adm_unlocked', '1');
        loginErr.style.display = 'none';
        unlockApp();
      } else {
        loginErr.style.display = 'block';
      }
    });

    // Sidebar tabs
    document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const panel = btn.getAttribute('data-panel');
        document.querySelectorAll('.adm-nav-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.adm-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.querySelector(`.adm-panel[data-panel="${panel}"]`).classList.add('active');
        document.getElementById('admPanelTitle').textContent = btn.textContent;
        if (panel === 'analytics') renderAnalytics();
        if (panel === 'content') renderContentManagement();
        if (panel === 'texts') renderTextsList();
      });
    });

    document.getElementById('admRefreshBtn').addEventListener('click', () => {
      renderAnalytics();
      showToast('تم تحديث الإحصائيات!');
    });

    document.getElementById('admFilterSection').addEventListener('change', renderContentManagement);

    // Clear analytics
    document.getElementById('admClearStatsBtn').addEventListener('click', () => {
      if (!confirm('تصفير جميع الإحصائيات وسجل الزوار؟')) return;
      localStorage.removeItem(ANALYTICS_KEY);
      renderAnalytics();
      showToast('تم تصفير الإحصائيات.');
    });

    // Add New Design / Video
    let uploadedData = '';
    const addSection = document.getElementById('admAddSection');
    const addDescWrap = document.getElementById('admAddDescWrap');
    addSection.addEventListener('change', () => {
      addDescWrap.style.display = addSection.value === 'projects' ? 'flex' : 'none';
    });

    document.getElementById('admAddFile').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.type.startsWith('image/')) {
        uploadedData = await compressImageFile(f, 1280);
        showToast('تم تجهيز الصورة!');
      } else if (f.type.startsWith('video/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          uploadedData = ev.target.result;
          showToast('تم تجهيز الفيديو!');
        };
        reader.readAsDataURL(f);
      }
    });

    document.getElementById('admAddSubmitBtn').addEventListener('click', () => {
      const section = addSection.value;
      const title = document.getElementById('admAddTitle').value.trim() || 'Creative Design';
      const brand = document.getElementById('admAddBrand').value.trim() || 'Ghadeer Nedal';
      const url = document.getElementById('admAddUrl').value.trim();
      const desc = document.getElementById('admAddDesc').value.trim();
      const position = document.getElementById('admAddPos').value;
      const media = uploadedData || url;

      if (!media) {
        alert('اختاري صورة/فيديو أو اكتبي رابطاً أولاً.');
        return;
      }

      const st = loadStudioState();
      st.items.push({
        id: 'item_' + Date.now(),
        section,
        title,
        brand,
        media,
        ytId: extractYouTubeId(media),
        desc,
        position
      });
      if (saveStudioState(st)) {
        uploadedData = '';
        document.getElementById('admAddFile').value = '';
        document.getElementById('admAddTitle').value = '';
        document.getElementById('admAddBrand').value = '';
        document.getElementById('admAddUrl').value = '';
        document.getElementById('admAddDesc').value = '';
        renderContentManagement();
        showToast('تمت الإضافة للموقع بنجاح!');
      }
    });

    // Save PIN
    document.getElementById('admSavePinBtn').addEventListener('click', () => {
      const p = document.getElementById('admNewPin').value.trim();
      if (p.length < 4) {
        alert('كلمة السر يجب أن تكون 4 أحرف/أرقام على الأقل.');
        return;
      }
      localStorage.setItem(PIN_KEY, p);
      document.getElementById('admNewPin').value = '';
      showToast('تم تغيير كلمة السر بنجاح!');
    });

    // Save Cloud URL
    document.getElementById('admSaveCloudBtn').addEventListener('click', () => {
      const st = loadStudioState();
      st.cloudUrl = document.getElementById('admCloudUrl').value.trim();
      saveStudioState(st);
      showToast('تم حفظ رابط المزامنة السحابية!');
    });

    // Export / Import / Reset
    document.getElementById('admExportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(loadStudioState(), null, 2)], { type: 'application/json' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'ghadeer-portfolio-backup.json';
      a.click();
      URL.revokeObjectURL(u);
      showToast('تم تحميل النسخة الاحتياطية.');
    });

    document.getElementById('admImportFile').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          saveStudioState(parsed);
          renderContentManagement();
          renderTextsList();
          showToast('تم استيراد النسخة الاحتياطية!');
        } catch (err) {
          alert('الملف غير صالح.');
        }
      };
      r.readAsText(f);
    });

    document.getElementById('admResetAllBtn').addEventListener('click', () => {
      if (!confirm('هل أنتِ متأكدة من إعادة ضبط كل التعديلات للوضع الافتراضي؟')) return;
      localStorage.removeItem(STUDIO_KEY);
      renderContentManagement();
      renderTextsList();
      showToast('تمت استعادة الوضع الافتراضي.');
    });

    // Edit Modal handlers
    document.getElementById('admEditCloseBtn').addEventListener('click', closeEditModal);
    document.getElementById('admEditModal').addEventListener('click', (e) => {
      if (e.target.id === 'admEditModal') closeEditModal();
    });

    document.getElementById('admEditFile').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f || !f.type.startsWith('image/')) return;
      editUploadedImage = await compressImageFile(f, 1200);
      showToast('تم تجهيز الصورة الجديدة! اضغطي "حفظ التعديلات".');
    });

    document.getElementById('admEditSaveBtn').addEventListener('click', () => {
      if (!editingItemRef) return;
      const st = loadStudioState();
      const newTitle = document.getElementById('admEditTitle').value.trim();
      const newBrand = document.getElementById('admEditBrand').value.trim();
      const newDesc = document.getElementById('admEditDesc').value.trim();
      const newUrl = document.getElementById('admEditMediaUrl').value.trim();
      const finalMedia = editUploadedImage || newUrl;

      if (editingItemRef.isBuiltin) {
        st.editedBuiltins[editingItemRef.id] = st.editedBuiltins[editingItemRef.id] || {};
        if (newTitle) st.editedBuiltins[editingItemRef.id].title = newTitle;
        if (newBrand) st.editedBuiltins[editingItemRef.id].brand = newBrand;
        if (newDesc && editingItemRef.section === 'projects') st.editedBuiltins[editingItemRef.id].desc = newDesc;
        if (finalMedia) st.editedBuiltins[editingItemRef.id].media = finalMedia;
      } else {
        const target = st.items.find((x) => x.id === editingItemRef.id);
        if (target) {
          if (newTitle) target.title = newTitle;
          if (newBrand) target.brand = newBrand;
          if (newDesc && editingItemRef.section === 'projects') target.desc = newDesc;
          if (finalMedia) {
            target.media = finalMedia;
            target.ytId = extractYouTubeId(finalMedia);
          }
        }
      }

      if (saveStudioState(st)) {
        closeEditModal();
        renderContentManagement();
        showToast('تم حفظ تعديل الصورة والنص بنجاح!');
      }
    });
  });
})();

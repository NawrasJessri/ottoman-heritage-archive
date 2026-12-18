/* =========================================================
   الأرشيف العثماني التركي — السكربت الرئيسي
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* تحميل ملف الإعدادات المركزي site.config.json */
  function load() {
    fetch('site.config.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(boot)
      .catch(function () { boot(window.SITE_FALLBACK || {}); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();

  function boot(C) {
  C = C || {};
  var P = C.project || {}, K = C.contact || {}, M = C.motion || {}, SEC = C.sections || {};
  var S = {
    siteName: P.name || 'الأرشيف العثماني التركي',
    tagline: P.taglineShort || 'خدمات بحثية مستقلة',
    taglineLong: P.tagline || '',
    founder: P.founder || 'الدكتور عصام الصديقي',
    founderEn: P.founderEn || '',
    founderTitle: P.founderTitle || '',
    slogan: P.slogan || '',
    whatsapp: K.whatsappEnabled === false ? '' : (K.whatsapp || ''),
    whatsappMessage: K.whatsappMessage || '',
    phone: K.phoneEnabled === false ? '' : (K.phone || ''),
    telegramUsername: K.telegramEnabled === false ? '' : (K.telegramUsername || ''),
    telegramBusinessLink: K.telegramEnabled === false ? '' : (K.telegramBusinessLink || ''),
    telegramPhone: K.telegramPhone || '',
    email: K.email || '',
    workingHours: K.workingHours || '',
    prices: C.prices || {},
    stats: C.stats || {},
    offices: C.offices || [],
    gallery: C.gallery || []
  };
  window.OHA_CONFIG = C;

  /* الألوان من ملف الإعدادات */
  var COL = (C.theme && C.theme.colors) || {};
  var colMap = { emerald: '--emerald', emeraldDeep: '--emerald-deep', emeraldLuminous: '--emerald-lum', gold: '--gold', bronze: '--bronze', ivory: '--ivory', midnight: '--midnight' };
  Object.keys(colMap).forEach(function (k) { if (/^#[0-9a-fA-F]{6}$/.test(COL[k] || '')) root.style.setProperty(colMap[k], COL[k]); });
  if (C.theme && C.theme.default === 'light' && !store.get('oha-theme')) root.setAttribute('data-theme', 'light');

  /* إخفاء الأقسام المعطلة */
  Object.keys(SEC).forEach(function (k) {
    if (SEC[k] === false) document.querySelectorAll('[data-section="' + k + '"]').forEach(function (el) { el.remove(); });
  });
  if (S.prices.published === false) document.querySelectorAll('[data-section="pricing"], [data-needs="prices"]').forEach(function (el) { el.remove(); });
  if (S.stats.published === false) document.querySelectorAll('[data-section="stats"], [data-needs="stats"]').forEach(function (el) { el.remove(); });

  var userReduce = store.get('oha-rm') === '1';
  if (userReduce) root.classList.add('rm');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || userReduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var page = document.body.getAttribute('data-page') || '';
  var sess = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* تمرير أفقي فقط داخل الشريط، بدون تحريك الصفحة للأسفل */
  function hCenter(el) {
    var p = el && el.parentElement;
    while (p && p !== document.body && !(p.scrollWidth > p.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(p).overflowX))) p = p.parentElement;
    if (!p || p === document.body) return;
    var pr = p.getBoundingClientRect(), er = el.getBoundingClientRect();
    p.scrollLeft += (er.left + er.width / 2) - (pr.left + pr.width / 2);
  }
  function digits(s) { return String(s || '').replace(/[^\d]/g, ''); }

  /* ---------- روابط التواصل ---------- */
  function waLink(msg) {
    return 'https://wa.me/' + digits(S.whatsapp) + '?text=' + encodeURIComponent(msg || S.whatsappMessage || '');
  }
  function tgLink() {
    if (/^https:\/\/t\.me\/[\w+\/-]+$/.test(S.telegramBusinessLink || '')) return S.telegramBusinessLink;
    var u = String(S.telegramUsername || '').replace(/^@/, '').trim();
    return /^[A-Za-z0-9_]{5,32}$/.test(u) ? 'https://t.me/' + u : null;
  }
  var telHref = 'tel:+' + digits(S.phone);
  window.OHA = { waLink: waLink };

  /* ---------- التعريفات المشتركة للرسوم ---------- */
  var DEFS =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="lgGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E4A0"/><stop offset=".45" stop-color="#D4AF37"/><stop offset="1" stop-color="#9E7432"/></linearGradient>' +
    '<linearGradient id="icGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="64" y2="64"><stop offset="0" stop-color="#FAEBB5"/><stop offset=".5" stop-color="#D4AF37"/><stop offset="1" stop-color="#B88A44"/></linearGradient>' +
    '<linearGradient id="lgGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E8A6A" stop-opacity=".9"/><stop offset=".55" stop-color="#0B3D2E" stop-opacity=".94"/><stop offset="1" stop-color="#041C16"/></linearGradient>' +
    '<linearGradient id="lgPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2AA07E" stop-opacity=".55"/><stop offset="1" stop-color="#0B3D2E" stop-opacity=".75"/></linearGradient>' +
    '<linearGradient id="lgParch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5E6C4"/><stop offset="1" stop-color="#C9A86E"/></linearGradient>' +
    '<linearGradient id="lgPage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF1D6"/><stop offset="1" stop-color="#E2C68A"/></linearGradient>' +
    '<linearGradient id="lgShine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<clipPath id="lgClip"><path d="M28 206V100C28 62 58 36 100 14C142 36 172 62 172 100V206Z"/></clipPath>' +
    '</defs></svg>';

  /* ---------- الشعار (طبقات مستقلة قابلة للتحريك) ---------- */
  var LEAVES = [
    [66, 114, -30], [72, 107, -60], [61, 121, 10], [77, 119, 30],
    [134, 114, 30], [128, 107, 60], [139, 121, -10], [123, 119, -30],
    [74, 90, -40], [80, 85, -70], [69, 98, 0], [85, 96, 20],
    [126, 90, 40], [120, 85, 70], [131, 98, 0], [115, 96, -20],
    [100, 71, 0], [93, 77, -50], [107, 77, 50], [100, 84, 90], [89, 105, -20], [111, 105, 20]
  ];
  function logo(cls) {
    var leaves = LEAVES.map(function (l, i) {
      return '<g transform="rotate(' + l[2] + ' ' + l[0] + ' ' + l[1] + ')"><ellipse class="lf" style="--i:' + i + '" cx="' + l[0] + '" cy="' + l[1] + '" rx="5.4" ry="2.9"/></g>';
    }).join('');
    return '<svg class="logo-svg ' + (cls || '') + '" viewBox="0 0 200 220" role="img" aria-label="شعار الأرشيف العثماني التركي">' +
      '<g class="l-arch" data-layer="glass-arch"><path d="M28 206V100C28 62 58 36 100 14C142 36 172 62 172 100V206Z" fill="url(#lgGlass)"/>' +
      '<path d="M40 110C46 72 70 50 100 34" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="6" stroke-linecap="round"/></g>' +
      '<g class="l-frame" data-layer="gold-frame" fill="none" stroke="url(#lgGold)" stroke-linejoin="round">' +
      '<path pathLength="1" d="M28 206V100C28 62 58 36 100 14C142 36 172 62 172 100V206Z" stroke-width="4"/>' +
      '<path pathLength="1" d="M40 196V104C40 72 64 50 100 29C136 50 160 72 160 104V196" stroke-width="1.3" stroke-opacity=".7"/></g>' +
      '<g class="l-docs" data-layer="manuscripts">' +
      '<g><rect x="48" y="32" width="52" height="68" rx="3" fill="url(#lgParch)" transform="rotate(-13 74 66)"/>' +
      '<path d="M56 46h30M55 53h32M54 60h26" stroke="#8A6420" stroke-opacity=".5" stroke-width="1.6" transform="rotate(-13 74 66)"/></g>' +
      '<g><rect x="62" y="28" width="52" height="68" rx="3" fill="url(#lgParch)" transform="rotate(-4 88 62)"/>' +
      '<path d="M70 42h34M70 49h36M70 56h28" stroke="#8A6420" stroke-opacity=".5" stroke-width="1.6" transform="rotate(-4 88 62)"/></g></g>' +
      '<g class="l-panel" data-layer="glass-panel"><rect x="60" y="64" width="80" height="100" rx="20" fill="url(#lgPanel)" stroke="url(#lgGold)" stroke-opacity=".75" stroke-width="1.4"/>' +
      '<path d="M66 82C70 72 78 68 88 67" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
      '<g class="l-roots" data-layer="tree-roots" fill="none" stroke="url(#lgGold)" stroke-width="2" stroke-linecap="round">' +
      '<path pathLength="1" d="M100 158C94 155 88 154 80 155"/><path pathLength="1" d="M100 158C106 155 112 154 120 155"/><path pathLength="1" d="M100 158C97 154 93 151 88 150"/><path pathLength="1" d="M100 158C103 154 107 151 112 150"/></g>' +
      '<g class="l-trunk" data-layer="tree-trunk" fill="none" stroke="url(#lgGold)" stroke-width="5" stroke-linecap="round"><path pathLength="1" d="M100 158C99 142 101 126 100 104"/></g>' +
      '<g class="l-branches" data-layer="tree-branches" fill="none" stroke="url(#lgGold)" stroke-width="2.4" stroke-linecap="round">' +
      '<path pathLength="1" d="M100 136C92 130 82 124 70 116"/><path pathLength="1" d="M100 136C108 130 118 124 130 116"/>' +
      '<path pathLength="1" d="M100 122C94 112 86 104 78 94"/><path pathLength="1" d="M100 122C106 112 114 104 122 94"/>' +
      '<path pathLength="1" d="M100 112C100 100 100 90 100 78"/></g>' +
      '<g class="l-leaves" data-layer="tree-leaves" fill="url(#lgGold)">' + leaves + '</g>' +
      '<g class="l-book" data-layer="book">' +
      '<path d="M34 156V182C62 177 84 180 100 190C116 180 138 177 166 182V156" fill="none" stroke="url(#lgGold)" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M100 162C84 152 62 149 40 153V177C62 173 84 176 100 185Z" fill="url(#lgPage)"/>' +
      '<path d="M100 162C116 152 138 149 160 153V177C138 173 116 176 100 185Z" fill="url(#lgPage)"/>' +
      '<path d="M100 162V185" stroke="#9E7432" stroke-width="1.6"/>' +
      '<path d="M50 160C64 158 78 159 92 165M50 166C64 164 78 165 92 171M50 172C64 170 78 171 92 177M108 165C122 159 136 158 150 160M108 171C122 165 136 164 150 166M108 177C122 171 136 170 150 172" fill="none" stroke="#9E7432" stroke-opacity=".45" stroke-width="1.1"/></g>' +
      '<g class="l-shine" data-layer="reflections" clip-path="url(#lgClip)"><rect class="shine-bar" x="-60" y="-10" width="38" height="240" fill="url(#lgShine)" transform="skewX(-20)"/></g>' +
      '</svg>';
  }

  /* ---------- أيقونات الخدمات ---------- */
  function d(p) { return '<path class="ic-draw" pathLength="1" d="' + p + '"/>'; }
  var ICONS = {
    tree: '<svg viewBox="0 0 64 64" fill="none" stroke="url(#icGold)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">' +
      d('M32 55V30') + d('M32 41C26 37 20 33 15 26') + d('M32 41C38 37 44 33 49 26') + d('M32 33C28 27 25 21 23 14') + d('M32 33C36 27 39 21 41 14') + d('M32 30V9') + d('M32 55C27 55 22 56 17 58') + d('M32 55C37 55 42 56 47 58') +
      '<g fill="url(#icGold)" stroke="none"><circle cx="15" cy="26" r="3"/><circle cx="49" cy="26" r="3"/><circle cx="23" cy="14" r="3"/><circle cx="41" cy="14" r="3"/><circle cx="32" cy="9" r="3"/><circle cx="10" cy="21" r="2.2"/><circle cx="54" cy="21" r="2.2"/><circle cx="18" cy="9" r="2.2"/><circle cx="46" cy="9" r="2.2"/></g></svg>',
    deed: '<svg viewBox="0 0 64 64" fill="none" stroke="url(#icGold)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      d('M12 8H38L48 18V56H12Z') + d('M38 8V18H48') + d('M18 27H40') + d('M18 34H40') + d('M18 41H31') + '<circle class="ic-draw" pathLength="1" cx="38" cy="47" r="4.5"/>' +
      '<path d="M60 4C50 9 42 21 38 33L40.5 34C46 23 53 13 60 4Z" fill="url(#icGold)" stroke="none"/>' + d('M38 33L35 40') + '</svg>',
    id: '<svg viewBox="0 0 64 64" fill="none" stroke="url(#icGold)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      d('M11 13H53A5 5 0 0 1 58 18V46A5 5 0 0 1 53 51H11A5 5 0 0 1 6 46V18A5 5 0 0 1 11 13Z') + '<circle class="ic-draw" pathLength="1" cx="22" cy="28" r="6"/>' + d('M12 44C14 37 30 37 32 44') + d('M38 26H52') + d('M38 33H52') + d('M38 40H47') + '</svg>',
    scroll: '<svg viewBox="0 0 64 64" fill="none" stroke="url(#icGold)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      d('M15 8H49A5 5 0 0 1 49 18H15A5 5 0 0 1 15 8Z') + d('M17 18V49A7 7 0 0 0 24 56H52A6 6 0 0 0 52 46H24V18') + d('M25 27H47') + d('M25 33H47') + d('M25 39H40') + '</svg>'
  };
  var UI = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/></svg>',
    steps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.4"/><circle cx="4.5" cy="12" r="1.4"/><circle cx="4.5" cy="18" r="1.4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="chat" d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    x: '<svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    refund: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/><path d="M12 7.5v9M14.4 9.6c-.5-.8-1.3-1.1-2.4-1.1-1.4 0-2.4.7-2.4 1.7s1 1.4 2.4 1.7 2.4.8 2.4 1.8-1 1.8-2.4 1.8c-1.2 0-2.1-.4-2.6-1.2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M6 21h12M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.7 7.4c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.6c-.1.2-.2.3 0 .6.4.7 1 1.4 1.6 1.9.7.6 1.3.9 1.9 1.1.2.1.4 0 .5-.1l.7-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4.1.4 0 1.2-.5 1.7-.5.5-1.4.9-2.3.8-1-.1-2.6-.6-4.3-2.1-1.9-1.7-2.8-3.6-3-4.4-.2-.9.1-1.8.4-2.3Z" fill="currentColor"/></svg>',
    tg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 4.3 2.9 11.4c-1 .4-.9 1.5 0 1.8l4.6 1.5 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.4 4.7 3.5c.6.4 1.4.1 1.6-.6L22.8 5.6c.2-.9-.6-1.6-1.4-1.3ZM9.6 14.3l8.2-6.6-6.5 7.6-.3 3.1-1.4-4.1Z" fill="currentColor"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  window.OHA.icons = ICONS;
  window.OHA.ui = UI;

  /* ---------- الترويسة والتذييل ---------- */
  var NAV = [
    ['index.html', 'الرئيسية', 'home'],
    ['services.html', 'الخدمات', 'services'],
    ['process.html', 'آلية العمل والرسوم', 'process'],
    ['about.html', 'عن الدكتور', 'about'],
    ['contact.html', 'تواصل معنا', 'contact']
  ];
  function navLinks() {
    return NAV.map(function (n) {
      return '<a href="' + n[0] + '"' + (page === n[2] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>';
    }).join('');
  }
  var brand = '<a class="brand" href="index.html" aria-label="' + esc(S.siteName) + ' — الصفحة الرئيسية">' + logo('') +
    '<span class="brand-name">' + esc(S.siteName) + '<span class="brand-sub">' + esc(S.tagline) + '</span></span></a>';

  var header =
    '<a class="skip-link" href="#main">تخطَّ إلى المحتوى</a>' +
    '<header class="site-header"><div class="container"><div class="bar glass">' + brand +
    '<nav class="nav" aria-label="القائمة الرئيسية">' + navLinks() + '</nav>' +
    '<a class="btn btn-glass btn-sm header-cta" href="request.html">طلب بحث</a>' +
    '<button class="icon-btn theme-btn" type="button" aria-label="التبديل بين الوضع الليلي والنهاري">' + UI.sun + UI.moon + '</button>' +
    '<button class="icon-btn menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="فتح القائمة">' + UI.menu + '</button>' +
    '</div></div>' +
    '<div class="mobile-menu" id="mobile-menu" hidden><div class="container"><nav class="glass" aria-label="قائمة الهاتف">' + navLinks() +
    '<a href="gallery.html">معرض الوثائق</a><a href="faq.html">الأسئلة الشائعة</a>' +
    '<a class="btn btn-gold" href="request.html">طلب بحث جديد</a><button class="theme-btn2 link-btn" type="button">تبديل الوضع الليلي / النهاري</button><button class="rm-btn link-btn" type="button">تقليل الحركة</button></nav></div></div></header>';

  var phoneText = '<span class="ltr">' + esc(S.phone) + '</span>';
  var footer =
    '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
    '<div>' + brand + '<p class="disclaimer">' + esc(S.siteName) + ' مشروع خدمات بحثية مستقلة يقدمه ' + esc(S.founder) +
    '، ولا يمثل الموقع الرسمي للأرشيف الحكومي في الجمهورية التركية. الوثائق التاريخية أدلة داعمة، ولا تضمن الحصول على الجنسية أو الميراث أو استعادة الأملاك، ويخضع قبولها لتقدير الجهات المختصة.</p></div>' +
    '<div><h4>روابط سريعة</h4><ul>' +
    '<li><a href="genealogy.html">مشجرات الأنساب العثمانية</a></li><li><a href="deeds.html">السندات الخاقانية</a></li>' +
    '<li><a href="identities.html">الهويات العثمانية</a></li><li><a href="firmans.html">الفرمانات العثمانية</a></li>' +
    '<li><a href="process.html">آلية العمل والرسوم</a></li><li><a href="gallery.html">معرض الوثائق</a></li><li><a href="faq.html">الأسئلة الشائعة</a></li><li><a href="request.html">تقديم طلب بحث</a></li></ul></div>' +
    '<div><h4>التواصل</h4><ul>' +
    '<li><a data-wa href="#">واتساب: <span class="ltr">' + esc(S.whatsapp) + '</span></a></li>' +
    (S.phone ? '<li><a href="' + telHref + '">هاتف: ' + phoneText + '</a></li>' : '') +
    (tgLink() ? '<li><a href="' + tgLink() + '" target="_blank" rel="noopener">تيليغرام: <span class="ltr">@' + esc(S.telegramUsername.replace(/^@/, '')) + '</span></a></li>' : '') +
    (S.email ? '<li><a href="mailto:' + esc(S.email) + '"><span class="ltr">' + esc(S.email) + '</span></a></li>' : '') +
    '<li>المكتب: إسطنبول — الوكلاء: بغداد، ميسان</li>' +
    '<li><button class="rm-btn link-btn" type="button">تقليل الحركة</button></li></ul></div>' +
    '</div><div class="copy"><span>© ' + new Date().getFullYear() + ' ' + esc(S.siteName) + ' — ' + esc(S.founder) + '</span><span class="ltr">' + esc(S.founderEn) + '</span><span>' + esc(S.slogan) + '</span>' + (C.reviewLinks ? '<span>للمراجعة فقط: <a href="editor.html">محرر الإعدادات</a> · <a href="admin-preview.html">تصور لوحة الإدارة</a></span>' : '') + '</div></div></footer>';

  var tg = tgLink();
  var dock =
    '<div class="dock" id="contact-dock" role="complementary" aria-label="تواصل مباشر">' +
    (S.whatsapp ? '<a class="dock-item wa" data-wa href="#" target="_blank" rel="noopener" aria-label="محادثة مباشرة عبر واتساب">' + UI.wa + '<span class="tip">واتساب</span></a>' : '') +
    (tg ? '<a class="dock-item tg" href="' + tg + '" target="_blank" rel="noopener" aria-label="محادثة مباشرة عبر تيليغرام">' + UI.tg + '<span class="tip">تيليغرام</span></a>' : '') +
    '</div>';

  var BOTTOM = [
    ['index.html', 'الرئيسية', 'home', UI.home],
    ['services.html', 'الخدمات', 'services', UI.grid],
    ['request.html', 'طلب بحث', 'request', UI.file],
    ['process.html', 'آلية العمل', 'process', UI.steps],
    ['contact.html', 'التواصل', 'contact', UI.chat]
  ];
  var bottomNav = '<nav class="bottom-nav glass" aria-label="التنقل السريع">' + BOTTOM.map(function (b) {
    return '<a href="' + b[0] + '"' + (page === b[2] ? ' aria-current="page"' : '') + (b[2] === 'request' ? ' class="primary"' : '') + '>' + b[3] + '<span>' + b[1] + '</span></a>';
  }).join('') + '</nav>';

  document.body.insertAdjacentHTML('afterbegin', DEFS + header);
  document.body.insertAdjacentHTML('beforeend', footer + dock + bottomNav);
  document.body.insertAdjacentHTML('beforeend', '<div class="scroll-progress" aria-hidden="true"></div>');
  document.querySelectorAll('.glass.spec').forEach(function (g) { g.insertAdjacentHTML('afterbegin', '<span class="spec-hi" aria-hidden="true"></span>'); });

  /* ---------- ربط البيانات ---------- */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = waLink(a.getAttribute('data-wa-msg'));
    a.target = '_blank'; a.rel = 'noopener';
  });
  document.querySelectorAll('[data-tel]').forEach(function (a) { a.href = telHref; });
  document.querySelectorAll('[data-text]').forEach(function (el) {
    var k = el.getAttribute('data-text');
    if (S[k]) el.textContent = S[k];
  });
  document.querySelectorAll('[data-price]').forEach(function (el) {
    var v = S.prices && S.prices[el.getAttribute('data-price')];
    if (v != null) el.textContent = Number(v).toLocaleString('en-US');
  });
  document.querySelectorAll('[data-stat]').forEach(function (el) {
    var v = S.stats && S.stats[el.getAttribute('data-stat')];
    if (v != null) { el.setAttribute('data-target', v); el.textContent = Number(v).toLocaleString('en-US'); }
  });
  if (!S.phone) document.querySelectorAll('[data-phone-only]').forEach(function (el) { el.remove(); });
  document.querySelectorAll('[data-tg-only]').forEach(function (el) {
    if (!tg) { el.remove(); return; }
    var a = el.querySelector('a'); if (a) a.href = tg;
    var t = el.querySelector('.tg-user'); if (t) t.textContent = '@' + String(S.telegramUsername).replace(/^@/, '');
  });
  document.querySelectorAll('[data-icon]').forEach(function (el) {
    var k = el.getAttribute('data-icon');
    el.innerHTML = ICONS[k] || UI[k] || '';
  });
  document.querySelectorAll('[data-logo]').forEach(function (el) {
    el.innerHTML = logo(el.getAttribute('data-logo') === 'anim' && !reduce ? 'logo-anim' : '');
  });
  document.querySelectorAll('[data-logo-stack]').forEach(function (el) {
    var a = reduce ? '' : 'logo-anim';
    el.innerHTML = '<div class="logo-stack">' + logo(a + ' ly-back') + logo(a + ' ly-mid') + logo(a + ' ly-front') + '</div>';
  });

  /* ---------- الوضع الليلي والنهاري ---------- */
  document.querySelectorAll('.theme-btn, .theme-btn2').forEach(function (themeBtn) { themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    var apply = function () { root.setAttribute('data-theme', next); store.set('oha-theme', next); };
    if (!document.startViewTransition || reduce) { apply(); return; }
    var r = themeBtn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--tx', x + 'px'); root.style.setProperty('--ty', y + 'px'); root.style.setProperty('--tr', rad + 'px');
    root.classList.add('theme-vt');
    var vt = document.startViewTransition(apply);
    vt.finished.then(function () { root.classList.remove('theme-vt'); }, function () { root.classList.remove('theme-vt'); });
  }); });

  /* ---------- قائمة الهاتف ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-menu');
  menuBtn.addEventListener('click', function () {
    var open = menu.hidden;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });

  /* ---------- الظهور التدريجي ---------- */
  var revealIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.reveal, .step').forEach(function (el, i) {
    if (!revealIO || reduce) { el.classList.add('in'); return; }
    if (el.classList.contains('reveal')) el.style.transitionDelay = Math.min((i % 4) * 70, 210) + 'ms';
    revealIO.observe(el);
  });

  /* ---------- العدادات المتحركة (مرة واحدة) ---------- */
  var countIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      var el = en.target, target = Number(el.getAttribute('data-target')) || 0, t0 = null, dur = 1700;
      function tick(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = v.toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 }) : null;
  if (countIO && !reduce) document.querySelectorAll('[data-target]').forEach(function (el) { el.textContent = '0'; countIO.observe(el); });

  /* ---------- إضاءة الزجاج والميلان والأزرار المغناطيسية ---------- */
  if (fine && !reduce) {
    if (M.cursorLight !== false) document.addEventListener('pointermove', function (e) {
      var g = e.target.closest && e.target.closest('.glass');
      if (!g) return;
      var r = g.getBoundingClientRect();
      g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      g.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    if (M.tilt !== false) document.querySelectorAll('.tilt').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(900px) rotateX(' + (-y * 7) + 'deg) rotateY(' + (x * 7) + 'deg) translateY(-4px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });

    document.querySelectorAll('.magnetic').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.12) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.18) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });

    var hero = document.querySelector('.hero');
    if (hero && M.parallax !== false) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5).toFixed(3));
        hero.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5).toFixed(3));
      }, { passive: true });
    }
  }

  /* ---------- الخط الزمني ---------- */
  document.querySelectorAll('.step-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var step = btn.closest('.step');
      var open = !step.classList.contains('open');
      step.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  var tl = document.querySelector('.timeline');
  if (tl) {
    var ticking = false;
    var update = function () {
      var r = tl.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(Math.max((vh * 0.7 - r.top) / r.height, 0), 1);
      tl.style.setProperty('--p', reduce ? 1 : p.toFixed(3));
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- الافتتاحية: ختم يُطبع (مرة واحدة في الجلسة) ---------- */
  var startDeal = function () { var f = document.querySelector('[data-fan]'); if (f) f.classList.add('dealt'); };
  if (!reduce && M.intro !== false && !sess.get('oha-intro')) {
    sess.set('oha-intro', '1');
    var ringTxt = esc(S.siteName) + ' ✦ ' + esc(S.founder) + ' ✦ ';
    var intro = document.createElement('div');
    intro.className = 'seal-intro';
    intro.setAttribute('role', 'dialog');
    intro.setAttribute('aria-label', 'مقدمة الموقع');
    intro.innerHTML = '<div class="seal-wrap" aria-hidden="true"><span class="seal-ripple"></span>' +
      '<svg class="seal-svg" viewBox="0 0 200 200"><defs><path id="sealTop" d="M28,100 A72,72 0 0,1 172,100"/><path id="sealBot" d="M19,100 A81,81 0 0,0 181,100"/>' +
      '<radialGradient id="sealG" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#F6E3A1"/><stop offset=".45" stop-color="#D4AF37"/><stop offset="1" stop-color="#8A6420"/></radialGradient></defs>' +
      '<circle cx="100" cy="100" r="96" fill="url(#sealG)"/><circle class="seal-draw" cx="100" cy="100" r="90" fill="none" stroke="#5A3D12" stroke-width="2" pathLength="1"/>' +
      '<circle class="seal-draw d2" cx="100" cy="100" r="60" fill="none" stroke="#5A3D12" stroke-width="1.5" pathLength="1"/>' +
      '<text class="seal-text" font-size="15" fill="#3E2808" text-anchor="middle"><textPath href="#sealTop" startOffset="50%">' + esc(S.siteName) + '</textPath></text>' +
      '<text class="seal-text t2" font-size="13" fill="#3E2808" text-anchor="middle"><textPath href="#sealBot" startOffset="50%">' + esc(S.founder) + '</textPath></text>' +
      '<text class="seal-text t2" x="27" y="105" font-size="11" fill="#5A3D12" text-anchor="middle">✦</text><text class="seal-text t2" x="173" y="105" font-size="11" fill="#5A3D12" text-anchor="middle">✦</text></svg>' +
      '<img class="seal-logo" src="assets/logo.svg" alt=""></div>' +
      '<div class="seal-title"><strong>' + esc(S.siteName) + '</strong><span>' + esc(S.founder) + '</span><small class="ltr">' + esc(S.founderEn) + '</small></div>' +
      '<button class="intro-skip" type="button">تخطَّ المقدمة</button>';
    document.body.appendChild(intro);
    var closed = false;
    var close = function () {
      if (closed) return; closed = true;
      intro.classList.add('done'); startDeal();
      setTimeout(function () { intro.remove(); }, 900);
    };
    intro.querySelector('.intro-skip').addEventListener('click', close);
    setTimeout(close, 4300);
  } else {
    requestAnimationFrame(function () { setTimeout(startDeal, reduce ? 0 : 150); });
  }

  /* ---------- ذرات الغبار الذهبية ---------- */
  var cv = document.getElementById('dust');
  if (cv && !reduce && M.dust !== false && cv.getContext) {
    var ctx = cv.getContext('2d'), parts = [], w = 0, h = 0, running = false, visible = true, raf = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var resize = function () {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, Math.max(28, w / 22)));
      parts = [];
      for (var i = 0; i < n; i++) parts.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + .4, v: Math.random() * .25 + .08, a: Math.random() * Math.PI * 2, s: Math.random() * .02 + .005 });
    };
    var frame = function () {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.v; p.x += Math.sin(p.a) * .15; p.a += p.s;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        ctx.globalAlpha = .35 + Math.sin(p.a * 2) * .3;
        ctx.fillStyle = '#E9CF7A';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    var setRun = function () {
      var should = visible && !document.hidden;
      if (should && !running) { running = true; raf = requestAnimationFrame(frame); }
      if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    resize();
    var dustRO = new ResizeObserver(resize); dustRO.observe(cv);
    var dustIO = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; setRun(); });
    dustIO.observe(cv);
    document.addEventListener('visibilitychange', setRun);
  }

  /* ---------- نموذج طلب البحث ---------- */
  var form = document.getElementById('request-form');
  if (form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll('.form-step'));
    var bars = Array.prototype.slice.call(document.querySelectorAll('.progress li'));
    var cur = 0;

    var params = new URLSearchParams(window.location.search);
    var pre = params.get('service') || (window.location.hash || '').replace('#', '');
    if (pre) { form.querySelectorAll('input[name="service"]').forEach(function (r) { if (r.value === pre) r.checked = true; }); }

    var show = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle('active', k === i); });
      bars.forEach(function (b, k) { b.classList.toggle('done', k < i); b.classList.toggle('current', k === i); });
      cur = i;
      var h = steps[i].querySelector('h2');
      form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (h) setTimeout(function () { h.focus({ preventScroll: true }); }, 50);
    };

    var validate = function (step) {
      var ok = true, first = null, seen = {};
      step.querySelectorAll('input, select, textarea').forEach(function (inp) {
        var field = inp.closest('.field'); if (!field || inp.closest('[hidden]')) return;
        if (inp.type === 'radio') { if (seen[inp.name]) return; seen[inp.name] = 1; }
        var val = inp.value.trim(), valid = true;
        if (inp.required) {
          if (inp.type === 'radio') valid = !!form.querySelector('input[name="' + inp.name + '"]:checked');
          else if (inp.type === 'checkbox') valid = inp.checked;
          else valid = val.length >= 2;
        }
        if (valid && val && inp.type === 'tel') valid = /^\+?[\d\s\-()]{8,20}$/.test(val);
        if (valid && val && inp.type === 'email') valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        field.classList.toggle('invalid', !valid);
        inp.setAttribute('aria-invalid', String(!valid));
        if (!valid) { ok = false; if (!first) first = inp; }
      });
      if (first) first.focus();
      return ok;
    };

    var get = function (name) {
      var el = form.elements[name]; if (!el) return '';
      if (el.length && el[0] && el[0].type === 'radio') {
        var c = form.querySelector('input[name="' + name + '"]:checked');
        return c ? c.getAttribute('data-label') : '';
      }
      if (el.tagName === 'SELECT') return el.options[el.selectedIndex].text;
      return el.value.trim();
    };
    /* خانات خاصة بكل نوع وثيقة */
    var SPEC = {
      genealogy: { title: 'بيانات الجد', note: 'يرجى تزويدنا ببيانات جدّكم المولود بين عامي 1800م و1920م، لضمان دقة البحث في الأرشيف العثماني.', fields: [
        ['x_name', '👤', 'الاسم الثلاثي أو الخماسي', 1, 'مثال: محمد بن علي بن حسن'], ['x_laqab', '🏷️', 'اللقب أو اسم العشيرة'], ['x_birth', '📅', 'تاريخ الميلاد (تقريبي أو دقيق)', 0, 'مثال: 1885 أو حوالي 1880'], ['x_place', '📍', 'مكان الولادة', 0, 'المدينة أو القرية أو اللواء'] ] },
      deed: { title: 'بيانات مالك الأرض أو السند', note: 'يرجى تزويدنا بالبيانات الخاصة بمالك الأرض أو السند، لضمان تنفيذ عملية البحث بدقة.', fields: [
        ['x_name', '👤', 'الاسم الثلاثي', 1], ['x_laqab', '🏷️', 'اللقب أو اسم العشيرة'], ['x_birth', '📅', 'تاريخ الميلاد', 0, 'مثال: 1885 أو حوالي 1880'], ['x_mother', '👩‍👦', 'اسم الأم'], ['x_place', '📍', 'مكان الولادة'] ] },
      firman: { title: 'بيانات شيخ العشيرة', note: 'يرجى تزويدنا بالمعلومات الخاصة بشيخ العشيرة، لتسهيل عملية البحث في الأرشيف العثماني.', fields: [
        ['x_name', '👤', 'الاسم الثلاثي الكامل', 1], ['x_laqab', '🏷️', 'اللقب أو اسم العشيرة'], ['x_from', '📅', 'بداية المشيخة (سنة)', 0, 'مثال: 1870', 'half'], ['x_to', '📅', 'نهاية المشيخة (سنة)', 0, 'مثال: 1895', 'half'], ['x_place', '📍', 'مكان السكن أو مكان الولادة'] ] },
      identity: { title: 'بيانات صاحب الهوية العثمانية', note: 'يرجى تزويدنا بالمعلومات الخاصة بصاحب الهوية العثمانية، لتسهيل عملية البحث في الأرشيف العثماني.', fields: [
        ['x_name', '👤', 'الاسم الثلاثي', 1], ['x_laqab', '🏷️', 'اللقب أو اسم العشيرة'], ['x_birth', '📅', 'تاريخ الميلاد', 0, 'مثال: 1885 أو حوالي 1880'], ['x_mother', '👩‍👦', 'اسم الأم'], ['x_place', '📍', 'مكان الولادة'] ] },
      unsure: { title: 'معلومات عامة', note: 'اكتب ما تعرفه، وسيتواصل معك الدكتور عصام لتحديد نوع الوثيقة المناسبة.', fields: [
        ['x_name', '👤', 'اسم الجد أو صاحب الوثيقة', 0], ['x_laqab', '🏷️', 'اللقب أو اسم العشيرة'], ['x_place', '📍', 'المنطقة التاريخية المرتبطة بالبحث', 0, 'مثل: الولاية أو القضاء أو المدينة'], ['x_period', '📅', 'الفترة الزمنية التقريبية', 0, 'مثال: بين 1880 و1910'] ] }
    };
    var panel = document.getElementById('svc-panel'), kept = {};
    var curSvc = function () { var c = form.querySelector('input[name="service"]:checked'); return c ? c.value : ''; };
    var drawPanel = function () {
      if (!panel) return;
      panel.querySelectorAll('input').forEach(function (i) { kept[i.name] = i.value; });
      var sp = SPEC[curSvc()];
      if (!sp) { panel.hidden = true; panel.innerHTML = ''; return; }
      var html = '<div class="svc-head"><span class="svc-seal" aria-hidden="true">📜</span><div><h3>' + esc(sp.title) + '</h3><p>' + esc(sp.note) + '</p></div></div><div class="svc-grid">';
      html += sp.fields.map(function (f) {
        var id = f[0], v = kept[id] || '';
        return '<div class="field' + (f[5] === 'half' ? ' half' : '') + '"><label for="' + id + '"><span class="fi" aria-hidden="true">' + f[1] + '</span>' + esc(f[2]) + (f[3] ? ' <span class="req">*</span>' : ' <span class="hint">(إن وُجد)</span>') + '</label>' +
          '<input id="' + id + '" name="' + id + '"' + (f[3] ? ' required' : '') + (f[4] ? ' placeholder="' + esc(f[4]) + '"' : '') + ' value="' + esc(v) + '"' + (/_(from|to)$/.test(id) ? ' inputmode="numeric" dir="ltr"' : '') + '>' +
          (f[3] ? '<span class="err">يرجى كتابة ' + esc(f[2]) + '.</span>' : '') + '</div>';
      }).join('') + '</div>';
      panel.innerHTML = html; panel.hidden = false;
      if (!reduce) { panel.classList.remove('enter'); void panel.offsetWidth; panel.classList.add('enter'); }
    };
    form.querySelectorAll('input[name="service"]').forEach(function (r) { r.addEventListener('change', drawPanel); });
    drawPanel();
    var CONTACT = [['fullname', 'الاسم الكامل'], ['country', 'بلد الإقامة'], ['phone', 'رقم الهاتف'], ['contactPref', 'وسيلة التواصل المفضلة'], ['telegram', 'تيليغرام'], ['email', 'البريد الإلكتروني']];
    var groups = function () {
      var sp = SPEC[curSvc()] || { fields: [], title: '' };
      var out = [{ t: 'الطلب', rows: [['📜', 'نوع الخدمة', get('service')]] }];
      var sr = sp.fields.map(function (f) { return [f[1], f[2].replace(/ \(.*\)$/, ''), get(f[0])]; }).filter(function (r) { return r[2]; });
      if (sr.length) out.push({ t: sp.title, rows: sr });
      var d = get('details'); if (d) out[out.length - 1].rows.push(['📝', 'معلومات إضافية', d]);
      out.push({ t: 'بيانات التواصل', rows: CONTACT.map(function (f) { return ['•', f[1], get(f[0])]; }).filter(function (r) { return r[2]; }) });
      return out;
    };
    var buildSummary = function () {
      document.getElementById('summary').innerHTML = groups().map(function (g) {
        return '<div class="sum-group"><h4>' + esc(g.t) + '</h4>' + g.rows.map(function (r) { return '<div><dt>' + esc(r[1]) + '</dt><dd>' + esc(r[2]) + '</dd></div>'; }).join('') + '</div>';
      }).join('');
    };

    form.addEventListener('click', function (e) {
      var nx = e.target.closest('[data-next]'), bk = e.target.closest('[data-back]');
      if (nx) { e.preventDefault(); if (validate(steps[cur])) { if (cur + 1 === steps.length - 1) buildSummary(); show(cur + 1); } }
      if (bk) { e.preventDefault(); show(cur - 1); }
    });
    form.addEventListener('input', function (e) {
      var f = e.target.closest('.field');
      if (f && f.classList.contains('invalid')) { f.classList.remove('invalid'); e.target.removeAttribute('aria-invalid'); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(steps[cur])) return;
      var lines = ['مرحباً دكتور عصام، أرغب في تقديم طلب بحث جديد:'];
      groups().forEach(function (g) { lines.push('', '— ' + g.t + ' —'); g.rows.forEach(function (r) { lines.push(r[0] + ' ' + r[1] + ': ' + r[2]); }); });
      var link = waLink(lines.join('\n'));
      var a = document.getElementById('wa-send-link');
      a.href = link;
      document.getElementById('done-msg').classList.add('show');
      window.location.href = link;
    });
  }

  /* ---------- زر تقليل الحركة ---------- */
  document.querySelectorAll('.rm-btn').forEach(function (b) {
    b.setAttribute('aria-pressed', String(userReduce));
    b.textContent = userReduce ? 'تفعيل الحركة' : 'تقليل الحركة';
    b.addEventListener('click', function () {
      store.set('oha-rm', userReduce ? '0' : '1');
      window.location.reload();
    });
  });

  /* ---------- المكاتب والوكلاء ---------- */
  var SERVICE_NAMES = { deeds: 'خدمة البحث عن السندات الخاقانية', genealogy: 'خدمة البحث عن مشجرات الأنساب العثمانية', identities: 'خدمة البحث عن الهويات العثمانية', firmans: 'خدمة البحث عن الفرمانات العثمانية' };
  var pageService = SERVICE_NAMES[(location.pathname.split('/').pop() || '').replace('.html', '')] || 'خدمات البحث في الوثائق العثمانية';
  document.querySelectorAll('[data-offices]').forEach(function (box) {
    box.innerHTML = S.offices.filter(function (o) { return o.visible !== false; }).map(function (o) {
      var rows = '';
      if (o.manager) rows += '<p class="office-manager">' + esc(o.manager) + '</p>';
      if (o.area) rows += '<p>' + esc(o.area) + '</p>';
      if (o.hours) rows += '<p>' + esc(o.hours) + '</p>';
      var links = '';
      if (o.whatsapp) {
        var msg = 'مرحباً' + (o.greeting ? ' ' + o.greeting : '') + '، تواصلت معكم عن طريق موقع الأرشيف العثماني التركي، وأرغب في الاستفسار عن ' + pageService + '.\n(الموقع - ' + (o.city || '') + ')';
        links += '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/' + digits(o.whatsapp) + '?text=' + encodeURIComponent(msg) + '">' + UI.wa + 'راسل عبر واتساب</a>';
      }
      if (o.telegram) links += '<a class="btn btn-glass btn-sm" target="_blank" rel="noopener" href="https://t.me/' + esc(String(o.telegram).replace(/^@/, '')) + '">تيليغرام</a>';
      if (/^https:\/\//.test(o.mapUrl || '')) links += '<a class="btn btn-glass btn-sm" target="_blank" rel="noopener" href="' + esc(o.mapUrl) + '">الموقع على الخريطة</a>';
      var phoneTxt = o.phone ? '<p class="office-phone">الهاتف: <span class="ltr">' + esc(o.phone) + '</span></p>' : '';
      return '<div class="office glass reveal in"><div class="pin">' + UI.pin + '</div><span class="country">' + esc(o.country) + '</span><h3>' + esc(o.label) + ' في ' + esc(o.city) + '</h3>' + rows +
        (links ? '<div class="office-links">' + links + '</div>' : '<p>للتواصل مع ' + (o.type === 'agent' ? 'الوكيل' : 'المكتب') + ' عبر الأرقام الرئيسية</p>') + phoneTxt + '</div>';
    }).join('');
  });

  /* ---------- معرض الوثائق ---------- */
  var TYPES = { genealogy: 'مشجرات الأنساب', deed: 'السندات الخاقانية', identity: 'الهويات العثمانية', firman: 'الفرمانات' };
  function docArt(item, i) {
    // رسم توضيحي لمخطوطة — ليس وثيقة أصلية
    var lines = '';
    for (var k = 0; k < 9; k++) {
      var w = 150 - ((k * 37 + i * 13) % 60);
      lines += '<path d="M' + (200 - w / 2 - 10) + ' ' + (86 + k * 18) + 'q' + (w / 4) + ' -4 ' + (w / 2) + ' 0t' + (w / 2) + ' 0" stroke="#5A3D12" stroke-opacity=".38" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    }
    var seal = item.type === 'firman'
      ? '<path d="M200 40c-24 0-36 14-36 22 0 10 14 14 36 14s36-4 36-14c0-8-12-22-36-22z" fill="none" stroke="#8A6420" stroke-width="2.4"/><path d="M180 62c10-14 30-14 40 0" stroke="#8A6420" stroke-width="2" fill="none"/>'
      : '<circle cx="' + (item.type === 'deed' ? 300 : 110) + '" cy="262" r="22" fill="none" stroke="#7A2E1C" stroke-opacity=".55" stroke-width="2.5"/><circle cx="' + (item.type === 'deed' ? 300 : 110) + '" cy="262" r="15" fill="none" stroke="#7A2E1C" stroke-opacity=".45" stroke-width="1.5"/>';
    var tree = item.type === 'genealogy' ? '<g stroke="#5A3D12" stroke-opacity=".45" stroke-width="2" fill="none"><path d="M200 280V150M200 220l-60-40M200 220l60-40M200 180l-36-30M200 180l36-30"/></g><g fill="#5A3D12" fill-opacity=".4"><circle cx="140" cy="180" r="9"/><circle cx="260" cy="180" r="9"/><circle cx="164" cy="150" r="8"/><circle cx="236" cy="150" r="8"/><circle cx="200" cy="140" r="9"/><circle cx="200" cy="284" r="10"/></g>' : lines;
    var frame = item.type === 'identity' ? '<rect x="70" y="70" width="80" height="96" rx="4" fill="none" stroke="#5A3D12" stroke-opacity=".35" stroke-width="2"/>' : '';
    return '<svg viewBox="0 0 400 320" class="doc-art" aria-hidden="true"><defs><radialGradient id="pg' + i + '" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#F4E4BE"/><stop offset=".75" stop-color="#E0C68E"/><stop offset="1" stop-color="#B8925A"/></radialGradient></defs>' +
      '<rect x="20" y="16" width="360" height="290" rx="6" fill="url(#pg' + i + ')"/><rect x="34" y="30" width="332" height="262" fill="none" stroke="#8A6420" stroke-opacity=".5" stroke-width="1.5"/>' + seal + frame + tree + '</svg>';
  }
  var gals = Array.prototype.slice.call(document.querySelectorAll('[data-gallery]'));
  var gal = gals[0];
  var renderGal = function (g) {
    var limit = Number(g.getAttribute('data-limit')) || 0;
    var onlyType = g.getAttribute('data-type');
    var pool = S.gallery.filter(function (it) { return (!onlyType || it.type === onlyType) && (!g.hasAttribute('data-featured') || it.featured); });
    var list = pool.slice(0, limit || undefined);
    g.innerHTML = list.map(function (it, i) {
      var img = /^[\w\-\/.]+\.(webp|jpg|jpeg|png|avif)$/i.test(it.image || '') ? '<img src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async">' : docArt(it, i);
      return '<button type="button" class="doc-card glass" data-type="' + esc(it.type) + '" data-index="' + i + '">' +
        '<span class="vitrine">' + img + (it.illustrative ? '<span class="illus">صورة توضيحية</span>' : '') + '</span>' +
        '<span class="doc-meta"><span class="doc-type">' + esc(TYPES[it.type] || '') + '</span><strong>' + esc(it.title) + '</strong>' + (it.period ? '<span class="doc-period ltr">' + esc(it.period) + '</span>' : '') + '</span></button>';
    }).join('');
    g._items = list;
    document.querySelectorAll('[data-count="' + (onlyType || 'all') + '"]').forEach(function (c) { c.textContent = list.length; });
  };
  gals.forEach(renderGal);
  var chipBar = document.querySelector('.shelf-chips');
  if (chipBar && 'IntersectionObserver' in window) {
    var chipLinks = chipBar.querySelectorAll('a');
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        chipLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          if (on) { a.setAttribute('aria-current', 'true'); if (chipBar.scrollWidth > chipBar.clientWidth) chipBar.scrollLeft = a.offsetLeft - (chipBar.clientWidth - a.offsetWidth) / 2; }
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.shelf[id]').forEach(function (s) { spy.observe(s); });
  }
  if (gal) {
    var items = gal._items;
    // العارض: تكبير وتصغير وسحب وملء الشاشة
    var viewer = document.getElementById('viewer');
    if (viewer) {
      var stage = viewer.querySelector('.viewer-stage'), canvasEl = viewer.querySelector('.viewer-canvas');
      var ambient = document.createElement('div'); ambient.className = 'viewer-ambient'; ambient.setAttribute('aria-hidden', 'true');
      viewer.insertBefore(ambient, viewer.firstChild);
      var canVT = !!document.startViewTransition && !reduce, vtCard = null;
      var scale = 1, tx = 0, ty = 0, lastFocus = null, pointers = {}, startDist = 0, startScale = 1, drag = null;
      var apply = function () { canvasEl.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')'; viewer.querySelector('.zoom-val').textContent = Math.round(scale * 100) + '%'; };
      var zoom = function (f) { scale = Math.min(5, Math.max(1, scale * f)); if (scale === 1) { tx = 0; ty = 0; } apply(); };
      var openViewer = function (i, g) {
        g = g || gal; items = g._items;
        var it = items[i]; lastFocus = document.activeElement;
        var full = /^[\w\-\/.]+\.(webp|jpg|jpeg|png|avif)$/i.test(it.full || '') ? it.full : '';
        if (full) canvasEl.innerHTML = '<img src="' + esc(full) + '" alt="' + esc(it.title) + '">';
        else canvasEl.innerHTML = g.querySelectorAll('.vitrine')[i].innerHTML;
        canvasEl.querySelectorAll('.illus').forEach(function (x) { x.remove(); });
        viewer.querySelector('.viewer-title').textContent = it.title;
        viewer.querySelector('.viewer-type').textContent = TYPES[it.type] || '';
        viewer.querySelector('.viewer-period').textContent = it.period;
        viewer.querySelector('.viewer-desc').textContent = it.description;
        viewer.querySelector('.viewer-illus').hidden = !it.illustrative;
        scale = 1; tx = 0; ty = 0; apply();
        ambient.style.backgroundImage = full ? 'url("' + full + '")' : 'none';
        var cardImg = g.querySelectorAll('.vitrine img')[i];
        var show = function () {
          viewer.hidden = false; document.body.style.overflow = 'hidden';
          viewer.classList.add('show', 'instant'); viewer.querySelector('.v-close').focus();
        };
        var bigImg = canvasEl.querySelector('img');
        if (canVT && cardImg && bigImg && !bigImg.complete) {
          var done = false, go = function () { if (done) return; done = true; startVT(); };
          bigImg.addEventListener('load', go, { once: true }); setTimeout(go, 350);
          return;
        }
        startVT();
        function startVT() {
        if (canVT && cardImg) {
          vtCard = cardImg; cardImg.style.viewTransitionName = 'doc-zoom';
          var vt = document.startViewTransition(function () {
            cardImg.style.viewTransitionName = '';
            var big = canvasEl.querySelector('img'); if (big) big.style.viewTransitionName = 'doc-zoom';
            show();
          });
          vt.finished.then(function () { var big = canvasEl.querySelector('img'); if (big) big.style.viewTransitionName = ''; viewer.classList.remove('instant'); });
        } else {
          vtCard = null;
          viewer.hidden = false; document.body.style.overflow = 'hidden';
          requestAnimationFrame(function () { viewer.classList.add('show'); viewer.querySelector('.v-close').focus(); });
        }
        }
      };
      var closeViewer = function () {
        var big = canvasEl.querySelector('img');
        if (canVT && vtCard && big && scale === 1 && !document.fullscreenElement) {
          var card = vtCard; vtCard = null;
          big.style.viewTransitionName = 'doc-zoom';
          var vt = document.startViewTransition(function () {
            big.style.viewTransitionName = '';
            viewer.classList.add('instant'); viewer.classList.remove('show'); viewer.hidden = true; document.body.style.overflow = '';
            card.style.viewTransitionName = 'doc-zoom';
          });
          vt.finished.then(function () { card.style.viewTransitionName = ''; viewer.classList.remove('instant'); });
          if (lastFocus) lastFocus.focus();
          return;
        }
        viewer.classList.remove('show'); document.body.style.overflow = '';
        setTimeout(function () { viewer.hidden = true; }, reduce ? 0 : 300);
        if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
        if (lastFocus) lastFocus.focus();
      };
      gals.forEach(function (g) { g.addEventListener('click', function (e) { var c = e.target.closest('.doc-card'); if (c) openViewer(Number(c.getAttribute('data-index')), g); }); });
      viewer.querySelector('.v-close').addEventListener('click', closeViewer);
      viewer.querySelector('.v-in').addEventListener('click', function () { zoom(1.4); });
      viewer.querySelector('.v-out').addEventListener('click', function () { zoom(1 / 1.4); });
      viewer.querySelector('.v-reset').addEventListener('click', function () { scale = 1; tx = 0; ty = 0; apply(); });
      viewer.querySelector('.v-full').addEventListener('click', function () {
        try { if (!document.fullscreenElement) viewer.requestFullscreen().catch(function () {}); else document.exitFullscreen(); } catch (er) {}
      });
      viewer.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeViewer();
        if (e.key === '+' || e.key === '=') zoom(1.25);
        if (e.key === '-') zoom(0.8);
        if (e.key === 'Tab') {
          var f = viewer.querySelectorAll('button'); var a = f[0], z = f[f.length - 1];
          if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
          else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
        }
      });
      stage.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 0.89); }, { passive: false });
      stage.addEventListener('pointerdown', function (e) {
        stage.setPointerCapture(e.pointerId); pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        var ids = Object.keys(pointers);
        if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; startDist = Math.hypot(a.x - b.x, a.y - b.y); startScale = scale; drag = null; }
        else drag = { x: e.clientX - tx, y: e.clientY - ty };
      });
      stage.addEventListener('pointermove', function (e) {
        if (!pointers[e.pointerId]) return;
        pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        var ids = Object.keys(pointers);
        if (ids.length === 2 && startDist) { var a = pointers[ids[0]], b = pointers[ids[1]]; scale = Math.min(5, Math.max(1, startScale * Math.hypot(a.x - b.x, a.y - b.y) / startDist)); apply(); }
        else if (drag && scale > 1) { tx = e.clientX - drag.x; ty = e.clientY - drag.y; apply(); }
      });
      var up = function (e) { delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) startDist = 0; if (!Object.keys(pointers).length) drag = null; };
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      stage.addEventListener('dblclick', function () { if (scale > 1) { scale = 1; tx = 0; ty = 0; apply(); } else zoom(2); });
    }
  }

  /* ---------- شجرة الأنساب التفاعلية ---------- */
  var treeBox = document.querySelector('[data-tree]');
  if (treeBox) {
    var svg = treeBox.querySelector('svg.tree-svg'), info = treeBox.querySelector('.tree-info');
    var tScale = 1;
    var setT = function () { svg.style.transform = 'scale(' + tScale + ')'; };
    treeBox.querySelector('.t-in').addEventListener('click', function () { tScale = Math.min(2.2, tScale + 0.2); setT(); });
    treeBox.querySelector('.t-out').addEventListener('click', function () { tScale = Math.max(0.8, tScale - 0.2); setT(); });
    treeBox.querySelector('.t-reset').addEventListener('click', function () {
      tScale = 1; setT(); treeBox.querySelectorAll('.t-node').forEach(function (n) { n.classList.remove('active'); n.setAttribute('aria-pressed', 'false'); });
      info.innerHTML = info.getAttribute('data-default');
    });
    info.setAttribute('data-default', info.innerHTML);
    var pick = function (n) {
      treeBox.querySelectorAll('.t-node').forEach(function (x) { x.classList.toggle('active', x === n); x.setAttribute('aria-pressed', String(x === n)); });
      info.innerHTML = '<strong>' + esc(n.getAttribute('data-name')) + '</strong><span>' + esc(n.getAttribute('data-gen')) + '</span><p>' + esc(n.getAttribute('data-note')) + '</p>';
    };
    treeBox.querySelectorAll('.t-node').forEach(function (n) {
      n.addEventListener('click', function () { pick(n); });
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n); } });
    });
    if ('IntersectionObserver' in window && !reduce) {
      var treeIO = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { treeBox.classList.add('grow'); treeIO.disconnect(); } }, { threshold: 0.3 });
      treeIO.observe(treeBox);
    } else treeBox.classList.add('grow');
  }

  /* ---------- الشعار ثلاثي الطبقات في الواجهة ---------- */
  var stack = document.querySelector('.logo-stack');
  if (stack && fine && !reduce && M.parallax !== false) {
    var heroEl = document.querySelector('.hero');
    heroEl.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth, y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      stack.style.transform = 'rotateY(' + (x * 22) + 'deg) rotateX(' + (-y * 18) + 'deg)';
    });
    heroEl.addEventListener('pointerleave', function () { stack.style.transform = ''; });
  }

  /* ---------- عرض الخدمات بتبويبات ---------- */
  document.querySelectorAll('[data-showcase]').forEach(function (sc) {
    var tabs = Array.prototype.slice.call(sc.querySelectorAll('.sc-tab'));
    var panels = Array.prototype.slice.call(sc.querySelectorAll('.sc-panel'));
    var pill = sc.querySelector('.sc-pill'), list = sc.querySelector('.sc-tabs');
    var place = function (t) {
      if (!pill) return;
      pill.style.top = t.offsetTop + 'px'; pill.style.height = t.offsetHeight + 'px';
      if (window.innerWidth <= 900) { pill.style.left = t.offsetLeft + 'px'; pill.style.width = t.offsetWidth + 'px'; }
      else { pill.style.left = ''; pill.style.width = ''; }
    };
    var sel = function (i, focus) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) {
        p.hidden = k !== i;
        if (k === i && !reduce) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); var ic = p.querySelector('.s-icon'); if (ic) { ic.classList.remove('play'); void ic.offsetWidth; ic.classList.add('play'); } }
      });
      place(tabs[i]);
      if (window.innerWidth <= 900) hCenter(tabs[i]);
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(i); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 }[e.key];
        if (n) { e.preventDefault(); sel((i + n + tabs.length) % tabs.length, true); }
      });
    });
    window.addEventListener('resize', function () { place(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0]); });
    sel(0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0]); });
  });

  /* ---------- خطوات العمل التفاعلية ---------- */
  document.querySelectorAll('[data-stepper]').forEach(function (st) {
    var dots = Array.prototype.slice.call(st.querySelectorAll('.st-dot'));
    var panels = Array.prototype.slice.call(st.querySelectorAll('.st-panel'));
    var prev = st.querySelector('.st-prev'), next = st.querySelector('.st-next'), cur = 0;
    var sel = function (i, focus) {
      cur = i;
      dots.forEach(function (d, k) { d.setAttribute('aria-selected', String(k === i)); d.tabIndex = k === i ? 0 : -1; d.classList.toggle('done', k < i); });
      panels.forEach(function (p, k) { p.hidden = k !== i; if (k === i && !reduce) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); } });
      st.style.setProperty('--sp', (i / (dots.length - 1)).toFixed(3));
      prev.disabled = i === 0; next.disabled = i === dots.length - 1;
      hCenter(dots[i]);
      if (focus) dots[i].focus();
    };
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { sel(i); });
      d.addEventListener('keydown', function (e) {
        var n = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
        if (n) { e.preventDefault(); sel(Math.min(dots.length - 1, Math.max(0, i + n)), true); }
      });
    });
    prev.addEventListener('click', function () { if (cur > 0) sel(cur - 1); });
    next.addEventListener('click', function () { if (cur < dots.length - 1) sel(cur + 1); });
    sel(0);
  });

  /* ---------- الشرائح الأفقية ---------- */
  document.querySelectorAll('[data-rail]').forEach(function (wrap) {
    var rail = wrap.querySelector('.rail'), dotsBox = wrap.querySelector('.rail-dots');
    var items = function () { return Array.prototype.slice.call(rail.children).filter(function (c) { return !c.hidden; }); };
    var build = function () { if (dotsBox) dotsBox.innerHTML = items().map(function () { return '<i></i>'; }).join(''); mark(); };
    var mark = function () {
      if (!dotsBox) return;
      var r = rail.getBoundingClientRect(), best = 0, bd = 1e9;
      items().forEach(function (c, i) { var d = Math.abs(c.getBoundingClientRect().right - r.right); if (d < bd) { bd = d; best = i; } });
      Array.prototype.forEach.call(dotsBox.children, function (dot, i) { dot.classList.toggle('on', i === best); });
    };
    var go = function (dir) {
      var first = items()[0]; if (!first) return;
      var w = first.getBoundingClientRect().width + 16;
      rail.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    var pv = wrap.querySelector('.r-prev'), nx = wrap.querySelector('.r-next');
    if (pv) pv.addEventListener('click', function () { go(1); });
    if (nx) nx.addEventListener('click', function () { go(-1); });
    rail.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
    var t = 0; rail.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(mark, 80); }, { passive: true });
    wrap._rebuild = function () { build(); };
    setTimeout(build, 0);
  });

  /* ---------- الفصول بتبويبات في الصفحات الداخلية ---------- */
  document.querySelectorAll('[data-chapters]').forEach(function (box, bi) {
    var cards = Array.prototype.slice.call(box.children).filter(function (c) { return c.classList.contains('prose-card'); });
    if (cards.length < 3) return;
    box.classList.add('chaptered');
    var nav = document.createElement('div');
    nav.className = 'chap-nav glass'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'فصول الصفحة');
    var btns = cards.map(function (c, i) {
      var h = c.querySelector('h2'), b = document.createElement('button');
      var id = 'chp' + bi + '-' + i;
      b.type = 'button'; b.id = id + 't'; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', id);
      b.textContent = (h && (h.getAttribute('data-short') || h.textContent)) || ('الفصل ' + (i + 1));
      c.id = id; c.setAttribute('role', 'tabpanel'); c.setAttribute('aria-labelledby', id + 't'); c.classList.remove('reveal'); c.classList.add('in');
      var foot = document.createElement('div'); foot.className = 'chap-foot';
      var label = function (k) { var hh = cards[k].querySelector('h2'); return (hh && (hh.getAttribute('data-short') || hh.textContent)) || ''; };
      foot.innerHTML = (i > 0 ? '<button type="button" class="btn btn-glass btn-sm" data-go="' + (i - 1) + '">السابق: ' + esc(label(i - 1)) + '</button>' : '<span></span>') +
        '<span class="chap-count">' + (i + 1) + ' / ' + cards.length + '</span>' +
        (i < cards.length - 1 ? '<button type="button" class="btn btn-gold btn-sm" data-go="' + (i + 1) + '">التالي: ' + esc(label(i + 1)) + '</button>' : '<a class="btn btn-gold btn-sm" href="request.html">اطلب البحث الآن</a>');
      c.appendChild(foot);
      nav.appendChild(b);
      return b;
    });
    box.insertBefore(nav, box.firstChild);
    var sel = function (i, scroll, focus) {
      btns.forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      cards.forEach(function (c, k) { c.hidden = k !== i; });
      if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = btns[i].offsetLeft - (nav.clientWidth - btns[i].offsetWidth) / 2;
      if (scroll) { var y = nav.getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > y) window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }
      if (focus) btns[i].focus();
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(i, true); });
      b.addEventListener('keydown', function (e) {
        var n = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
        if (n) { e.preventDefault(); sel((i + n + btns.length) % btns.length, false, true); }
      });
    });
    box.addEventListener('click', function (e) { var g = e.target.closest('[data-go]'); if (g) sel(Number(g.getAttribute('data-go')), true); });
    sel(0);
  });
  /* خزائن الوثائق: ميلان خفيف مع الماوس */
  var fan = document.querySelector('[data-fan]');
  if (fan && fine && !reduce) {
    var hero = fan.closest('.hero') || document.body, raf = 0;
    hero.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; var r = fan.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        fan.style.setProperty('--ry', (dx * 14).toFixed(2) + 'deg'); fan.style.setProperty('--rx', (-dy * 10).toFixed(2) + 'deg');
      });
    });
    hero.addEventListener('pointerleave', function () { fan.style.setProperty('--ry', '0deg'); fan.style.setProperty('--rx', '0deg'); });
  }
  /* هيدر مضغوط عند التمرير */
  var hdr = document.querySelector('.site-header');
  if (hdr) { var onS = function () { hdr.classList.toggle('compact', window.scrollY > 40); }; window.addEventListener('scroll', onS, { passive: true }); onS(); }

  /* عدّاد الأرقام عند ظهورها */
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, to = Number(el.getAttribute('data-target') || String(el.textContent).replace(/[^\d]/g, '')) || 0;
        if (reduce || !to) return;
        var t0 = performance.now(), dur = 1600;
        var step = function (t) { var p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = v.toLocaleString('en-US'); if (p < 1) requestAnimationFrame(step); };
        el.textContent = '0'; requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    document.querySelectorAll('[data-stat]').forEach(function (el) { cio.observe(el); });
  }
  /* خط المراحل يتوهج مع التمرير */
  var stp = document.querySelector('[data-stepper]');
  if (stp && !reduce) {
    var track = stp.querySelector('.st-track'), sdots = stp.querySelectorAll('.st-dot');
    if (track) {
      var glow = document.createElement('span'); glow.className = 'st-glow'; glow.setAttribute('aria-hidden', 'true'); track.appendChild(glow);
      var tick = 0;
      var upd = function () {
        tick = 0; var r = stp.getBoundingClientRect(), vh = window.innerHeight;
        var p = Math.max(0, Math.min(1, (vh * .85 - r.top) / (r.height + vh * .35)));
        stp.style.setProperty('--scp', p.toFixed(3));
        sdots.forEach(function (d, i) { d.classList.toggle('lit', p >= i / (sdots.length - 1) - .001); });
      };
      window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true }); upd();
    }
  }
  /* الوثائق تنفرد عند ظهورها */
  if ('IntersectionObserver' in window && !reduce) {
    var uio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('unfolded'); uio.unobserve(e.target); } }); }, { threshold: .35 });
    document.querySelectorAll('.doc-card').forEach(function (c) { c.classList.add('fold'); uio.observe(c); });
  }
  /* تنبيه خفيف لزر واتساب مرة واحدة */
  if (!reduce && !sess.get('oha-nudge')) setTimeout(function () {
    var w = document.querySelector('.dock-item.wa, .dock-toggle'); if (!w) return;
    sess.set('oha-nudge', '1'); w.classList.add('nudge'); setTimeout(function () { w.classList.remove('nudge'); }, 2200);
  }, 10000);
  /* تلميح للزائر الجديد بوجود وضعين */
  if (!store.get('oha-theme') && !store.get('oha-hint')) setTimeout(function () {
    var btn = Array.prototype.slice.call(document.querySelectorAll('.site-header .theme-btn, .site-header .menu-btn, .site-header .nav-toggle, .site-header [aria-controls]')).filter(function (b) { return b.offsetParent; })[0];
    if (!btn) return;
    store.set('oha-hint', '1');
    var isTheme = btn.classList.contains('theme-btn');
    var h = document.createElement('div'); h.className = 'mode-hint'; h.setAttribute('role', 'status');
    h.innerHTML = '<span>' + (isTheme ? '☀ ☾ يمكنك التبديل بين الوضع الداكن والفاتح من هنا' : '☀ ☾ الوضع الفاتح والداكن موجود في القائمة') + '</span><button type="button" aria-label="إغلاق">✕</button>';
    document.body.appendChild(h);
    var r = btn.getBoundingClientRect();
    var left = Math.max(10, Math.min(r.left + r.width / 2 - h.offsetWidth + 26, innerWidth - h.offsetWidth - 10));
    h.style.left = left + 'px'; h.style.top = (r.bottom + 12) + 'px';
    h.style.setProperty('--ax', Math.max(12, left + h.offsetWidth - (r.left + r.width / 2) - 6) + 'px');
    requestAnimationFrame(function () { h.classList.add('show'); });
    if (isTheme && !reduce) btn.classList.add('glow');
    var gone = function () { h.classList.remove('show'); btn.classList.remove('glow'); setTimeout(function () { h.remove(); }, 500); };
    h.querySelector('button').addEventListener('click', gone); btn.addEventListener('click', gone, { once: true });
    setTimeout(gone, 6500);
  }, 7500);
  /* زر «شاهد نماذج هذه الخدمة»: يعرض وثائق الخدمة في معرض الرئيسية */
  var homeGal = document.querySelector('#gallery [data-gallery]'), galBar = document.querySelector('.gal-filter');
  if (homeGal && galBar) document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-show-type]'); if (!b) return;
    e.preventDefault();
    var t = b.getAttribute('data-show-type');
    if (t) { homeGal.setAttribute('data-type', t); homeGal.removeAttribute('data-featured'); }
    else { homeGal.removeAttribute('data-type'); homeGal.setAttribute('data-featured', ''); }
    renderGal(homeGal);
    homeGal.querySelectorAll('.doc-card').forEach(function (c) { c.classList.add('unfolded'); });
    homeGal.scrollLeft = 0;
    var w = homeGal.closest('[data-rail]'); if (w && w._rebuild) w._rebuild();
    galBar.hidden = !t; if (t) galBar.querySelector('b').textContent = TYPES[t] || '';
    var sec = document.getElementById('gallery');
    if (t && sec) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (!reduce) { homeGal.classList.remove('swap'); void homeGal.offsetWidth; homeGal.classList.add('swap'); }
  });
  } /* نهاية boot */

})();

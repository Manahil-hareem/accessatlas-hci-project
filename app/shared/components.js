/* AccessAtlas Mobile Companion — Shared Chrome, Modals, Quick Audit & Inline SVG Icons
 * Strictly relative ./ paths, 44px+ touch targets, zero native dialogs, zero demo data.
 */
(function () {
  'use strict';

  const ICON_PATHS = {
    atlas: '<circle cx="12" cy="12" r="9"></circle><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"></path><line x1="7" y1="12" x2="17" y2="12"></line>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
    contrast: '<circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"></path>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>',
    sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"></path>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>',
    paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line>',
    check: '<polyline points="20 6 9 17 4 12"></polyline>',
    checkCircle: '<circle cx="12" cy="12" r="9"></circle><path d="m9 12 2 2 4-4"></path>',
    alertCircle: '<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>',
    alertTriangle: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>',
    clock: '<circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline>',
    x: '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>',
    chevronRight: '<polyline points="9 18 15 12 9 6"></polyline>',
    chevronDown: '<polyline points="6 9 12 15 18 9"></polyline>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>',
    undo: '<path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path>',
    trash: '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>',
    sparkles: '<path d="m12 3-1.9 5.8L4 11l6.1 2.2L12 19l1.9-5.8L20 11l-6.1-2.2Z"></path>',
    info: '<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>',
    search: '<circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.65" y2="16.65"></line>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>',
    refresh: '<polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>',
    eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"></path><circle cx="12" cy="12" r="3"></circle>',
    keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"></rect><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 13h.01M11 13h.01M15 13h.01M8 16h8"></path>',
    shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path><path d="m9 12 2 2 4-4"></path>',
    code: '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>',
    logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line>',
    barChart: '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>'
  };

  function toCamel(name) {
    return String(name || '').replace(/-([a-z])/g, function (_m, c) { return c.toUpperCase(); });
  }

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name, opts) {
    const o = opts || {};
    const size = Number(o.size) || 18;
    const sw = Number(o.strokeWidth) || 1.9;
    const key = ICON_PATHS[name] ? name : toCamel(name);
    const body = ICON_PATHS[key] || ICON_PATHS.info;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  function renderLockPill(label) {
    return `<span class="lock-pill">${icon('lock', { size: 12, strokeWidth: 2 })}${escapeHtml(label || 'Sign in')}</span>`;
  }

  function renderSeverityBadge(severity) {
    const s = String(severity || '').toLowerCase();
    if (s === 'critical') return `<span class="badge badge-critical">${icon('alert-circle', { size: 12, strokeWidth: 2 })}Critical</span>`;
    if (s === 'serious' || s === 'warning') return `<span class="badge badge-warning">${icon('alert-triangle', { size: 12, strokeWidth: 2 })}${escapeHtml(severity || 'Serious')}</span>`;
    if (s === 'completed' || s === 'resolved') return `<span class="badge badge-success">${icon('check-circle', { size: 12, strokeWidth: 2 })}${escapeHtml(severity)}</span>`;
    return `<span class="badge badge-neutral">${icon('info', { size: 12, strokeWidth: 2 })}${escapeHtml(severity || 'Info')}</span>`;
  }

  function renderWcagBadge(wcag) {
    return `<span class="badge badge-primary">${icon('shield-check', { size: 11, strokeWidth: 2 })}${escapeHtml(wcag || 'WCAG 2.2')}</span>`;
  }

  function formatNumber(n) {
    const num = Number(n);
    return Number.isFinite(num) ? num.toLocaleString('en-US') : '0';
  }

  function formatShortDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function splitUrl(rawUrl) {
    try {
      const p = new URL(rawUrl);
      return { domain: p.host, path: p.pathname + p.search || '/' };
    } catch (_e) {
      return { domain: String(rawUrl || ''), path: '' };
    }
  }

  function getCategoryLabel(id) {
    const list = (window.ACCESSATLAS_DATA && window.ACCESSATLAS_DATA.CATEGORIES) || [];
    const hit = list.find(function (c) { return c.id === id; });
    return hit ? hit.label : id;
  }

  /* Toasts (role="status" + optional 6s Undo) */
  function getToastStack() {
    let el = document.getElementById('aa-toast-stack');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aa-toast-stack';
      el.className = 'toast-stack';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(options) {
    const o = typeof options === 'string' ? { message: options } : options || {};
    const stack = getToastStack();
    const toast = document.createElement('div');
    toast.className = `toast${o.variant ? ` is-${o.variant}` : ''}`;

    const text = document.createElement('span');
    text.className = 'grow';
    text.textContent = o.message || '';
    toast.appendChild(text);

    if (typeof o.onUndo === 'function') {
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'btn btn-header';
      undoBtn.innerHTML = `${icon('undo', { size: 14 })} ${escapeHtml(o.undoLabel || 'Undo')}`;
      undoBtn.addEventListener('click', function () {
        o.onUndo();
        toast.remove();
      });
      toast.appendChild(undoBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-ghost btn-icon';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.innerHTML = icon('x', { size: 16 });
    closeBtn.addEventListener('click', function () { toast.remove(); });
    toast.appendChild(closeBtn);

    stack.appendChild(toast);
    window.setTimeout(function () { if (toast.parentNode) toast.remove(); }, Number(o.duration) || 5000);
  }

  function announce(msg) {
    let r = document.getElementById('aa-live-region');
    if (!r) {
      r = document.createElement('div');
      r.id = 'aa-live-region';
      r.className = 'sr-only';
      r.setAttribute('aria-live', 'polite');
      document.body.appendChild(r);
    }
    r.textContent = '';
    window.requestAnimationFrame(function () { r.textContent = String(msg || ''); });
  }

  function fallbackCopy(val) {
    const area = document.createElement('textarea');
    area.value = val;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    try { document.execCommand('copy'); } catch (_err) { /* ignore */ }
    area.remove();
  }

  function copyText(val, label) {
    const str = String(val || '');
    const done = function () { showToast({ message: label || 'Copied to clipboard.', variant: 'success', duration: 2800 }); };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        return Promise.resolve(navigator.clipboard.writeText(str)).then(done).catch(function () {
          fallbackCopy(str);
          done();
        });
      } catch (_err) {
        fallbackCopy(str);
        done();
        return Promise.resolve();
      }
    }
    fallbackCopy(str);
    done();
    return Promise.resolve();
  }

  /* Accessible Modals (Focus Trap, Escape Close, Focus Return) */
  let modalCleanup = null;

  function closeActiveModal() {
    if (typeof modalCleanup === 'function') {
      const fn = modalCleanup;
      modalCleanup = null;
      fn();
    }
  }

  function getFocusable(root) {
    return Array.from(root.querySelectorAll('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return el.offsetParent !== null; });
  }

  function openModal(cfg) {
    closeActiveModal();
    const prevFocus = document.activeElement;
    const titleId = `aa-m-t-${Date.now()}`;
    const descId = `aa-m-d-${Date.now()}`;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    const dialog = document.createElement('div');
    dialog.className = 'modal';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', titleId);
    dialog.setAttribute('aria-describedby', descId);

    dialog.innerHTML =
      `<div class="row-between" style="align-items:flex-start;">` +
      `<div class="stack-sm grow" style="gap:2px;">` +
      (cfg.eyebrow ? `<span class="eyebrow">${escapeHtml(cfg.eyebrow)}</span>` : '') +
      `<h2 class="section-title" id="${titleId}">${escapeHtml(cfg.title || 'Dialog')}</h2>` +
      `</div>` +
      `<button type="button" class="btn btn-ghost btn-icon" data-modal-close aria-label="Close dialog">${icon('x', { size: 18 })}</button>` +
      `</div>` +
      `<div id="${descId}" class="stack-sm text-sm text-muted">${cfg.bodyHtml || ''}</div>` +
      `<div class="stack-sm" style="padding-top:var(--sp-3);border-top:1px solid var(--border);">${cfg.footerHtml || ''}</div>`;

    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    const onKey = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeActiveModal(); return; }
      if (e.key === 'Tab') {
        const list = getFocusable(dialog);
        if (!list.length) return;
        if (e.shiftKey && document.activeElement === list[0]) { e.preventDefault(); list[list.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === list[list.length - 1]) { e.preventDefault(); list[0].focus(); }
      }
    };
    const onBg = function (e) { if (e.target === backdrop) closeActiveModal(); };

    dialog.querySelectorAll('[data-modal-close]').forEach(function (el) { el.addEventListener('click', closeActiveModal); });
    document.addEventListener('keydown', onKey);
    backdrop.addEventListener('click', onBg);

    modalCleanup = function () {
      document.removeEventListener('keydown', onKey);
      backdrop.removeEventListener('click', onBg);
      backdrop.remove();
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };

    if (typeof cfg.onBind === 'function') cfg.onBind(dialog, closeActiveModal);
    const first = getFocusable(dialog)[0];
    if (first) window.requestAnimationFrame(function () { first.focus(); });
  }

  function openSignInModal(featureName) {
    openModal({
      eyebrow: 'Workspace Access',
      title: `Sign in to unlock ${featureName || 'this feature'}`,
      bodyHtml: `<p><strong>${escapeHtml(featureName || 'This feature')}</strong> requires a signed-in account. Your trial checks and imported files are preserved automatically.</p>`,
      footerHtml:
        `<a class="btn btn-primary btn-cta" href="./login.html">Sign In</a>` +
        `<a class="btn btn-cta" href="./signup.html">Create Account</a>` +
        `<button type="button" class="btn btn-ghost btn-cta" data-modal-close>Continue in Trial</button>`
    });
  }

  function openDailyLimitModal(kind) {
    const isImp = kind === 'imports';
    openModal({
      eyebrow: 'Daily Quota Reached',
      title: isImp ? 'Daily file import limit reached' : 'Daily URL check limit reached',
      bodyHtml: isImp
        ? `<p>Trial allows <strong>1 file import/day</strong> (max 5 URLs/file). Resets tomorrow, or sign in for unlimited imports and 15 URLs/file.</p>`
        : `<p>Trial allows <strong>3 URL checks/day</strong>. Resets tomorrow, or sign in for unlimited checks and batch runs.</p>`,
      footerHtml:
        `<a class="btn btn-primary btn-cta" href="./login.html">Sign In</a>` +
        `<a class="btn btn-cta" href="./signup.html">Create Account</a>` +
        `<button type="button" class="btn btn-ghost btn-cta" data-modal-close>Got it</button>`
    });
  }

  function openOverLimitFileModal(opts) {
    const o = opts || {};
    const cap = Number(o.cap) || 5;
    const total = Number(o.totalFound) || 0;
    const signedIn = window.ACCESSATLAS_APP_STATE ? window.ACCESSATLAS_APP_STATE.isSignedIn() : false;
    openModal({
      eyebrow: 'File URL Limit',
      title: `This file contains ${total} URLs (limit: ${cap}).`,
      bodyHtml: `<p><span class="selector-tag">${escapeHtml(o.fileName || 'file')}</span> exceeds your per-file limit of <strong>${cap}</strong> URLs.</p>`,
      footerHtml:
        `<button type="button" class="btn btn-primary btn-cta" id="aa-cap-import-btn">Import First ${cap} URLs</button>` +
        (!signedIn ? `<a class="btn btn-cta" href="./login.html">Sign In for 15/file</a>` : '') +
        `<button type="button" class="btn btn-ghost btn-cta" data-modal-close>Cancel</button>`,
      onBind(dialog, close) {
        dialog.querySelector('#aa-cap-import-btn').addEventListener('click', function () {
          close();
          if (typeof o.onImportCapped === 'function') o.onImportCapped(cap);
        });
      }
    });
  }

  function openTrialImportInfoModal(onProceed) {
    openModal({
      eyebrow: 'Free Trial File Import',
      title: 'Before you choose a file',
      bodyHtml:
        `<p>Free trial workspaces include <strong>1 file import per day</strong> (up to <strong>5 URLs per file</strong>).</p>` +
        `<p>You can also pick a local <strong>.html</strong> or <strong>.htm</strong> file to run a real DOM accessibility audit right in your browser.</p>`,
      footerHtml:
        `<button type="button" class="btn btn-primary btn-cta" id="aa-choose-file-btn">Choose File</button>` +
        `<button type="button" class="btn btn-ghost btn-cta" data-modal-close>Cancel</button>`,
      onBind(dialog, close) {
        dialog.querySelector('#aa-choose-file-btn').addEventListener('click', function () {
          close();
          if (typeof onProceed === 'function') onProceed();
        });
      }
    });
  }

  function openPasteHtmlModal(defaultLabel, onAuditHtml) {
    openModal({
      eyebrow: 'Real DOMParser Audit',
      title: 'Paste HTML to Audit',
      bodyHtml:
        `<div class="field">` +
        `<label class="field-label" for="aa-paste-label">Page or file label</label>` +
        `<input id="aa-paste-label" class="input" type="text" placeholder="my-page.html" value="${escapeHtml(defaultLabel || 'Pasted HTML')}" />` +
        `</div>` +
        `<div class="field">` +
        `<label class="field-label" for="aa-paste-html">HTML markup</label>` +
        `<textarea id="aa-paste-html" class="textarea" placeholder="<!doctype html><html lang=&quot;en&quot;>..."></textarea>` +
        `<span class="field-error" id="aa-paste-err" role="alert" hidden></span>` +
        `</div>`,
      footerHtml:
        `<button type="button" class="btn btn-primary btn-cta" id="aa-run-paste-btn">${icon('zap', { size: 16 })}Run Real Audit</button>` +
        `<button type="button" class="btn btn-ghost btn-cta" data-modal-close>Cancel</button>`,
      onBind(dialog, close) {
        const btn = dialog.querySelector('#aa-run-paste-btn');
        const labelEl = dialog.querySelector('#aa-paste-label');
        const htmlEl = dialog.querySelector('#aa-paste-html');
        const errEl = dialog.querySelector('#aa-paste-err');
        btn.addEventListener('click', function () {
          const raw = htmlEl ? htmlEl.value.trim() : '';
          if (!raw || raw.indexOf('<') === -1) {
            errEl.textContent = 'Paste valid HTML markup containing at least one HTML tag.';
            errEl.hidden = false;
            htmlEl.focus();
            return;
          }
          const label = (labelEl && labelEl.value.trim()) || 'Pasted HTML';
          close();
          if (typeof onAuditHtml === 'function') onAuditHtml(raw, label);
        });
      }
    });
  }

  function openConfirmModal(opts) {
    const o = opts || {};
    openModal({
      eyebrow: o.eyebrow || 'Confirm Action',
      title: o.title || 'Are you sure?',
      bodyHtml: `<p>${o.body || ''}</p>`,
      footerHtml:
        `<button type="button" class="btn btn-danger btn-cta" id="aa-confirm-btn">${escapeHtml(o.confirmLabel || 'Confirm')}</button>` +
        `<button type="button" class="btn btn-cta" data-modal-close>Cancel</button>`,
      onBind(dialog, close) {
        dialog.querySelector('#aa-confirm-btn').addEventListener('click', function () {
          close();
          if (typeof o.onConfirm === 'function') o.onConfirm();
        });
      }
    });
  }

  /* Persistent Mobile Chrome (Slim Top Bar + Conditional 5-Tab Bottom Nav) */
  const BOTTOM_TABS = [
    { id: 'check', label: 'Check', href: './workspace.html', iconName: 'zap' },
    { id: 'dashboard', label: 'Dashboard', href: './sites.html', iconName: 'grid' },
    { id: 'fixes', label: 'Fixes', href: './fixes.html', iconName: 'layers' },
    { id: 'contrast', label: 'Contrast', href: './contrast.html', iconName: 'contrast' },
    { id: 'profile', label: 'Profile', href: './profile.html', iconName: 'user' }
  ];

  function renderHeaderRight(opts) {
    const o = opts || {};
    const store = window.ACCESSATLAS_APP_STATE;
    const state = store ? store.get() : null;
    const mode = state ? state.auth.mode : 'guest';
    const isDark = state ? state.prefs.theme === 'dark' : false;

    const howLink = o.showHowLink
      ? `<a class="header-nav-link" href="${o.isLanding ? '#how-it-works' : './index.html#how-it-works'}">How It Works</a>`
      : '';

    const themeBtn =
      `<button type="button" class="theme-switch" id="aa-theme-switch" role="switch" aria-checked="${isDark}" aria-label="Dark mode">` +
      `${icon(isDark ? 'moon' : 'sun', { size: 14 })}` +
      `<span class="theme-switch-track" aria-hidden="true"><span class="theme-switch-thumb"></span></span>` +
      `</button>`;

    const authBtn = mode === 'signed_in'
      ? `<button type="button" class="btn btn-header" id="aa-auth-btn" data-action="signout">Sign Out</button>`
      : `<a class="btn btn-primary btn-header" id="aa-auth-btn" href="./login.html">Sign In</a>`;

    return `<div class="header-controls">${howLink}${themeBtn}${authBtn}</div>`;
  }

  function wireHeader() {
    const sw = document.getElementById('aa-theme-switch');
    const auth = document.getElementById('aa-auth-btn');
    if (sw && window.ACCESSATLAS_APP_STATE) {
      sw.addEventListener('click', function () {
        const next = window.ACCESSATLAS_APP_STATE.toggleTheme();
        const dark = next.prefs.theme === 'dark';
        sw.setAttribute('aria-checked', String(dark));
        sw.innerHTML = `${icon(dark ? 'moon' : 'sun', { size: 14 })}<span class="theme-switch-track" aria-hidden="true"><span class="theme-switch-thumb"></span></span>`;
        announce(dark ? 'Dark mode enabled' : 'Light mode enabled');
      });
    }
    if (auth && auth.getAttribute('data-action') === 'signout' && window.ACCESSATLAS_APP_STATE) {
      auth.addEventListener('click', function () { window.ACCESSATLAS_APP_STATE.signOut(); });
    }
  }

  function mountAppShell(opts) {
    const o = opts || {};
    const target = document.getElementById(o.targetId || 'aa-app');
    if (!target) return null;
    const store = window.ACCESSATLAS_APP_STATE;
    const isSignedIn = store ? store.isSignedIn() : false;
    // Bottom nav is STRICTLY visible only when signed in and not explicitly hidden.
    const showBottomNav = Boolean(isSignedIn && !o.hideBottomNav);

    const brandHref = isSignedIn ? './workspace.html' : './index.html';
    const leftHtml = o.backHref
      ? `<a class="btn btn-ghost btn-icon" href="${escapeHtml(o.backHref)}" aria-label="${escapeHtml(o.backLabel || 'Go back')}">${icon('arrow-left', { size: 20 })}</a>` +
        `<h1 class="topbar-title">${escapeHtml(o.title || 'AccessAtlas')}</h1>`
      : `<a class="topbar-brand" href="${brandHref}"><span class="brand-mark">${icon('atlas', { size: 16, strokeWidth: 2 })}</span><span class="sparkle-mark" aria-hidden="true">✦</span><span class="topbar-title">${escapeHtml(o.title || 'AccessAtlas')}</span></a>`;

    const bottomHtml = showBottomNav
      ? `<nav class="bottom-nav" aria-label="Primary navigation">` +
        BOTTOM_TABS.map(function (t) {
          const active = t.id === o.activeTab;
          return `<a class="bottom-nav-link${active ? ' is-active' : ''}" href="${t.href}"${active ? ' aria-current="page"' : ''}>` +
            `${icon(t.iconName, { size: 20 })}<span>${escapeHtml(t.label)}</span></a>`;
        }).join('') +
        `</nav>`
      : '';

    const mainClasses = ['app-main'];
    if (showBottomNav) mainClasses.push('has-bottom-nav');
    if (showBottomNav && o.hasStickyBar) mainClasses.push('has-sticky-bar');

    target.innerHTML =
      `<a class="skip-link" href="#aa-main">Skip to main content</a>` +
      `<div class="app-shell">` +
      `<header class="app-topbar"><div class="topbar-left">${leftHtml}</div>${renderHeaderRight({ showHowLink: o.showHowLink, isLanding: o.isLanding })}</header>` +
      `<main id="aa-main" class="${mainClasses.join(' ')}" tabindex="-1">${o.bodyHtml || ''}</main>` +
      `${showBottomNav ? (o.stickyBarHtml || '') : ''}` +
      `${bottomHtml}` +
      `</div>`;

    wireHeader();
    return document.getElementById('aa-main');
  }

  function guardSignedInPage(opts) {
    const o = opts || {};
    const store = window.ACCESSATLAS_APP_STATE;
    if (store && store.isSignedIn()) return true;

    const mode = store ? store.getAuthMode() : 'guest';
    const backHref = mode === 'trial' ? './workspace.html' : './index.html';
    const backLabel = mode === 'trial' ? 'Back to Quick Check' : 'Go to Home';

    mountAppShell({
      title: 'AccessAtlas',
      hideBottomNav: true,
      bodyHtml:
        `<section class="card guard-card stack" aria-labelledby="guard-heading">` +
        `<span class="brand-mark" style="width:44px;height:44px;">${icon('lock', { size: 20 })}</span>` +
        `<div class="stack-sm" style="gap:var(--sp-2);">` +
        `<h1 id="guard-heading" class="page-title">Sign in to access this feature</h1>` +
        `<p class="text-sm text-muted">${escapeHtml(o.message || 'Sign in to view saved audit history, deduplication cards, alerts, exports, and accessibility preferences.')}</p>` +
        `</div>` +
        `<div class="stack-sm" style="width:100%;">` +
        `<a class="btn btn-primary btn-cta" href="./login.html">Sign In</a>` +
        `<a class="btn btn-cta" href="${backHref}">${backLabel}</a>` +
        `</div>` +
        `</section>`
    });
    return false;
  }

  /* Compact Mobile Quick Audit Widget (Strict Hidden-Until-Used + Real DOMParser) */
  function mountQuickAuditWidget(containerOrId) {
    const container = typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
    const store = window.ACCESSATLAS_APP_STATE;
    const data = window.ACCESSATLAS_DATA;
    if (!container || !store || !data) return null;

    let dropdownOpen = false;
    let inlineError = '';
    let urlDraft = '';
    let isChecking = false;
    let lastCheckOutcome = null;
    let trialCheckedThisSession = false;

    function closeMenu() {
      if (!dropdownOpen) return;
      dropdownOpen = false;
      const m = container.querySelector('#qa-cat-menu');
      const b = container.querySelector('#qa-cat-btn');
      if (m) m.hidden = true;
      if (b) b.setAttribute('aria-expanded', 'false');
    }

    function summaryLabel(ids, isSignedIn) {
      if (!ids || !ids.length) return 'Color & Contrast';
      if (isSignedIn && ids.indexOf('all') !== -1) return 'All (8)';
      if (ids.length === 1) return getCategoryLabel(ids[0]);
      return `${getCategoryLabel(ids[0])} +${ids.length - 1}`;
    }

    function renderResultBlock(isSignedIn) {
      if (!lastCheckOutcome) return '';

      if (lastCheckOutcome.status === 'cors_blocked') {
        return (
          `<section class="card cors-card stack-sm" aria-live="polite">` +
          `<div class="row-between row-wrap">` +
          `<span class="badge badge-warning">${icon('alert-triangle', { size: 12 })}CORS Blocked</span>` +
          `<span class="text-xs mono text-muted" style="word-break:break-all;">${escapeHtml(lastCheckOutcome.url)}</span>` +
          `</div>` +
          `<h2 class="card-title">Direct browser fetch was blocked</h2>` +
          `<p class="text-sm text-muted">${escapeHtml(lastCheckOutcome.message)}</p>` +
          `<div class="grid-2">` +
          `<button type="button" class="btn btn-primary" id="qa-paste-html-btn">${icon('code', { size: 16 })}Paste HTML</button>` +
          `<button type="button" class="btn" id="qa-upload-html-btn">${icon('upload', { size: 16 })}Upload .html</button>` +
          `</div>` +
          `</section>`
        );
      }

      const r = lastCheckOutcome.result;
      if (!r) return '';
      const scoreCls = r.score >= 85 ? 'badge-success' : r.score >= 70 ? 'badge-warning' : 'badge-critical';
      const scoreIcon = r.score >= 85 ? 'check-circle' : r.score >= 70 ? 'alert-triangle' : 'alert-circle';
      const previewFindings = (r.findings || []).slice(0, 6).map(function (f) {
        return (
          `<div style="padding:var(--sp-3);border-radius:var(--radius-md);background:var(--surface);border:1px solid var(--border);display:flex;flex-direction:column;gap:4px;">` +
          `<div class="row-wrap" style="gap:6px;">${renderSeverityBadge(f.severity)}${renderWcagBadge(f.wcag)}</div>` +
          `<p class="text-sm font-semibold">${escapeHtml(f.title)}</p>` +
          `<code class="selector-scroll">${escapeHtml(f.selector)}</code>` +
          `<p class="text-xs text-muted">${escapeHtml(f.description)}</p>` +
          `</div>`
        );
      }).join('');

      return (
        `<section class="card stack-sm" aria-live="polite">` +
        `<div class="row-between row-wrap">` +
        `<div class="stack-sm" style="gap:2px;min-width:0;">` +
        `<span class="eyebrow">Real DOMParser Result</span>` +
        `<h2 class="section-title" style="word-break:break-word;">${escapeHtml(r.sourceLabel)}</h2>` +
        `</div>` +
        `<span class="badge ${scoreCls}">${icon(scoreIcon, { size: 12 })}Score ${r.score}/100</span>` +
        `</div>` +
        `<div class="row-wrap" style="gap:6px;">` +
        `<span class="badge badge-neutral">${icon('alert-circle', { size: 12 })}${r.totalViolations} finding${r.totalViolations === 1 ? '' : 's'}</span>` +
        `<span class="badge badge-critical">${icon('alert-circle', { size: 12 })}${r.criticalCount} critical</span>` +
        `<span class="badge badge-warning">${icon('alert-triangle', { size: 12 })}${r.seriousCount} serious</span>` +
        `</div>` +
        (previewFindings || `<p class="text-sm text-muted">No accessibility barriers detected in the selected category scope.</p>`) +
        (isSignedIn ? `<a class="btn btn-primary btn-cta" href="./fixes.html">Open Fixes ${icon('arrow-right', { size: 16 })}</a>` : '') +
        `</section>`
      );
    }

    function render() {
      const state = store.get();
      const quota = store.getQuotaStatus();
      const isSignedIn = quota.isSignedIn;
      const queue = state.readyToCheckUrls || [];
      const target = state.prefs.wcagTarget === 'AAA' ? 'AAA' : 'AA';

      const catOpts = data.CATEGORIES.map(function (c) {
        const selected = state.selectedCategories.indexOf(c.id) !== -1;
        if (!isSignedIn && c.id === 'all') {
          return `<button type="button" class="cat-option is-locked" data-cat-locked="true" role="menuitem"><span class="grow">${escapeHtml(c.label)} (8)</span>${renderLockPill('Sign in')}</button>`;
        }
        if (!isSignedIn) {
          return `<button type="button" class="cat-option${selected ? ' is-selected' : ''}" data-cat-id="${escapeHtml(c.id)}" role="menuitemradio" aria-checked="${selected}"><span class="cat-radio" aria-hidden="true">${selected ? '<span class="cat-radio-dot"></span>' : ''}</span><span class="grow">${escapeHtml(c.label)}</span></button>`;
        }
        return `<label class="cat-option${selected ? ' is-selected' : ''}"><input type="checkbox" class="cat-checkbox" data-cat-check="${escapeHtml(c.id)}"${selected ? ' checked' : ''} /><span class="grow">${escapeHtml(c.label)}</span></label>`;
      }).join('');

      const metaRow = !isSignedIn
        ? `<div class="qa-meta-row" aria-label="Trial status">` +
          `<span class="badge ${quota.checksRemaining === 0 ? 'badge-critical' : 'badge-neutral'}">${icon(quota.checksRemaining === 0 ? 'alert-circle' : 'zap', { size: 12 })}Checks left: ${quota.checksRemaining}</span>` +
          `<span class="badge ${quota.importsRemaining === 0 ? 'badge-critical' : 'badge-neutral'}">${icon(quota.importsRemaining === 0 ? 'alert-circle' : 'upload', { size: 12 })}Imports left: ${quota.importsRemaining}</span>` +
          `<div class="inline-wcag-toggle" role="group" aria-label="WCAG target">` +
          `<button type="button" class="inline-wcag-btn" data-qa-wcag="AA" aria-pressed="${target === 'AA'}">WCAG AA</button>` +
          `<button type="button" class="inline-wcag-btn" data-qa-wcag="AAA" aria-pressed="${target === 'AAA'}">AAA</button>` +
          `</div>` +
          `</div>`
        : `<p class="text-xs text-muted" style="text-align:center;">Up to 15 URLs/file · .xml, .csv, .txt, .json, or .html</p>`;

      // STRICT Hidden-Until-Used: queue renders only when items exist.
      const queueBlock = queue.length > 0
        ? `<section class="stack-sm" aria-labelledby="qa-queue-title">` +
          `<div class="row-between row-wrap">` +
          `<div class="row"><h2 class="section-title" id="qa-queue-title">Ready to Check</h2><span class="badge badge-neutral">${icon('layers', { size: 11 })}${queue.length}</span></div>` +
          `<div class="row-wrap">` +
          (isSignedIn
            ? `<button type="button" class="btn btn-header" id="qa-batch-btn">${icon('zap', { size: 14 })}Check Next 2</button>`
            : `<button type="button" class="btn btn-header is-locked" id="qa-batch-btn">${icon('zap', { size: 14 })}<span>Check Next 2</span>${renderLockPill('Sign in')}</button>`) +
          `<button type="button" class="btn btn-header" id="qa-clear-btn">${icon('trash', { size: 14 })}Clear All</button>` +
          `</div>` +
          `</div>` +
          `<div class="queue-list">` +
          queue.map(function (entry) {
            const info = splitUrl(entry.url);
            const isCors = entry.status === 'cors_blocked';
            const checked = entry.status === 'checked' && entry.score !== null;
            const sIcon = isCors ? 'alert-triangle' : !checked ? 'clock' : entry.score >= 85 ? 'check-circle' : entry.score >= 70 ? 'alert-triangle' : 'alert-circle';
            const sCls = isCors ? 'badge-warning' : !checked ? 'badge-neutral' : entry.score >= 85 ? 'badge-success' : entry.score >= 70 ? 'badge-warning' : 'badge-critical';
            const sText = isCors ? 'CORS Blocked' : checked ? `Score ${entry.score}` : 'Queued';
            const timeText = entry.checkedAt ? `Checked ${formatShortDate(entry.checkedAt)}` : 'Not checked yet';
            return `<article class="queue-card">` +
              `<div class="row-between" style="align-items:flex-start;">` +
              `<div class="stack-sm grow" style="gap:2px;min-width:0;"><span class="queue-domain">${escapeHtml(info.domain)}</span><span class="queue-path">${escapeHtml(info.path)}</span></div>` +
              `<button type="button" class="btn btn-ghost btn-icon" data-remove-url="${escapeHtml(entry.url)}" aria-label="Remove ${escapeHtml(entry.url)}">${icon('x', { size: 16 })}</button>` +
              `</div>` +
              `<div class="row-between"><span class="badge ${sCls}">${icon(sIcon, { size: 12 })}${sText}</span><span class="text-xs text-muted tabular">${escapeHtml(timeText)}</span></div>` +
              `<div class="${isSignedIn ? 'grid-2' : 'stack-sm'}">` +
              `<button type="button" class="btn" data-check-url="${escapeHtml(entry.url)}">${checked || isCors ? 'Re-check' : 'Check'}</button>` +
              (isSignedIn ? `<a class="btn btn-tonal" href="./fixes.html">View Fix</a>` : '') +
              `</div></article>`;
          }).join('') +
          `</div>` +
          `</section>`
        : '';

      const footnoteHtml = (!isSignedIn && trialCheckedThisSession)
        ? `<p class="trial-footnote">Sign in to save history, run batch checks, view Deduplication Cards, and export reports.</p>`
        : '';

      container.innerHTML =
        `<div class="qa-widget">` +
        `<form class="qa-pill-card" id="qa-form" novalidate>` +
        `<div class="qa-input-row">` +
        `${icon('link', { size: 16 })}` +
        `<label class="sr-only" for="qa-url-input">URL to check</label>` +
        `<input id="qa-url-input" class="qa-url-input" type="url" inputmode="url" placeholder="https://example.com/" value="${escapeHtml(urlDraft)}" />` +
        `<input type="file" id="qa-file-input" accept=".xml,.csv,.txt,.json,.html,.htm" class="sr-only" />` +
        `<button type="button" class="btn btn-ghost btn-icon" id="qa-attach-btn" aria-label="Import URL list or HTML file">${icon('paperclip', { size: 18 })}</button>` +
        `</div>` +
        `<div class="qa-controls-row">` +
        `<div class="qa-cat-wrap">` +
        `<button type="button" class="qa-cat-btn" id="qa-cat-btn" aria-haspopup="true" aria-expanded="${dropdownOpen}" aria-controls="qa-cat-menu">` +
        `<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Categories: <strong>${escapeHtml(summaryLabel(state.selectedCategories, isSignedIn))}</strong></span>` +
        `${icon('chevron-down', { size: 14 })}` +
        `</button>` +
        `<div class="qa-cat-menu" id="qa-cat-menu" role="menu"${dropdownOpen ? '' : ' hidden'}>` +
        `<div class="qa-cat-menu-header">${isSignedIn ? 'Multi-select categories' : 'Trial: 1 category per check'}</div>` +
        `${catOpts}` +
        `</div>` +
        `</div>` +
        `<button type="submit" class="btn btn-primary" id="qa-check-btn"${isChecking ? ' disabled' : ''}>${isChecking ? 'Checking...' : 'Check'}</button>` +
        `</div>` +
        `</form>` +
        (inlineError ? `<p class="qa-inline-error" role="alert">${icon('alert-circle', { size: 14 })}<span>${escapeHtml(inlineError)}</span></p>` : '') +
        `${metaRow}` +
        `${renderResultBlock(isSignedIn)}` +
        `${queueBlock}` +
        `${footnoteHtml}` +
        `</div>`;

      bind();
    }

    function runHtmlAudit(htmlStr, sourceLabel) {
      if (!window.ACCESSATLAS_AUDITOR) {
        showToast({ message: 'DOMParser auditor engine is unavailable on this screen.', variant: 'warning' });
        return;
      }
      const state = store.get();
      const result = window.ACCESSATLAS_AUDITOR.auditHtmlString(htmlStr, sourceLabel, state.selectedCategories);
      store.saveAuditResult(result);
      store.addCrawlRun({
        site: sourceLabel,
        pagesScanned: 1,
        rawViolations: result.totalViolations,
        criticalCount: result.criticalCount,
        score: result.score,
        trigger: 'HTML DOMParser audit'
      });
      lastCheckOutcome = { status: 'ok', result };
      if (!store.isSignedIn()) trialCheckedThisSession = true;
      render();
      showToast({
        message: `Audited ${sourceLabel}: ${result.totalViolations} real finding${result.totalViolations === 1 ? '' : 's'} (Score ${result.score}/100).`,
        variant: 'success',
        duration: 4800
      });
    }

    function runCheck(rawUrl) {
      const normalized = store.normalizeUrlString(rawUrl);
      if (!normalized) {
        inlineError = 'Enter a valid website URL (for example, https://example.com/).';
        render();
        const el = container.querySelector('#qa-url-input');
        if (el) el.focus();
        return;
      }
      const q = store.consumeCheckQuota(1);
      if (!q.allowed) { openDailyLimitModal('checks'); return; }

      inlineError = '';
      urlDraft = '';
      isChecking = true;
      render();

      const state = store.get();
      window.ACCESSATLAS_AUDITOR.auditUrlWithFetch(normalized, state.selectedCategories).then(function (result) {
        isChecking = false;
        if (!store.isSignedIn()) trialCheckedThisSession = true;

        if (result.status === 'cors_blocked') {
          store.updateQueueItem(normalized, { status: 'cors_blocked', score: null, checkedAt: new Date().toISOString(), categories: state.selectedCategories });
          lastCheckOutcome = { status: 'cors_blocked', url: normalized, message: result.message };
          render();
          showToast({ message: 'Site blocked direct fetch (CORS). Paste HTML or upload .html file.', variant: 'warning', duration: 5000 });
          return;
        }

        store.saveAuditResult(result);
        store.updateQueueItem(normalized, { status: 'checked', score: result.score, checkedAt: result.auditedAt, violationCount: result.totalViolations, categories: state.selectedCategories });
        store.addCrawlRun({ site: normalized, pagesScanned: 1, rawViolations: result.totalViolations, criticalCount: result.criticalCount, score: result.score, trigger: 'URL fetch DOM audit' });
        lastCheckOutcome = { status: 'ok', result };
        render();
        showToast({ message: `Audited ${splitUrl(normalized).domain}: ${result.totalViolations} finding${result.totalViolations === 1 ? '' : 's'} (Score ${result.score}).`, variant: 'success', duration: 4800 });
      });
    }

    function handleFile(file) {
      if (!file) return;
      const q = store.getQuotaStatus();
      if (!q.isSignedIn && q.importsRemaining <= 0) { openDailyLimitModal('imports'); return; }
      store.parseUploadedFile(file).then(function (result) {
        if (result.isHtmlFile) {
          const fresh = store.getQuotaStatus();
          if (!fresh.isSignedIn && fresh.checksRemaining <= 0) { openDailyLimitModal('checks'); return; }
          if (!fresh.isSignedIn && fresh.importsRemaining <= 0) { openDailyLimitModal('imports'); return; }
          store.consumeCheckQuota(1);
          store.consumeImportQuota(1);
          store.recordImport({ fileName: result.fileName, fileType: result.fileType, urlCount: 1, totalFound: 1, duplicateCount: 0, capped: false, urls: [] });
          runHtmlAudit(result.htmlContent, result.fileName);
          return;
        }

        if (!result.totalFound) { showToast({ message: `No valid URLs found in ${result.fileName}.`, variant: 'warning' }); return; }
        const dups = result.duplicateInFileCount + result.duplicateInQueueCount;
        if (!result.newUrls.length) { showToast({ message: `All ${result.totalFound} URLs are already queued.`, variant: 'warning' }); return; }

        const commitImp = function (urls, capped) {
          const iq = store.consumeImportQuota(1);
          if (!iq.allowed) { openDailyLimitModal('imports'); return; }
          const added = store.addReadyUrls(urls);
          store.recordImport({ fileName: result.fileName, fileType: result.fileType, urlCount: added.added, totalFound: result.totalFound, duplicateCount: dups, capped: Boolean(capped), urls });
          render();
          showToast({ message: `Imported ${added.added} URL${added.added === 1 ? '' : 's'} from ${result.fileName}${dups ? ` (${dups} duplicate${dups === 1 ? '' : 's'} skipped)` : ''}.`, variant: 'success' });
        };

        if (result.totalFound > q.maxUrlsPerFile) {
          openOverLimitFileModal({
            fileName: result.fileName,
            totalFound: result.totalFound,
            cap: q.maxUrlsPerFile,
            onImportCapped(cap) { commitImp(result.newUrls.slice(0, cap), true); }
          });
          return;
        }
        commitImp(result.newUrls, false);
      }).catch(function (err) {
        showToast({ message: err && err.message ? err.message : 'Unable to import file.', variant: 'critical' });
      });
    }

    function bind() {
      const form = container.querySelector('#qa-form');
      const input = container.querySelector('#qa-url-input');
      const catBtn = container.querySelector('#qa-cat-btn');
      const catMenu = container.querySelector('#qa-cat-menu');
      const attach = container.querySelector('#qa-attach-btn');
      const fileIn = container.querySelector('#qa-file-input');
      const batch = container.querySelector('#qa-batch-btn');
      const clear = container.querySelector('#qa-clear-btn');
      const pasteBtn = container.querySelector('#qa-paste-html-btn');
      const uploadHtmlBtn = container.querySelector('#qa-upload-html-btn');

      if (input) input.addEventListener('input', function () { urlDraft = input.value; });
      if (form) form.addEventListener('submit', function (e) { e.preventDefault(); closeMenu(); runCheck(input ? input.value : urlDraft); });

      if (catBtn && catMenu) {
        catBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          dropdownOpen = !dropdownOpen;
          catMenu.hidden = !dropdownOpen;
          catBtn.setAttribute('aria-expanded', String(dropdownOpen));
        });
        catMenu.addEventListener('click', function (e) { e.stopPropagation(); });
      }

      container.querySelectorAll('[data-cat-locked]').forEach(function (b) {
        b.addEventListener('click', function () { closeMenu(); openSignInModal('All 8 WCAG Categories'); });
      });
      container.querySelectorAll('[data-cat-id]').forEach(function (b) {
        b.addEventListener('click', function () {
          store.toggleCategory(b.getAttribute('data-cat-id'));
          dropdownOpen = false;
          render();
          const nb = container.querySelector('#qa-cat-btn');
          if (nb) nb.focus();
        });
      });
      container.querySelectorAll('[data-cat-check]').forEach(function (c) {
        c.addEventListener('change', function () {
          const id = c.getAttribute('data-cat-check');
          store.toggleCategory(id);
          dropdownOpen = true;
          render();
          const m = container.querySelector('#qa-cat-menu');
          const b = container.querySelector('#qa-cat-btn');
          const ni = container.querySelector(`[data-cat-check="${id}"]`);
          if (m) m.hidden = false;
          if (b) b.setAttribute('aria-expanded', 'true');
          if (ni) ni.focus();
        });
      });

      container.querySelectorAll('[data-qa-wcag]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          store.setWcagTarget(btn.getAttribute('data-qa-wcag'));
          render();
        });
      });

      function triggerFilePicker() {
        const q = store.getQuotaStatus();
        if (!q.isSignedIn && q.importsRemaining <= 0) { openDailyLimitModal('imports'); return; }
        const openPicker = function () {
          if (fileIn) { fileIn.value = ''; fileIn.click(); }
        };
        if (!q.isSignedIn) openTrialImportInfoModal(openPicker);
        else openPicker();
      }

      if (attach && fileIn) {
        attach.addEventListener('click', triggerFilePicker);
        fileIn.addEventListener('change', function () { if (fileIn.files && fileIn.files[0]) handleFile(fileIn.files[0]); });
      }

      if (pasteBtn) {
        pasteBtn.addEventListener('click', function () {
          const label = lastCheckOutcome && lastCheckOutcome.url ? lastCheckOutcome.url : 'Pasted HTML';
          openPasteHtmlModal(label, runHtmlAudit);
        });
      }

      if (uploadHtmlBtn) {
        uploadHtmlBtn.addEventListener('click', triggerFilePicker);
      }

      if (batch) {
        batch.addEventListener('click', function () {
          if (!store.isSignedIn()) { openSignInModal('Batch: Check Next 2'); return; }
          const q = store.get().readyToCheckUrls || [];
          const unchecked = q.filter(function (e) { return e.status !== 'checked'; });
          const targets = (unchecked.length ? unchecked : q).slice(0, 2);
          targets.forEach(function (e) { runCheck(e.url); });
        });
      }

      if (clear) {
        clear.addEventListener('click', function () {
          openConfirmModal({
            eyebrow: 'Clear Queue',
            title: 'Clear Ready to Check?',
            body: 'This removes queued URLs. Your Imported Files history will not be erased.',
            confirmLabel: 'Clear All',
            onConfirm() {
              store.clearReadyUrls();
              render();
              showToast({ message: 'Queue cleared. Imported files preserved.', variant: 'success' });
            }
          });
        });
      }

      container.querySelectorAll('[data-check-url]').forEach(function (b) {
        b.addEventListener('click', function () { runCheck(b.getAttribute('data-check-url')); });
      });
      container.querySelectorAll('[data-remove-url]').forEach(function (b) {
        b.addEventListener('click', function () {
          const u = b.getAttribute('data-remove-url');
          store.removeReadyUrl(u);
          render();
          showToast({
            message: `Removed ${splitUrl(u).domain}.`,
            duration: 6000,
            undoLabel: 'Undo',
            onUndo() { store.undoLastAction(); render(); }
          });
        });
      });
    }

    document.addEventListener('click', closeMenu);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dropdownOpen) {
        closeMenu();
        const b = container.querySelector('#qa-cat-btn');
        if (b) b.focus();
      }
    });

    render();
    return { refresh: render };
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.ACCESSATLAS_APP_STATE && typeof window.ACCESSATLAS_APP_STATE.consumePendingToast === 'function') {
      const msg = window.ACCESSATLAS_APP_STATE.consumePendingToast();
      if (msg) showToast({ message: msg, variant: 'success', duration: 6000 });
    }
  });

  window.ACCESSATLAS_APP_UI = {
    icon,
    escapeHtml,
    renderLockPill,
    renderSeverityBadge,
    renderWcagBadge,
    formatNumber,
    formatShortDate,
    showToast,
    copyText,
    announce,
    openModal,
    openSignInModal,
    openDailyLimitModal,
    openOverLimitFileModal,
    openTrialImportInfoModal,
    openPasteHtmlModal,
    openConfirmModal,
    mountAppShell,
    guardSignedInPage,
    mountQuickAuditWidget
  };

  window.icon = icon;
})();

/* AccessAtlas — Shared UI Components, Sidebar-Only Shell, Guards, Modals & Inline SVG Icons
 * Zero icon font dependencies. Works 100% offline over file://.
 * Uses strictly relative ./ paths and zero native dialog popups.
 * Zero "Upgrade" wording — uses "Sign In" consistently.
 */
(function () {
  'use strict';

  const ICON_PATHS = {
    atlas: '<circle cx="12" cy="12" r="9"></circle><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
    alertTriangle: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>',
    alertCircle: '<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>',
    check: '<polyline points="20 6 9 17 4 12"></polyline>',
    checkCircle: '<circle cx="12" cy="12" r="9"></circle><path d="m9 12 2 2 4-4"></path>',
    x: '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>',
    sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"></path>',
    contrast: '<circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"></path>',
    type: '<polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line>',
    search: '<circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.65" y2="16.65"></line>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line>',
    paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>',
    code: '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>',
    clock: '<circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline>',
    refresh: '<polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>',
    chevronRight: '<polyline points="9 18 15 12 9 6"></polyline>',
    chevronDown: '<polyline points="6 9 12 15 18 9"></polyline>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline>',
    undo: '<path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path>',
    trash: '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>',
    settings: '<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"></path>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>',
    logIn: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line>',
    logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path>',
    shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path><path d="m9 12 2 2 4-4"></path>',
    eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"></path><circle cx="12" cy="12" r="3"></circle>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"></path>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line>',
    info: '<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>',
    sparkles: '<path d="m12 3-1.9 5.8L4 11l6.1 2.2L12 19l1.9-5.8L20 11l-6.1-2.2Z"></path>'
  };

  function toCamelIconName(name) {
    return String(name || '').replace(/-([a-z])/g, function (_m, ch) {
      return ch.toUpperCase();
    });
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name, options) {
    const opts = options || {};
    const size = Number(opts.size) === 20 ? 20 : Number(opts.size) || 16;
    const strokeWidth = Number(opts.strokeWidth) || 1.9;
    const className = opts.className ? ` ${escapeHtml(opts.className)}` : '';
    const key = ICON_PATHS[name] ? name : toCamelIconName(name);
    const body = ICON_PATHS[key] || ICON_PATHS.info;
    return (
      `<svg class="aa-icon${className}" width="${size}" height="${size}" viewBox="0 0 24 24" ` +
      `fill="none" stroke="currentColor" stroke-width="${strokeWidth}" ` +
      `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`
    );
  }

  function renderLockPill(label) {
    return `<span class="lock-pill">${icon('lock', { size: 12, strokeWidth: 2 })}${escapeHtml(label || 'Sign in to unlock')}</span>`;
  }

  function renderSeverityBadge(severity) {
    const normalized = String(severity || '').toLowerCase();
    if (normalized === 'critical') {
      return `<span class="badge badge-critical">${icon('alert-circle', { size: 12, strokeWidth: 2 })}Critical</span>`;
    }
    if (normalized === 'serious' || normalized === 'warning') {
      return `<span class="badge badge-warning">${icon('alert-triangle', { size: 12, strokeWidth: 2 })}${escapeHtml(severity || 'Serious')}</span>`;
    }
    if (normalized === 'resolved' || normalized === 'completed' || normalized === 'pass') {
      return `<span class="badge badge-success">${icon('check-circle', { size: 12, strokeWidth: 2 })}${escapeHtml(severity)}</span>`;
    }
    return `<span class="badge badge-neutral">${icon('info', { size: 12, strokeWidth: 2 })}${escapeHtml(severity || 'Info')}</span>`;
  }

  function renderWcagBadge(wcag) {
    return `<span class="badge badge-primary">${icon('shield-check', { size: 12, strokeWidth: 2 })}${escapeHtml(wcag)}</span>`;
  }

  function computeLuminance(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    const expanded = clean.length === 3
      ? clean.split('').map(function (c) { return c + c; }).join('')
      : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(expanded)) return null;
    const channels = [0, 2, 4].map(function (idx) {
      const srgb = parseInt(expanded.slice(idx, idx + 2), 16) / 255;
      return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  function computeContrastRatio(fgHex, bgHex) {
    const l1 = computeLuminance(fgHex);
    const l2 = computeLuminance(bgHex);
    if (l1 === null || l2 === null) return null;
    return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  }

  function formatNumber(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString('en-US') : '0';
  }

  function formatShortDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function splitUrlDisplay(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return { domain: parsed.host, path: parsed.pathname + parsed.search || '/' };
    } catch (_err) {
      return { domain: String(rawUrl || ''), path: '' };
    }
  }

  function getCategoryLabel(id) {
    const cats = (window.ACCESSATLAS_DATA && Array.isArray(window.ACCESSATLAS_DATA.CATEGORIES))
      ? window.ACCESSATLAS_DATA.CATEGORIES
      : [];
    const hit = cats.find(function (c) { return c.id === id; });
    return hit ? hit.label : id;
  }

  /* --------------------------------------------------------------------------
   * Accessible Toast Stack & Live Region
   * ------------------------------------------------------------------------ */
  function getToastStack() {
    let stack = document.getElementById('aa-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'aa-toast-stack';
      stack.className = 'toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      stack.setAttribute('aria-atomic', 'false');
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(options) {
    const opts = typeof options === 'string' ? { message: options } : options || {};
    const stack = getToastStack();
    const toast = document.createElement('div');
    toast.className = `toast${opts.variant ? ` is-${opts.variant}` : ''}`;

    const text = document.createElement('span');
    text.className = 'grow';
    text.textContent = opts.message || '';
    toast.appendChild(text);

    if (typeof opts.onUndo === 'function') {
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'btn btn-sm';
      undoBtn.innerHTML = `${icon('undo', { size: 12 })} ${escapeHtml(opts.undoLabel || 'Undo')}`;
      undoBtn.addEventListener('click', function () {
        opts.onUndo();
        toast.remove();
      });
      toast.appendChild(undoBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-ghost btn-icon btn-sm';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.innerHTML = icon('x', { size: 14 });
    closeBtn.addEventListener('click', function () { toast.remove(); });
    toast.appendChild(closeBtn);

    stack.appendChild(toast);
    const duration = Number(opts.duration) || 5000;
    window.setTimeout(function () { if (toast.parentNode) toast.remove(); }, duration);
    return toast;
  }

  function announce(message) {
    let region = document.getElementById('aa-live-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'aa-live-region';
      region.className = 'sr-only';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    region.textContent = '';
    window.requestAnimationFrame(function () { region.textContent = String(message || ''); });
  }

  function fallbackCopy(value) {
    const area = document.createElement('textarea');
    area.value = value;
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

  function copyText(text, label) {
    const value = String(text || '');
    const done = function () {
      showToast({ message: label || 'Copied to clipboard.', variant: 'success', duration: 2600 });
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        return Promise.resolve(navigator.clipboard.writeText(value))
          .then(done)
          .catch(function () { fallbackCopy(value); done(); });
      } catch (_err) {
        fallbackCopy(value);
        done();
        return Promise.resolve();
      }
    }
    fallbackCopy(value);
    done();
    return Promise.resolve();
  }

  /* --------------------------------------------------------------------------
   * Accessible Modal System (Focus Trap, Escape Close, Focus Return)
   * ------------------------------------------------------------------------ */
  let activeModalCleanup = null;

  function closeActiveModal() {
    if (typeof activeModalCleanup === 'function') {
      const fn = activeModalCleanup;
      activeModalCleanup = null;
      fn();
    }
  }

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function openModal(config) {
    closeActiveModal();
    const prevFocus = document.activeElement;
    const titleId = `aa-modal-title-${Date.now()}`;
    const descId = `aa-modal-desc-${Date.now()}`;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'presentation');

    const dialog = document.createElement('div');
    dialog.className = 'modal';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', titleId);
    dialog.setAttribute('aria-describedby', descId);

    dialog.innerHTML =
      `<div class="row-between" style="align-items:flex-start;">` +
      `<div class="stack-sm grow">` +
      (config.eyebrow ? `<span class="eyebrow">${escapeHtml(config.eyebrow)}</span>` : '') +
      `<h2 class="section-title" id="${titleId}">${escapeHtml(config.title || 'Dialog')}</h2>` +
      `</div>` +
      `<button type="button" class="btn btn-ghost btn-icon btn-sm" data-modal-close aria-label="Close dialog">${icon('x', { size: 16 })}</button>` +
      `</div>` +
      `<div id="${descId}" class="stack-sm text-sm text-muted">${config.bodyHtml || ''}</div>` +
      `<div class="row-wrap" style="justify-content:flex-end;padding-top:var(--sp-3);border-top:1px solid var(--border);">` +
      `${config.footerHtml || ''}` +
      `</div>`;

    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    const onKeyDown = function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeActiveModal();
        return;
      }
      if (event.key === 'Tab') {
        const focusables = getFocusableElements(dialog);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const onBackdropClick = function (event) {
      if (event.target === backdrop) closeActiveModal();
    };

    dialog.querySelectorAll('[data-modal-close]').forEach(function (el) {
      el.addEventListener('click', closeActiveModal);
    });
    document.addEventListener('keydown', onKeyDown);
    backdrop.addEventListener('click', onBackdropClick);

    activeModalCleanup = function () {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.removeEventListener('click', onBackdropClick);
      backdrop.remove();
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };

    if (typeof config.onBind === 'function') config.onBind(dialog, closeActiveModal);

    const focusables = getFocusableElements(dialog);
    if (focusables.length) {
      window.requestAnimationFrame(function () { focusables[0].focus(); });
    }
    return dialog;
  }

  function openSignInModal(featureName) {
    const label = featureName || 'This feature';
    return openModal({
      eyebrow: 'Workspace Access',
      title: `Sign in to unlock ${label}`,
      bodyHtml:
        `<p><strong>${escapeHtml(label)}</strong> is available when you sign in to AccessAtlas.</p>` +
        `<p>Sign in or create a free local account to run multi-category audits, batch checks, DOM search, deduplication cards, and report exports. Any current trial checks are preserved automatically.</p>`,
      footerHtml:
        `<button type="button" class="btn" data-modal-close>Continue in Trial</button>` +
        `<a class="btn" href="./signup.html">Create Account</a>` +
        `<a class="btn btn-primary" href="./login.html">Sign In</a>`
    });
  }

  function openDailyLimitModal(kind) {
    const isImports = kind === 'imports';
    const title = isImports
      ? 'Daily file import limit reached'
      : 'Daily URL check limit reached';
    const body = isImports
      ? 'Free trial workspaces include <strong>1 file import per day</strong> (up to 5 URLs per file). Your allowance resets tomorrow, or sign in for unlimited imports and up to 15 URLs per file.'
      : 'Free trial workspaces include <strong>3 checks per day</strong>. Your allowance resets tomorrow, or sign in for unlimited checks, batch runs, and saved history.';
    return openModal({
      eyebrow: 'Daily Limit Reached',
      title,
      bodyHtml: `<p>${body}</p>`,
      footerHtml:
        `<button type="button" class="btn" data-modal-close>Got it</button>` +
        `<a class="btn" href="./signup.html">Create Account</a>` +
        `<a class="btn btn-primary" href="./login.html">Sign In</a>`
    });
  }

  function openOverLimitFileModal(options) {
    const opts = options || {};
    const fileName = opts.fileName || 'uploaded file';
    const totalFound = Number(opts.totalFound) || 0;
    const cap = Number(opts.cap) || 5;
    const isSignedIn = window.ACCESSATLAS_STATE ? window.ACCESSATLAS_STATE.isSignedIn() : false;

    return openModal({
      eyebrow: 'File Size Limit',
      title: `This file contains ${totalFound} URLs (limit: ${cap}).`,
      bodyHtml:
        `<p><span class="selector-tag">${escapeHtml(fileName)}</span> exceeded your per-file URL limit of <strong>${cap}</strong>.</p>` +
        `<p>Import the first <strong>${cap}</strong> URLs now${isSignedIn ? '.' : ', or sign in for up to 15 URLs per file.'}</p>`,
      footerHtml:
        `<button type="button" class="btn" data-modal-close>Cancel</button>` +
        (!isSignedIn ? `<a class="btn" href="./login.html">Sign In for 15/file</a>` : '') +
        `<button type="button" class="btn btn-primary" id="aa-import-capped-btn">Import First ${cap} URLs</button>`,
      onBind(dialog, close) {
        const btn = dialog.querySelector('#aa-import-capped-btn');
        if (btn) {
          btn.addEventListener('click', function () {
            close();
            if (typeof opts.onImportCapped === 'function') opts.onImportCapped(cap);
          });
        }
      }
    });
  }

  function openTrialImportInfoModal(onProceed) {
    return openModal({
      eyebrow: 'Free Trial File Import',
      title: 'Before you choose a file',
      bodyHtml:
        `<p>Free trial accounts include <strong>1 file import per day</strong> with up to <strong>5 URLs per file</strong>.</p>` +
        `<p>You can also select a local <strong>.html</strong> or <strong>.htm</strong> file to run a direct DOM accessibility audit right inside your browser.</p>`,
      footerHtml:
        `<button type="button" class="btn" data-modal-close>Cancel</button>` +
        `<button type="button" class="btn btn-primary" id="aa-choose-file-btn">Choose File</button>`,
      onBind(dialog, close) {
        const btn = dialog.querySelector('#aa-choose-file-btn');
        if (btn) {
          btn.addEventListener('click', function () {
            close();
            if (typeof onProceed === 'function') onProceed();
          });
        }
      }
    });
  }

  function openPasteHtmlModal(defaultLabel, onAuditHtml) {
    return openModal({
      eyebrow: 'Real DOMParser Audit',
      title: 'Paste HTML to Audit',
      bodyHtml:
        `<div class="field">` +
        `<label class="field-label" for="aa-paste-label">Page or file label</label>` +
        `<input id="aa-paste-label" class="input" type="text" placeholder="my-page.html" value="${escapeHtml(defaultLabel || 'Pasted HTML')}" />` +
        `</div>` +
        `<div class="field">` +
        `<label class="field-label" for="aa-paste-html">HTML markup</label>` +
        `<textarea id="aa-paste-html" class="textarea" style="min-height:180px;" placeholder="<!doctype html><html lang=&quot;en&quot;>..."></textarea>` +
        `<span class="field-error" id="aa-paste-err" role="alert" hidden></span>` +
        `</div>`,
      footerHtml:
        `<button type="button" class="btn" data-modal-close>Cancel</button>` +
        `<button type="button" class="btn btn-primary" id="aa-run-paste-audit-btn">${icon('zap', { size: 14 })}Run Real Audit</button>`,
      onBind(dialog, close) {
        const btn = dialog.querySelector('#aa-run-paste-audit-btn');
        const labelEl = dialog.querySelector('#aa-paste-label');
        const htmlEl = dialog.querySelector('#aa-paste-html');
        const errEl = dialog.querySelector('#aa-paste-err');
        if (btn) {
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
      }
    });
  }

  function openConfirmModal(options) {
    const opts = options || {};
    return openModal({
      eyebrow: opts.eyebrow || 'Confirmation',
      title: opts.title || 'Confirm action',
      bodyHtml: `<p>${opts.body || 'Are you sure you want to proceed?'}</p>`,
      footerHtml:
        `<button type="button" class="btn" data-modal-close>${escapeHtml(opts.cancelLabel || 'Cancel')}</button>` +
        `<button type="button" class="btn btn-danger" id="aa-confirm-action-btn">${escapeHtml(opts.confirmLabel || 'Confirm')}</button>`,
      onBind(dialog, close) {
        const btn = dialog.querySelector('#aa-confirm-action-btn');
        if (btn) {
          btn.addEventListener('click', function () {
            close();
            if (typeof opts.onConfirm === 'function') opts.onConfirm();
          });
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
   * Slim Public Header (Logo + ✦ AccessAtlas | How It Works | Theme | Sign In)
   * ------------------------------------------------------------------------ */
  function renderPublicHeaderMarkup(opts) {
    const o = opts || {};
    const store = window.ACCESSATLAS_STATE;
    const state = store ? store.get() : null;
    const isDark = state ? state.prefs.theme === 'dark' : false;
    const howHref = o.isLanding ? '#how-it-works' : './index.html#how-it-works';

    const themeSwitch =
      `<button type="button" class="theme-switch" id="aa-theme-switch" role="switch" aria-checked="${isDark}" aria-label="Dark mode">` +
      `<span class="theme-switch-icon" aria-hidden="true">${icon('sun', { size: 14 })}</span>` +
      `<span class="theme-switch-track" aria-hidden="true"><span class="theme-switch-thumb"></span></span>` +
      `<span class="theme-switch-icon" aria-hidden="true">${icon('moon', { size: 14 })}</span>` +
      `</button>`;

    const authBtn = (state && state.auth.mode === 'signed_in')
      ? `<button type="button" class="btn btn-sm" id="aa-auth-btn" data-action="signout">Sign Out</button>`
      : `<a class="btn btn-primary btn-sm" id="aa-auth-btn" href="./login.html">Sign In</a>`;

    return (
      `<header class="home-topbar">` +
      `<div class="home-topbar-inner">` +
      `<a class="home-brand" href="./index.html">` +
      `<span class="brand-mark">${icon('atlas', { size: 16, strokeWidth: 2 })}</span>` +
      `<span class="sparkle-mark" aria-hidden="true">✦</span>` +
      `<span>AccessAtlas</span>` +
      `</a>` +
      `<div class="header-controls">` +
      `<a class="home-nav-link" href="${howHref}">How It Works</a>` +
      `${themeSwitch}` +
      `${authBtn}` +
      `</div>` +
      `</div>` +
      `</header>`
    );
  }

  function wireHeaderControls() {
    const switchBtn = document.getElementById('aa-theme-switch');
    const authBtn = document.getElementById('aa-auth-btn');

    if (switchBtn && window.ACCESSATLAS_STATE) {
      switchBtn.addEventListener('click', function () {
        const next = window.ACCESSATLAS_STATE.toggleTheme();
        const isDark = next.prefs.theme === 'dark';
        switchBtn.setAttribute('aria-checked', String(isDark));
        announce(isDark ? 'Dark mode enabled' : 'Light mode enabled');
      });
    }

    if (authBtn && authBtn.getAttribute('data-action') === 'signout' && window.ACCESSATLAS_STATE) {
      authBtn.addEventListener('click', function () { window.ACCESSATLAS_STATE.signOut(); });
    }
  }

  /* --------------------------------------------------------------------------
   * Signed-In Sticky Full-Height Left Sidebar ONLY (Zero horizontal top navbar!)
   * ------------------------------------------------------------------------ */
  const NAV_ITEMS = [
    { id: 'quick-check', label: 'Quick Check', href: './workspace.html', iconName: 'zap' },
    { id: 'dashboard', label: 'Dashboard', href: './dashboard.html', iconName: 'grid' },
    { id: 'imported-files', label: 'Imported Files', href: './imported-files.html', iconName: 'file-text' },
    { id: 'dedup-hub', label: 'Deduplication Hub', href: './dedup-hub.html', iconName: 'layers', dynamicCount: 'fixes' },
    { id: 'dom-search', label: 'DOM Search & Contrast', href: './dom-search.html', iconName: 'code' },
    { id: 'export-settings', label: 'Export & Settings', href: './export-settings.html', iconName: 'settings' },
    { id: 'how-to-use', label: 'How to Use', href: './how-to-use.html', iconName: 'book-open' }
  ];

  function renderSidebarMarkup(activeNav) {
    const state = window.ACCESSATLAS_STATE ? window.ACCESSATLAS_STATE.get() : null;
    const isDark = Boolean(state && state.prefs.theme === 'dark');
    const target = state && state.prefs.wcagTarget === 'AAA' ? 'AAA' : 'AA';

    const navHtml = NAV_ITEMS.map(function (item) {
      const active = item.id === activeNav;
      let trailing = '';
      if (item.dynamicCount === 'fixes') {
        const fixCount = state && Array.isArray(state.templateFixes) ? state.templateFixes.length : 0;
        trailing = `<span class="nav-count">${fixCount}</span>`;
      }
      return (
        `<a class="nav-link${active ? ' is-active' : ''}" href="${item.href}"${active ? ' aria-current="page"' : ''}>` +
        `${icon(item.iconName, { size: 16 })}` +
        `<span class="grow">${escapeHtml(item.label)}</span>` +
        `${trailing}</a>`
      );
    }).join('');

    return (
      `<aside class="sidebar" id="aa-sidebar" aria-label="Primary navigation">` +
      `<a class="sidebar-brand" href="./workspace.html">` +
      `<span class="brand-mark">${icon('atlas', { size: 16, strokeWidth: 2 })}</span>` +
      `<span class="brand-meta"><span><span class="sparkle-mark" aria-hidden="true">✦</span> AccessAtlas</span><span class="brand-sub">WCAG 2.2 Auditor</span></span>` +
      `</a>` +
      `<div class="sidebar-section">` +
      `<div class="sidebar-section-label">Workspace</div>` +
      `<nav class="sidebar-nav">${navHtml}</nav>` +
      `</div>` +
      `<div class="sidebar-footer">` +
      `<div class="sidebar-wcag-toggle" role="group" aria-label="WCAG Target">` +
      `<button type="button" class="sidebar-wcag-btn" data-sidebar-wcag="AA" aria-pressed="${target === 'AA'}">WCAG AA</button>` +
      `<button type="button" class="sidebar-wcag-btn" data-sidebar-wcag="AAA" aria-pressed="${target === 'AAA'}">WCAG AAA</button>` +
      `</div>` +
      `<button type="button" class="sidebar-utility-btn" id="aa-sidebar-theme-btn" role="switch" aria-checked="${isDark}">` +
      `<span class="row" style="gap:var(--sp-2);">${icon(isDark ? 'moon' : 'sun', { size: 15 })}<span>${isDark ? 'Dark Mode' : 'Light Mode'}</span></span>` +
      `<span class="theme-switch-track" aria-hidden="true"><span class="theme-switch-thumb" style="${isDark ? 'transform:translateX(12px);background:var(--canvas);' : ''}"></span></span>` +
      `</button>` +
      `<button type="button" class="sidebar-utility-btn" id="aa-sidebar-signout-btn">` +
      `<span class="row" style="gap:var(--sp-2);">${icon('log-out', { size: 15 })}<span>Sign Out</span></span>` +
      `</button>` +
      `</div>` +
      `</aside>`
    );
  }

  function wireSidebarControls(onPrefChange) {
    document.querySelectorAll('[data-sidebar-wcag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextVal = btn.getAttribute('data-sidebar-wcag');
        window.ACCESSATLAS_STATE.setWcagTarget(nextVal);
        document.querySelectorAll('[data-sidebar-wcag]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-sidebar-wcag') === nextVal));
        });
        announce(`WCAG target set to ${nextVal}`);
        if (typeof onPrefChange === 'function') onPrefChange('wcagTarget', nextVal);
      });
    });

    const themeBtn = document.getElementById('aa-sidebar-theme-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        const next = window.ACCESSATLAS_STATE.toggleTheme();
        const isDark = next.prefs.theme === 'dark';
        themeBtn.setAttribute('aria-checked', String(isDark));
        themeBtn.innerHTML =
          `<span class="row" style="gap:var(--sp-2);">${icon(isDark ? 'moon' : 'sun', { size: 15 })}<span>${isDark ? 'Dark Mode' : 'Light Mode'}</span></span>` +
          `<span class="theme-switch-track" aria-hidden="true" style="${isDark ? 'background:var(--primary);' : ''}"><span class="theme-switch-thumb" style="${isDark ? 'transform:translateX(12px);' : ''}"></span></span>`;
        announce(isDark ? 'Dark mode enabled' : 'Light mode enabled');
        if (typeof onPrefChange === 'function') onPrefChange('theme', next.prefs.theme);
      });
    }

    const soBtn = document.getElementById('aa-sidebar-signout-btn');
    if (soBtn) {
      soBtn.addEventListener('click', function () { window.ACCESSATLAS_STATE.signOut(); });
    }

    const menuBtn = document.getElementById('aa-mobile-menu-btn');
    const sidebar = document.getElementById('aa-sidebar');
    if (menuBtn && sidebar) {
      menuBtn.addEventListener('click', function () {
        const isOpen = sidebar.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
          sidebar.classList.remove('is-open');
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.focus();
        }
      });
    }
  }

  function mountShell(options) {
    const opts = options || {};
    const target = document.getElementById(opts.targetId || 'aa-shell');
    if (!target) return null;

    const headHtml = opts.title && !opts.hidePageHead
      ? `<div class="workspace-page-head">` +
        `<div class="stack-sm" style="gap:4px;">` +
        `<h1 class="page-title">${escapeHtml(opts.title)}</h1>` +
        (opts.subtitle ? `<p class="text-sm text-muted">${escapeHtml(opts.subtitle)}</p>` : '') +
        `</div>` +
        (opts.headerActionsHtml ? `<div class="row-wrap no-print">${opts.headerActionsHtml}</div>` : '') +
        `</div>`
      : '';

    target.innerHTML =
      `<a class="skip-link" href="#aa-main">Skip to main content</a>` +
      `<div class="app-shell">` +
      `${renderSidebarMarkup(opts.activeNav || 'dashboard')}` +
      `<div class="main-area">` +
      `<div class="mobile-drawer-bar no-print">` +
      `<button type="button" class="btn btn-icon btn-sm" id="aa-mobile-menu-btn" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="aa-sidebar">${icon('menu', { size: 18 })}</button>` +
      `<span class="font-bold text-sm"><span class="sparkle-mark" aria-hidden="true">✦</span> AccessAtlas</span>` +
      `<span style="width:28px;"></span>` +
      `</div>` +
      `<main id="aa-main" class="${opts.mainClass || 'workspace'}" tabindex="-1">${headHtml}${opts.bodyHtml || ''}</main>` +
      `</div>` +
      `</div>`;

    wireSidebarControls(opts.onPrefChange);
    return document.getElementById('aa-main');
  }

  function guardSignedInPage(options) {
    const opts = options || {};
    const store = window.ACCESSATLAS_STATE;
    if (store && store.isSignedIn()) return true;

    const target = document.getElementById(opts.targetId || 'aa-shell');
    if (target) {
      target.innerHTML =
        `<a class="skip-link" href="#aa-main">Skip to main content</a>` +
        `${renderPublicHeaderMarkup({ isLanding: false })}` +
        `<main id="aa-main" class="guard-wrap" tabindex="-1">` +
        `<section class="card guard-card stack" aria-labelledby="guard-heading">` +
        `<span class="brand-mark" style="width:44px;height:44px;">${icon('lock', { size: 20 })}</span>` +
        `<div class="stack-sm" style="gap:var(--sp-2);">` +
        `<h1 id="guard-heading" class="page-title">Sign in to access this feature</h1>` +
        `<p class="text-sm text-muted">${escapeHtml(opts.message || 'Sign in to view saved audit history, deduplication cards, DOM search, and exports. Your Quick Check trial stays ready anytime.')}</p>` +
        `</div>` +
        `<div class="row-wrap" style="justify-content:center;gap:var(--sp-3);width:100%;">` +
        `<a class="btn" href="./workspace.html">Back to Quick Check</a>` +
        `<a class="btn btn-primary" href="./login.html">Sign In</a>` +
        `</div>` +
        `</section>` +
        `</main>`;
      wireHeaderControls();
    }
    return false;
  }

  /* --------------------------------------------------------------------------
   * Quick Audit Widget (STRICT Hidden-Until-Used + Real DOMParser + Trial Popup)
   * ------------------------------------------------------------------------ */
  function formatCategoriesSummary(selectedIds, isSignedIn) {
    if (!selectedIds || !selectedIds.length) return 'Color & Contrast';
    if (isSignedIn && selectedIds.indexOf('all') !== -1) return 'All (8)';
    if (selectedIds.length === 1) return getCategoryLabel(selectedIds[0]);
    return `${getCategoryLabel(selectedIds[0])} +${selectedIds.length - 1}`;
  }

  function mountQuickAuditWidget(containerOrId) {
    const container = typeof containerOrId === 'string'
      ? document.getElementById(containerOrId)
      : containerOrId;
    if (!container || !window.ACCESSATLAS_STATE || !window.ACCESSATLAS_DATA) return null;

    let dropdownOpen = false;
    let inlineError = '';
    let urlDraft = '';
    let isChecking = false;
    let lastCheckOutcome = null; // null until triggered in session
    let trialCheckedThisSession = false;

    function closeDropdown() {
      if (!dropdownOpen) return;
      dropdownOpen = false;
      const menu = container.querySelector('#qa-cat-menu');
      const btn = container.querySelector('#qa-cat-btn');
      if (menu) menu.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }

    function renderResultBlock(isSignedIn) {
      if (!lastCheckOutcome) return '';

      if (lastCheckOutcome.status === 'cors_blocked') {
        return (
          `<section class="card cors-card stack-sm" aria-live="polite">` +
          `<div class="row-between row-wrap">` +
          `<span class="badge badge-warning">${icon('alert-triangle', { size: 12 })}CORS Blocked</span>` +
          `<span class="text-xs mono text-muted">${escapeHtml(lastCheckOutcome.url)}</span>` +
          `</div>` +
          `<h2 class="card-title">Direct browser fetch was blocked</h2>` +
          `<p class="text-sm text-muted">${escapeHtml(lastCheckOutcome.message)}</p>` +
          `<div class="row-wrap" style="gap:var(--sp-2);">` +
          `<button type="button" class="btn btn-primary btn-sm" id="qa-paste-html-btn">${icon('code', { size: 14 })}Paste HTML</button>` +
          `<button type="button" class="btn btn-sm" id="qa-upload-html-btn">${icon('upload', { size: 14 })}Upload .html File</button>` +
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
          `<div class="row-between row-wrap" style="gap:var(--sp-2);">` +
          `<div class="row-wrap" style="gap:6px;">${renderSeverityBadge(f.severity)}${renderWcagBadge(f.wcag)}</div>` +
          `<code class="selector-tag">${escapeHtml(f.selector)}</code>` +
          `</div>` +
          `<p class="text-sm font-semibold">${escapeHtml(f.title)}</p>` +
          `<p class="text-xs text-muted">${escapeHtml(f.description)}</p>` +
          `</div>`
        );
      }).join('');

      return (
        `<section class="card stack" aria-live="polite">` +
        `<div class="row-between row-wrap">` +
        `<div class="stack-sm" style="gap:2px;">` +
        `<span class="eyebrow">Real DOMParser Result</span>` +
        `<h2 class="section-title">${escapeHtml(r.sourceLabel)}</h2>` +
        `</div>` +
        `<span class="badge ${scoreCls} tabular">${icon(scoreIcon, { size: 12 })}Score ${r.score}/100</span>` +
        `</div>` +
        `<div class="row-wrap" style="gap:var(--sp-2);">` +
        `<span class="badge badge-neutral tabular">${icon('alert-circle', { size: 12 })}${r.totalViolations} finding${r.totalViolations === 1 ? '' : 's'}</span>` +
        `<span class="badge badge-critical tabular">${icon('alert-circle', { size: 12 })}${r.criticalCount} critical</span>` +
        `<span class="badge badge-warning tabular">${icon('alert-triangle', { size: 12 })}${r.seriousCount} serious</span>` +
        `</div>` +
        (previewFindings || `<p class="text-sm text-muted">No accessibility issues detected in the selected category scope.</p>`) +
        (isSignedIn
          ? `<div class="row-wrap" style="justify-content:flex-end;"><a class="btn btn-primary btn-sm" href="./dedup-hub.html">Open Deduplication Hub ${icon('arrow-right', { size: 14 })}</a></div>`
          : '') +
        `</section>`
      );
    }

    function render() {
      const state = window.ACCESSATLAS_STATE.get();
      const quota = window.ACCESSATLAS_STATE.getQuotaStatus();
      const isSignedIn = quota.isSignedIn;
      const categories = window.ACCESSATLAS_DATA.CATEGORIES;
      const queue = state.readyToCheckUrls || [];
      const catSummary = formatCategoriesSummary(state.selectedCategories, isSignedIn);

      const catOptionsHtml = categories.map(function (cat) {
        const isAll = cat.id === 'all';
        const isSelected = state.selectedCategories.indexOf(cat.id) !== -1;

        if (!isSignedIn && isAll) {
          return (
            `<button type="button" class="cat-option is-locked" data-cat-locked="true" role="menuitem">` +
            `<span class="grow">${escapeHtml(cat.label)} (8 categories)</span>` +
            `${renderLockPill('Sign in')}` +
            `</button>`
          );
        }

        if (!isSignedIn) {
          return (
            `<button type="button" class="cat-option${isSelected ? ' is-selected' : ''}" data-cat-id="${escapeHtml(cat.id)}" role="menuitemradio" aria-checked="${isSelected}">` +
            `<span class="cat-radio" aria-hidden="true">${isSelected ? '<span class="cat-radio-dot"></span>' : ''}</span>` +
            `<span class="grow">${escapeHtml(cat.label)}</span>` +
            `</button>`
          );
        }

        return (
          `<label class="cat-option${isSelected ? ' is-selected' : ''}">` +
          `<input type="checkbox" class="cat-checkbox" data-cat-check="${escapeHtml(cat.id)}"${isSelected ? ' checked' : ''} />` +
          `<span class="grow">${escapeHtml(cat.label)}</span>` +
          `</label>`
        );
      }).join('');

      const target = state.prefs.wcagTarget === 'AAA' ? 'AAA' : 'AA';

      const metaBelowBar = !isSignedIn
        ? `<div class="trial-meta-row" aria-label="Trial status">` +
          `<span class="badge ${quota.checksRemaining === 0 ? 'badge-critical' : 'badge-neutral'} tabular">${icon(quota.checksRemaining === 0 ? 'alert-circle' : 'zap', { size: 12 })}Checks left: ${quota.checksRemaining}</span>` +
          `<span class="badge ${quota.importsRemaining === 0 ? 'badge-critical' : 'badge-neutral'} tabular">${icon(quota.importsRemaining === 0 ? 'alert-circle' : 'upload', { size: 12 })}Imports left: ${quota.importsRemaining}</span>` +
          `<div class="inline-wcag-toggle" role="group" aria-label="WCAG level">` +
          `<button type="button" class="inline-wcag-btn" data-qa-wcag="AA" aria-pressed="${target === 'AA'}">WCAG AA</button>` +
          `<button type="button" class="inline-wcag-btn" data-qa-wcag="AAA" aria-pressed="${target === 'AAA'}">AAA</button>` +
          `</div>` +
          `</div>`
        : `<p class="text-xs text-muted" style="text-align:center;">Up to 15 URLs/file · .xml, .csv, .txt, .json, or .html</p>`;

      // STRICT Hidden-Until-Used: Ready to Check block renders ONLY when queue has items!
      const queueBlockHtml = queue.length > 0
        ? `<section class="qa-queue-section" aria-labelledby="qa-queue-heading">` +
          `<div class="row-between row-wrap" style="gap:var(--sp-3);">` +
          `<div class="row" style="gap:var(--sp-2);">` +
          `<h2 class="section-title" id="qa-queue-heading">Ready to Check</h2>` +
          `<span class="badge badge-neutral tabular">${icon('layers', { size: 12 })}${queue.length}</span>` +
          `</div>` +
          `<div class="row-wrap" style="gap:var(--sp-2);">` +
          (isSignedIn
            ? `<button type="button" class="btn btn-sm" id="qa-batch-btn">${icon('zap', { size: 14 })}Batch: Check Next 2</button>`
            : `<button type="button" class="btn btn-sm is-locked" id="qa-batch-btn">${icon('zap', { size: 14 })}<span>Batch: Check Next 2</span>${renderLockPill('Sign in')}</button>`) +
          `<button type="button" class="btn btn-sm" id="qa-clear-btn">${icon('trash', { size: 14 })}Clear All</button>` +
          `</div>` +
          `</div>` +
          `<div class="queue-grid">` +
          queue.map(function (entry) {
            const info = splitUrlDisplay(entry.url);
            const hasScore = entry.score !== null && Number.isFinite(Number(entry.score));
            const isCors = entry.status === 'cors_blocked';
            const badgeHtml = isCors
              ? `<span class="badge badge-warning">${icon('alert-triangle', { size: 12 })}CORS Blocked</span>`
              : hasScore
                ? `<span class="badge ${entry.score >= 85 ? 'badge-success' : entry.score >= 70 ? 'badge-warning' : 'badge-critical'} tabular">${icon(entry.score >= 85 ? 'check-circle' : 'alert-triangle', { size: 12 })}Score ${entry.score}</span>`
                : `<span class="badge badge-neutral">${icon('clock', { size: 12 })}Queued</span>`;
            const timeText = entry.checkedAt ? `Checked ${formatShortDate(entry.checkedAt)}` : 'Not checked yet';

            return (
              `<article class="queue-card">` +
              `<div class="row-between" style="align-items:flex-start;gap:var(--sp-2);">` +
              `<div class="stack-sm grow" style="gap:2px;min-width:0;">` +
              `<span class="queue-domain">${escapeHtml(info.domain)}</span>` +
              `<span class="queue-path" title="${escapeHtml(entry.url)}">${escapeHtml(info.path)}</span>` +
              `</div>` +
              `<button type="button" class="btn btn-ghost btn-icon btn-sm" data-remove-url="${escapeHtml(entry.url)}" aria-label="Remove ${escapeHtml(entry.url)}">${icon('x', { size: 14 })}</button>` +
              `</div>` +
              `<div class="row-between">${badgeHtml}<span class="text-xs text-muted tabular">${escapeHtml(timeText)}</span></div>` +
              `<div class="row" style="gap:var(--sp-2);margin-top:auto;padding-top:var(--sp-2);border-top:1px solid var(--border);">` +
              `<button type="button" class="btn btn-sm grow" data-check-url="${escapeHtml(entry.url)}">${hasScore || isCors ? 'Re-check' : 'Check'}</button>` +
              (isSignedIn ? `<a class="btn btn-tonal btn-sm grow" href="./dedup-hub.html">View Report</a>` : '') +
              `</div>` +
              `</article>`
            );
          }).join('') +
          `</div>` +
          `</section>`
        : '';

      const footnoteHtml = (!isSignedIn && trialCheckedThisSession)
        ? `<p class="trial-footnote">Sign in to save history, run batch checks, view Deduplication Cards, and export reports.</p>`
        : '';

      container.innerHTML =
        `<div class="qa-widget">` +
        `<form class="qa-pill-bar" id="qa-form" novalidate>` +
        `<span class="qa-pill-icon" aria-hidden="true">${icon('link', { size: 16 })}</span>` +
        `<label for="qa-url-input" class="sr-only">Website URL to audit</label>` +
        `<input id="qa-url-input" class="qa-url-input" type="url" inputmode="url" placeholder="https://example.com/" value="${escapeHtml(urlDraft)}" autocomplete="url" />` +
        `<div class="qa-cat-wrap">` +
        `<button type="button" class="qa-cat-btn" id="qa-cat-btn" aria-haspopup="true" aria-expanded="${dropdownOpen}" aria-controls="qa-cat-menu">` +
        `<span>Categories: <strong>${escapeHtml(catSummary)}</strong></span>` +
        `${icon('chevron-down', { size: 14 })}` +
        `</button>` +
        `<div class="qa-cat-menu" id="qa-cat-menu" role="menu"${dropdownOpen ? '' : ' hidden'}>` +
        `<div class="qa-cat-menu-header">${isSignedIn ? 'Select categories to audit' : 'Trial: 1 category per check'}</div>` +
        `${catOptionsHtml}` +
        `</div>` +
        `</div>` +
        `<input type="file" id="qa-file-input" accept=".xml,.csv,.txt,.json,.html,.htm" class="sr-only" />` +
        `<button type="button" class="btn btn-ghost btn-icon qa-attach-btn" id="qa-attach-btn" title="Import URL list or .html file" aria-label="Import URL list or HTML file">${icon('paperclip', { size: 16 })}</button>` +
        `<button type="submit" class="btn btn-primary qa-check-btn" id="qa-check-btn"${isChecking ? ' disabled' : ''}>${isChecking ? 'Checking...' : 'Check'}</button>` +
        `</form>` +
        (inlineError ? `<p class="qa-inline-error" role="alert">${icon('alert-circle', { size: 14 })}<span>${escapeHtml(inlineError)}</span></p>` : '') +
        `${metaBelowBar}` +
        `${renderResultBlock(isSignedIn)}` +
        `${queueBlockHtml}` +
        `${footnoteHtml}` +
        `</div>`;

      bindEvents();
    }

    function runHtmlAudit(htmlStr, sourceLabel) {
      if (!window.ACCESSATLAS_AUDITOR) {
        showToast({ message: 'DOMParser auditor engine is not available on this page.', variant: 'warning' });
        return;
      }
      const state = window.ACCESSATLAS_STATE.get();
      const result = window.ACCESSATLAS_AUDITOR.auditHtmlString(htmlStr, sourceLabel, state.selectedCategories);
      window.ACCESSATLAS_STATE.saveAuditResult(result);
      window.ACCESSATLAS_STATE.addCrawlRun({
        site: sourceLabel,
        pagesScanned: 1,
        rawViolations: result.totalViolations,
        criticalCount: result.criticalCount,
        score: result.score,
        trigger: 'HTML DOMParser audit'
      });
      lastCheckOutcome = { status: 'ok', result };
      if (!window.ACCESSATLAS_STATE.isSignedIn()) trialCheckedThisSession = true;
      render();
      showToast({
        message: `Audited ${sourceLabel}: ${result.totalViolations} real finding${result.totalViolations === 1 ? '' : 's'} (Score ${result.score}/100).`,
        variant: 'success',
        duration: 4800
      });
    }

    function performUrlCheck(rawUrl) {
      const normalized = window.ACCESSATLAS_STATE.normalizeUrlString(rawUrl);
      if (!normalized) {
        inlineError = 'Enter a valid website URL (for example, https://example.com/).';
        render();
        const input = container.querySelector('#qa-url-input');
        if (input) input.focus();
        return false;
      }

      const checkQuota = window.ACCESSATLAS_STATE.consumeCheckQuota(1);
      if (!checkQuota.allowed) {
        openDailyLimitModal('checks');
        return false;
      }

      inlineError = '';
      urlDraft = '';
      isChecking = true;
      render();

      const state = window.ACCESSATLAS_STATE.get();
      window.ACCESSATLAS_AUDITOR.auditUrlWithFetch(normalized, state.selectedCategories).then(function (result) {
        isChecking = false;
        if (!window.ACCESSATLAS_STATE.isSignedIn()) trialCheckedThisSession = true;

        if (result.status === 'cors_blocked') {
          window.ACCESSATLAS_STATE.updateQueueItem(normalized, {
            status: 'cors_blocked',
            score: null,
            checkedAt: new Date().toISOString(),
            note: result.message
          });
          lastCheckOutcome = result;
          render();
          showToast({ message: result.message, variant: 'warning', duration: 6000 });
          return;
        }

        window.ACCESSATLAS_STATE.saveAuditResult(result);
        window.ACCESSATLAS_STATE.updateQueueItem(normalized, {
          status: 'checked',
          score: result.score,
          checkedAt: result.auditedAt,
          violationCount: result.totalViolations,
          categories: state.selectedCategories
        });
        window.ACCESSATLAS_STATE.addCrawlRun({
          site: normalized,
          pagesScanned: 1,
          rawViolations: result.totalViolations,
          criticalCount: result.criticalCount,
          score: result.score,
          trigger: 'URL fetch DOM audit'
        });
        lastCheckOutcome = { status: 'ok', result };
        render();
        showToast({
          message: `Audited ${splitUrlDisplay(normalized).domain}: ${result.totalViolations} real finding${result.totalViolations === 1 ? '' : 's'} (Score ${result.score}).`,
          variant: 'success',
          duration: 5000
        });
      });
      return true;
    }

    function handleFileImport(file) {
      if (!file) return;
      const quota = window.ACCESSATLAS_STATE.getQuotaStatus();
      if (!quota.isSignedIn && quota.importsRemaining <= 0) {
        openDailyLimitModal('imports');
        return;
      }

      window.ACCESSATLAS_STATE.parseUploadedFile(file).then(function (result) {
        if (result.isHtmlFile) {
          const freshQuota = window.ACCESSATLAS_STATE.getQuotaStatus();
          if (!freshQuota.isSignedIn && freshQuota.checksRemaining <= 0) {
            openDailyLimitModal('checks');
            return;
          }
          if (!freshQuota.isSignedIn && freshQuota.importsRemaining <= 0) {
            openDailyLimitModal('imports');
            return;
          }
          window.ACCESSATLAS_STATE.consumeCheckQuota(1);
          window.ACCESSATLAS_STATE.consumeImportQuota(1);

          window.ACCESSATLAS_STATE.recordImport({
            fileName: result.fileName,
            fileType: result.fileType,
            urlCount: 1,
            totalFound: 1,
            duplicateCount: 0,
            capped: false,
            urls: []
          });
          runHtmlAudit(result.htmlContent, result.fileName);
          return;
        }

        if (!result.totalFound) {
          showToast({ message: `No valid URLs found in ${result.fileName}.`, variant: 'warning', duration: 4500 });
          return;
        }

        const dupTotal = result.duplicateInFileCount + result.duplicateInQueueCount;
        if (!result.newUrls.length) {
          showToast({ message: `All ${result.totalFound} URLs in ${result.fileName} are already queued.`, variant: 'warning', duration: 4500 });
          return;
        }

        const commitImport = function (urlsToAdd, wasCapped) {
          const impQuota = window.ACCESSATLAS_STATE.consumeImportQuota(1);
          if (!impQuota.allowed) { openDailyLimitModal('imports'); return; }
          const addedRes = window.ACCESSATLAS_STATE.addReadyUrls(urlsToAdd);
          window.ACCESSATLAS_STATE.recordImport({
            fileName: result.fileName,
            fileType: result.fileType,
            urlCount: addedRes.added,
            totalFound: result.totalFound,
            duplicateCount: dupTotal,
            capped: Boolean(wasCapped),
            urls: urlsToAdd
          });
          render();
          showToast({
            message: `Imported ${addedRes.added} URL${addedRes.added === 1 ? '' : 's'} from ${result.fileName}${dupTotal ? ` (${dupTotal} duplicate${dupTotal === 1 ? '' : 's'} skipped)` : ''}.`,
            variant: 'success',
            duration: 5000
          });
        };

        if (result.totalFound > quota.maxUrlsPerFile) {
          openOverLimitFileModal({
            fileName: result.fileName,
            totalFound: result.totalFound,
            cap: quota.maxUrlsPerFile,
            onImportCapped(cap) { commitImport(result.newUrls.slice(0, cap), true); }
          });
          return;
        }
        commitImport(result.newUrls, false);
      }).catch(function (err) {
        showToast({ message: err && err.message ? err.message : 'Unable to import file.', variant: 'critical', duration: 5000 });
      });
    }

    function bindEvents() {
      const form = container.querySelector('#qa-form');
      const urlInput = container.querySelector('#qa-url-input');
      const catBtn = container.querySelector('#qa-cat-btn');
      const catMenu = container.querySelector('#qa-cat-menu');
      const attachBtn = container.querySelector('#qa-attach-btn');
      const fileInput = container.querySelector('#qa-file-input');
      const batchBtn = container.querySelector('#qa-batch-btn');
      const clearBtn = container.querySelector('#qa-clear-btn');
      const pasteBtn = container.querySelector('#qa-paste-html-btn');
      const uploadHtmlBtn = container.querySelector('#qa-upload-html-btn');

      if (urlInput) {
        urlInput.addEventListener('input', function () {
          urlDraft = urlInput.value;
          if (inlineError) {
            inlineError = '';
            const errEl = container.querySelector('.qa-inline-error');
            if (errEl) errEl.remove();
          }
        });
      }

      if (form) {
        form.addEventListener('submit', function (event) {
          event.preventDefault();
          closeDropdown();
          performUrlCheck(urlInput ? urlInput.value : urlDraft);
        });
      }

      if (catBtn && catMenu) {
        catBtn.addEventListener('click', function (event) {
          event.stopPropagation();
          dropdownOpen = !dropdownOpen;
          catMenu.hidden = !dropdownOpen;
          catBtn.setAttribute('aria-expanded', String(dropdownOpen));
        });
        catMenu.addEventListener('click', function (event) { event.stopPropagation(); });
      }

      container.querySelectorAll('[data-cat-locked]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          closeDropdown();
          openSignInModal('All 8 WCAG Categories');
        });
      });

      container.querySelectorAll('[data-cat-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          window.ACCESSATLAS_STATE.toggleCategory(btn.getAttribute('data-cat-id'));
          dropdownOpen = false;
          render();
          const nextBtn = container.querySelector('#qa-cat-btn');
          if (nextBtn) nextBtn.focus();
        });
      });

      container.querySelectorAll('[data-cat-check]').forEach(function (input) {
        input.addEventListener('change', function () {
          const id = input.getAttribute('data-cat-check');
          window.ACCESSATLAS_STATE.toggleCategory(id);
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
          window.ACCESSATLAS_STATE.setWcagTarget(btn.getAttribute('data-qa-wcag'));
          render();
        });
      });

      function triggerFilePicker() {
        const quota = window.ACCESSATLAS_STATE.getQuotaStatus();
        if (!quota.isSignedIn && quota.importsRemaining <= 0) {
          openDailyLimitModal('imports');
          return;
        }
        const openPicker = function () {
          if (fileInput) {
            fileInput.value = '';
            fileInput.click();
          }
        };
        if (!quota.isSignedIn) {
          openTrialImportInfoModal(openPicker);
        } else {
          openPicker();
        }
      }

      if (attachBtn && fileInput) {
        attachBtn.addEventListener('click', triggerFilePicker);
        fileInput.addEventListener('change', function () {
          if (fileInput.files && fileInput.files[0]) handleFileImport(fileInput.files[0]);
        });
      }

      if (pasteBtn) {
        pasteBtn.addEventListener('click', function () {
          const defaultLabel = lastCheckOutcome && lastCheckOutcome.url ? lastCheckOutcome.url : 'Pasted HTML';
          openPasteHtmlModal(defaultLabel, runHtmlAudit);
        });
      }

      if (uploadHtmlBtn) {
        uploadHtmlBtn.addEventListener('click', triggerFilePicker);
      }

      if (batchBtn) {
        batchBtn.addEventListener('click', function () {
          if (!window.ACCESSATLAS_STATE.isSignedIn()) {
            openSignInModal('Batch: Check Next 2');
            return;
          }
          const q = window.ACCESSATLAS_STATE.get().readyToCheckUrls || [];
          const unchecked = q.filter(function (entry) { return entry.status !== 'checked'; });
          const targets = (unchecked.length ? unchecked : q).slice(0, 2);
          targets.forEach(function (entry) { performUrlCheck(entry.url); });
        });
      }

      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          openConfirmModal({
            eyebrow: 'Clear Queue',
            title: 'Clear all URLs from Ready to Check?',
            body: 'This removes queued URLs from your current list. Your Imported Files history will not be erased.',
            confirmLabel: 'Clear Queue',
            onConfirm() {
              window.ACCESSATLAS_STATE.clearReadyUrls();
              render();
              showToast({ message: 'Queue cleared. Imported files history preserved.', variant: 'success', duration: 3600 });
            }
          });
        });
      }

      container.querySelectorAll('[data-check-url]').forEach(function (btn) {
        btn.addEventListener('click', function () { performUrlCheck(btn.getAttribute('data-check-url')); });
      });

      container.querySelectorAll('[data-remove-url]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const url = btn.getAttribute('data-remove-url');
          window.ACCESSATLAS_STATE.removeReadyUrl(url);
          render();
          showToast({
            message: `Removed ${splitUrlDisplay(url).domain} from queue.`,
            duration: 6000,
            undoLabel: 'Undo',
            onUndo() { window.ACCESSATLAS_STATE.undoLastAction(); render(); }
          });
        });
      });
    }

    document.addEventListener('click', function () { if (dropdownOpen) closeDropdown(); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && dropdownOpen) {
        closeDropdown();
        const btn = container.querySelector('#qa-cat-btn');
        if (btn) btn.focus();
      }
    });

    render();
    return { refresh: render };
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.ACCESSATLAS_STATE && typeof window.ACCESSATLAS_STATE.consumePendingToast === 'function') {
      const msg = window.ACCESSATLAS_STATE.consumePendingToast();
      if (msg) showToast({ message: msg, variant: 'success', duration: 6000 });
    }
  });

  window.ACCESSATLAS_UI = {
    NAV_ITEMS,
    icon,
    escapeHtml,
    renderLockPill,
    renderSeverityBadge,
    renderWcagBadge,
    computeContrastRatio,
    formatNumber,
    formatShortDate,
    splitUrlDisplay,
    showToast,
    copyText,
    announce,
    openModal,
    closeActiveModal,
    openSignInModal,
    openDailyLimitModal,
    openOverLimitFileModal,
    openTrialImportInfoModal,
    openPasteHtmlModal,
    openConfirmModal,
    renderPublicHeaderMarkup,
    wireHeaderControls,
    renderSidebarMarkup,
    wireSidebarControls,
    mountShell,
    guardSignedInPage,
    mountQuickAuditWidget
  };

  window.icon = icon;
})();

/* AccessAtlas Mobile Companion — Persistent State Store & SHA-256 Auth Registry
 * State Key: accessatlas_app_state_v1 (independent of any desktop workspace).
 * User Registry Key: accessatlas_app_users_v1 (ZERO pre-seeded accounts).
 * Fresh sessions start 100% empty with zero demo data.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'accessatlas_app_state_v1';
  const USERS_KEY = 'accessatlas_app_users_v1';

  const LIMITS = {
    guest: { checksPerDay: 3, importsPerDay: 1, maxUrlsPerFile: 5 },
    trial: { checksPerDay: 3, importsPerDay: 1, maxUrlsPerFile: 5 },
    signed_in: { checksPerDay: Infinity, importsPerDay: Infinity, maxUrlsPerFile: 15 }
  };

  function getTodayString() {
    return new Date().toDateString();
  }

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  /* SHA-256 Password Hashing (Web Crypto API + Pure-JS Offline file:// Fallback) */
  function pureJsSha256(ascii) {
    const rightRotate = function (value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    };
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const utf8 = unescape(encodeURIComponent(String(ascii)));
    const asciiBitLength = utf8.length * 8;

    let hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};

    for (let candidate = 2; primeCounter < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        primeCounter += 1;
      }
    }

    let padded = utf8 + '\x80';
    while ((padded.length % 64) - 56) padded += '\x00';
    for (let i = 0; i < padded.length; i += 1) {
      const j = padded.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      hash = hash.slice(0, 8);
      for (let i = 0; i < 64; i += 1) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i += 1) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i += 1) {
      for (let j = 3; j + 1; j -= 1) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  async function hashPassword(password) {
    const input = String(password || '');
    if (
      typeof crypto !== 'undefined' &&
      crypto &&
      crypto.subtle &&
      typeof crypto.subtle.digest === 'function' &&
      typeof TextEncoder !== 'undefined'
    ) {
      try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
        return Array.from(new Uint8Array(buf))
          .map(function (b) { return b.toString(16).padStart(2, '0'); })
          .join('');
      } catch (_err) {
        return pureJsSha256(input);
      }
    }
    return pureJsSha256(input);
  }

  function readUsers() {
    try {
      const raw = window.localStorage.getItem(USERS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function writeUsers(users) {
    try {
      window.localStorage.setItem(USERS_KEY, JSON.stringify(Array.isArray(users) ? users : []));
    } catch (_err) {
      // Storage unavailable.
    }
  }

  function normalizeAuthMode(mode) {
    if (mode === 'signed_in' || mode === 'member') return 'signed_in';
    if (mode === 'trial') return 'trial';
    return 'guest';
  }

  function normalizeUrlString(rawUrl) {
    const trimmed = String(rawUrl || '').trim().replace(/^["'`]+|["'`,;]+$/g, '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
    return '';
  }

  function getQueueUrl(entry) {
    return typeof entry === 'string' ? entry : entry && entry.url ? entry.url : '';
  }

  function normalizeQueueItem(entry) {
    if (!entry) return null;
    const url = normalizeUrlString(getQueueUrl(entry));
    if (!url) return null;
    if (typeof entry === 'string') {
      return { url, score: null, checkedAt: null, status: 'ready', violationCount: null, categories: [], addedAt: new Date().toISOString() };
    }
    return {
      url,
      score: entry.score !== null && entry.score !== undefined && Number.isFinite(Number(entry.score)) ? Number(entry.score) : null,
      checkedAt: typeof entry.checkedAt === 'string' ? entry.checkedAt : null,
      status: entry.status === 'checked' || entry.status === 'cors_blocked' ? entry.status : 'ready',
      violationCount: Number.isFinite(Number(entry.violationCount)) ? Number(entry.violationCount) : null,
      categories: Array.isArray(entry.categories) ? entry.categories : [],
      addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : new Date().toISOString()
    };
  }

  function createDefaultState() {
    return {
      auth: { mode: 'guest', name: '', email: '', role: 'agency_dev', hadTrialData: false },
      prefs: { theme: 'light', highContrast: false, largeText: false, wcagTarget: 'AA' },
      quota: { date: getTodayString(), checksUsed: 0, importsUsed: 0 },
      selectedCategories: ['color'],
      activeSite: '',
      readyToCheckUrls: [],
      importedFilesHistory: [],
      auditResults: [],
      templateFixes: [],
      domIndex: [],
      crawlRuns: [],
      resolvedFixIds: [],
      falsePositiveFixIds: [],
      readAlertIds: [],
      lastUndoItem: null,
      pendingMigrationToast: false
    };
  }

  function sanitizeArray(val, fallback) {
    return Array.isArray(val) ? val : fallback;
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;
    const auth = raw.auth && typeof raw.auth === 'object' ? raw.auth : {};
    const prefs = raw.prefs && typeof raw.prefs === 'object' ? raw.prefs : {};
    const quota = raw.quota && typeof raw.quota === 'object' ? raw.quota : {};
    const today = getTodayString();
    const sameDay = quota.date === today;

    const seen = new Set();
    const queue = [];
    sanitizeArray(raw.readyToCheckUrls, []).forEach(function (entry) {
      const item = normalizeQueueItem(entry);
      if (item && !seen.has(item.url.toLowerCase())) {
        seen.add(item.url.toLowerCase());
        queue.push(item);
      }
    });

    const mode = normalizeAuthMode(auth.mode);
    let selectedCategories = sanitizeArray(raw.selectedCategories, ['color']).filter(Boolean);
    if (!selectedCategories.length) selectedCategories = ['color'];
    if (mode !== 'signed_in') {
      const nonAll = selectedCategories.filter(function (id) { return id !== 'all'; });
      selectedCategories = nonAll.length ? [nonAll[0]] : ['color'];
    }

    return {
      auth: {
        mode,
        name: typeof auth.name === 'string' ? auth.name : '',
        email: typeof auth.email === 'string' ? auth.email : '',
        role: auth.role === 'client_readonly' ? 'client_readonly' : 'agency_dev',
        hadTrialData: Boolean(auth.hadTrialData)
      },
      prefs: {
        theme: prefs.theme === 'dark' ? 'dark' : 'light',
        highContrast: Boolean(prefs.highContrast),
        largeText: Boolean(prefs.largeText),
        wcagTarget: prefs.wcagTarget === 'AAA' ? 'AAA' : 'AA'
      },
      quota: {
        date: today,
        checksUsed: sameDay && Number.isFinite(Number(quota.checksUsed)) ? Math.max(0, Number(quota.checksUsed)) : 0,
        importsUsed: sameDay && Number.isFinite(Number(quota.importsUsed)) ? Math.max(0, Number(quota.importsUsed)) : 0
      },
      selectedCategories,
      activeSite: typeof raw.activeSite === 'string' ? raw.activeSite : '',
      readyToCheckUrls: queue,
      importedFilesHistory: sanitizeArray(raw.importedFilesHistory, []),
      auditResults: sanitizeArray(raw.auditResults, []),
      templateFixes: sanitizeArray(raw.templateFixes, []),
      domIndex: sanitizeArray(raw.domIndex, []),
      crawlRuns: sanitizeArray(raw.crawlRuns, []),
      resolvedFixIds: sanitizeArray(raw.resolvedFixIds, []),
      falsePositiveFixIds: sanitizeArray(raw.falsePositiveFixIds, []),
      readAlertIds: sanitizeArray(raw.readAlertIds, []),
      lastUndoItem: raw.lastUndoItem && typeof raw.lastUndoItem === 'object' ? raw.lastUndoItem : null,
      pendingMigrationToast: Boolean(raw.pendingMigrationToast)
    };
  }

  function readStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (_err) {
      return createDefaultState();
    }
  }

  function writeStorage(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Storage unavailable.
    }
  }

  function applyPrefsToDOM(prefs) {
    const root = document.documentElement;
    const p = prefs || (currentState ? currentState.prefs : null);
    if (!root || !p) return;
    root.setAttribute('data-theme', p.theme === 'dark' ? 'dark' : 'light');
    root.setAttribute('data-high-contrast', p.highContrast ? 'true' : 'false');
    root.setAttribute('data-large-text', p.largeText ? 'true' : 'false');
    root.setAttribute('data-wcag-target', p.wcagTarget === 'AAA' ? 'AAA' : 'AA');
  }

  let currentState = readStorage();
  applyPrefsToDOM(currentState.prefs);

  function commit(meta) {
    writeStorage(currentState);
    applyPrefsToDOM(currentState.prefs);
    window.dispatchEvent(
      new CustomEvent('accessatlas:appstate', { detail: { state: clone(currentState), meta: meta || {} } })
    );
    return clone(currentState);
  }

  function ensureQuotaDate() {
    const today = getTodayString();
    if (currentState.quota.date !== today) {
      currentState.quota = { date: today, checksUsed: 0, importsUsed: 0 };
      writeStorage(currentState);
    }
  }

  function detectTrialData(state) {
    const s = state || currentState;
    return (
      s.auth.hadTrialData ||
      s.readyToCheckUrls.length > 0 ||
      s.importedFilesHistory.length > 0 ||
      s.auditResults.length > 0 ||
      s.templateFixes.length > 0 ||
      s.resolvedFixIds.length > 0 ||
      s.falsePositiveFixIds.length > 0 ||
      s.crawlRuns.length > 0 ||
      s.quota.checksUsed > 0 ||
      s.quota.importsUsed > 0
    );
  }

  function rebuildAggregates() {
    if (window.ACCESSATLAS_AUDITOR && typeof window.ACCESSATLAS_AUDITOR.aggregateTemplateFixes === 'function') {
      const agg = window.ACCESSATLAS_AUDITOR.aggregateTemplateFixes(currentState.auditResults);
      currentState.templateFixes = agg.templateFixes;
      currentState.domIndex = agg.domIndex;
    }
  }

  function getRealAlerts() {
    if (window.ACCESSATLAS_AUDITOR && typeof window.ACCESSATLAS_AUDITOR.aggregateTemplateFixes === 'function') {
      return window.ACCESSATLAS_AUDITOR.aggregateTemplateFixes(currentState.auditResults).alerts || [];
    }
    return (currentState.templateFixes || []).map(function (fix) {
      return {
        id: `ALT-${fix.id}`,
        fixId: fix.id,
        severity: fix.severity,
        site: (fix.affectedUrls && fix.affectedUrls[0]) || fix.template || 'Audited HTML',
        title: fix.title,
        summary: `${fix.wcag} on ${fix.selector}`,
        createdAt: fix.createdAt || new Date().toISOString()
      };
    });
  }

  function extractUrlsFromJson(parsed, out) {
    if (!parsed) return;
    if (typeof parsed === 'string') {
      const u = normalizeUrlString(parsed);
      if (u) out.push(u);
      return;
    }
    if (Array.isArray(parsed)) {
      parsed.forEach(function (item) { extractUrlsFromJson(item, out); });
      return;
    }
    if (typeof parsed === 'object') {
      ['urls', 'url', 'loc', 'pages', 'items', 'links', 'href'].forEach(function (key) {
        if (key in parsed) extractUrlsFromJson(parsed[key], out);
      });
    }
  }

  function parseUploadedFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('No file selected.'));
        return;
      }
      const fileName = String(file.name || 'import.txt');
      const extMatch = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
      const fileType = extMatch ? extMatch[1] : 'txt';
      if (['xml', 'csv', 'txt', 'json', 'html', 'htm'].indexOf(fileType) === -1) {
        reject(new Error('Unsupported file type. Choose .xml, .csv, .txt, .json, or .html.'));
        return;
      }

      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read file.')); };
      reader.onload = function () {
        const rawText = String(reader.result || '');
        if (fileType === 'html' || fileType === 'htm') {
          resolve({
            isHtmlFile: true,
            fileName,
            fileType,
            htmlContent: rawText,
            totalFound: 1,
            allUniqueUrls: [],
            newUrls: [],
            duplicateInFileCount: 0,
            duplicateInQueueCount: 0
          });
          return;
        }

        const rawCandidates = [];
        if (fileType === 'xml') {
          try {
            const doc = new DOMParser().parseFromString(rawText, 'application/xml');
            const locs = doc.getElementsByTagName('loc');
            for (let i = 0; i < locs.length; i += 1) {
              const u = normalizeUrlString(locs[i].textContent);
              if (u) rawCandidates.push(u);
            }
          } catch (_err) {
            // Fallback below.
          }
          if (!rawCandidates.length) {
            const matches = rawText.match(/<loc[^>]*>([\s\S]*?)<\/loc>/gi) || [];
            matches.forEach(function (tag) {
              const u = normalizeUrlString(tag.replace(/<\/?loc[^>]*>/gi, '').trim());
              if (u) rawCandidates.push(u);
            });
          }
        } else if (fileType === 'json') {
          try {
            extractUrlsFromJson(JSON.parse(rawText), rawCandidates);
          } catch (_err) {
            reject(new Error('Invalid JSON file. Provide an array of URLs or objects with a "url" field.'));
            return;
          }
        } else {
          rawText.split(/\r?\n/).forEach(function (line) {
            line.split(/[,\t;]+/).forEach(function (cell) {
              const u = normalizeUrlString(cell);
              if (u) rawCandidates.push(u);
            });
          });
        }

        const fileSet = new Set();
        const uniqueInFile = [];
        let duplicateInFileCount = 0;
        rawCandidates.forEach(function (u) {
          const key = u.toLowerCase();
          if (fileSet.has(key)) duplicateInFileCount += 1;
          else {
            fileSet.add(key);
            uniqueInFile.push(u);
          }
        });

        const existingSet = new Set(
          currentState.readyToCheckUrls.map(function (entry) { return getQueueUrl(entry).toLowerCase(); })
        );
        const newUrls = [];
        let duplicateInQueueCount = 0;
        uniqueInFile.forEach(function (u) {
          if (existingSet.has(u.toLowerCase())) duplicateInQueueCount += 1;
          else newUrls.push(u);
        });

        resolve({
          isHtmlFile: false,
          fileName,
          fileType,
          totalFound: uniqueInFile.length,
          allUniqueUrls: uniqueInFile,
          newUrls,
          duplicateInFileCount,
          duplicateInQueueCount
        });
      };

      reader.readAsText(file);
    });
  }

  function migrateSessionToUser(user, opts) {
    const hadTrial = detectTrialData(currentState) || currentState.auth.mode === 'trial';
    currentState.auth = {
      mode: 'signed_in',
      name: user.name,
      email: user.email,
      role: user.role === 'client_readonly' ? 'client_readonly' : 'agency_dev',
      hadTrialData: hadTrial
    };
    const wcagTarget = (opts && opts.wcagTarget) || user.wcagTarget;
    if (wcagTarget === 'AAA' || wcagTarget === 'AA') {
      currentState.prefs.wcagTarget = wcagTarget;
    }
    if (hadTrial) currentState.pendingMigrationToast = true;
    return commit({ type: 'auth', migrated: hadTrial });
  }

  async function registerUser(payload) {
    const p = payload || {};
    const name = String(p.name || '').trim();
    const email = String(p.email || '').trim().toLowerCase();
    const password = String(p.password || '');
    const role = p.role === 'client_readonly' ? 'client_readonly' : 'agency_dev';
    const wcagTarget = p.wcagTarget === 'AAA' ? 'AAA' : 'AA';

    if (name.length < 2) return { ok: false, error: 'Please enter your full name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

    const users = readUsers();
    if (users.some(function (u) { return String(u.email || '').toLowerCase() === email; })) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }

    const passwordHash = await hashPassword(password);
    const user = {
      id: `USR-${Date.now()}`,
      name,
      email,
      passwordHash,
      role,
      wcagTarget,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    writeUsers(users);
    migrateSessionToUser(user, { wcagTarget });
    return { ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, wcagTarget: user.wcagTarget } };
  }

  async function authenticateUser(payload) {
    const p = payload || {};
    const email = String(p.email || '').trim().toLowerCase();
    const password = String(p.password || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
    if (!password) return { ok: false, error: 'Please enter your password.' };

    const users = readUsers();
    const user = users.find(function (u) { return String(u.email || '').toLowerCase() === email; });
    if (!user) return { ok: false, error: 'No account found for this email. Create an account first.' };

    const hash = await hashPassword(password);
    if (hash !== user.passwordHash) return { ok: false, error: 'Incorrect password. Please try again.' };

    migrateSessionToUser(user);
    return { ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, wcagTarget: user.wcagTarget } };
  }

  function computeLuminance(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    const expanded = clean.length === 3
      ? clean.split('').map(function (c) { return c + c; }).join('')
      : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(expanded)) return null;
    const ch = [0, 2, 4].map(function (i) {
      const s = parseInt(expanded.slice(i, i + 2), 16) / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }

  function computeContrastRatio(fgHex, bgHex) {
    const l1 = computeLuminance(fgHex);
    const l2 = computeLuminance(bgHex);
    if (l1 === null || l2 === null) return null;
    return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  }

  window.ACCESSATLAS_APP_STATE = {
    STORAGE_KEY,
    USERS_KEY,
    LIMITS,
    getTodayString,
    normalizeUrlString,
    getQueueUrl,
    applyPrefsToDOM,
    parseUploadedFile,
    hashPassword,
    registerUser,
    authenticateUser,
    computeContrastRatio,
    getRealAlerts,

    get() {
      ensureQuotaDate();
      return clone(currentState);
    },

    reset(options) {
      const keepPrefs = Boolean(options && options.keepPrefs);
      const savedPrefs = clone(currentState.prefs);
      const savedAuth = clone(currentState.auth);
      currentState = createDefaultState();
      if (keepPrefs) currentState.prefs = savedPrefs;
      if (options && options.keepAuth) currentState.auth = savedAuth;
      return commit({ type: 'reset' });
    },

    getAuthMode() { return currentState.auth.mode; },
    isSignedIn() { return currentState.auth.mode === 'signed_in'; },
    isTrial() { return currentState.auth.mode === 'trial'; },
    isGuest() { return currentState.auth.mode === 'guest'; },
    hasTrialData() { return detectTrialData(currentState); },

    consumePendingToast() {
      if (!currentState.pendingMigrationToast) return null;
      currentState.pendingMigrationToast = false;
      writeStorage(currentState);
      return 'Your trial checks and imported files have been saved to your account.';
    },

    startFreeTrial() {
      currentState.auth = {
        mode: 'trial',
        name: '',
        email: '',
        role: 'agency_dev',
        hadTrialData: currentState.auth.hadTrialData || detectTrialData(currentState)
      };
      const nonAll = currentState.selectedCategories.filter(function (id) { return id !== 'all'; });
      currentState.selectedCategories = [nonAll[0] || 'color'];
      return commit({ type: 'auth', action: 'start_trial' });
    },

    signOut(options) {
      const opts = options || {};
      const keptPrefs = clone(currentState.prefs);
      currentState.auth = {
        mode: 'guest',
        name: '',
        email: '',
        role: 'agency_dev',
        hadTrialData: detectTrialData(currentState)
      };
      currentState.prefs = keptPrefs;
      currentState.pendingMigrationToast = false;
      writeStorage(currentState);
      applyPrefsToDOM(currentState.prefs);
      if (opts.redirect !== false) window.location.href = './signed-out.html';
      return clone(currentState);
    },

    toggleTheme() {
      currentState.prefs.theme = currentState.prefs.theme === 'dark' ? 'light' : 'dark';
      return commit({ type: 'prefs', key: 'theme' });
    },
    toggleHighContrast() {
      currentState.prefs.highContrast = !currentState.prefs.highContrast;
      return commit({ type: 'prefs', key: 'highContrast' });
    },
    toggleLargeText() {
      currentState.prefs.largeText = !currentState.prefs.largeText;
      return commit({ type: 'prefs', key: 'largeText' });
    },
    setWcagTarget(target) {
      currentState.prefs.wcagTarget = target === 'AAA' ? 'AAA' : 'AA';
      return commit({ type: 'prefs', key: 'wcagTarget' });
    },
    setRole(role) {
      currentState.auth.role = role === 'client_readonly' ? 'client_readonly' : 'agency_dev';
      return commit({ type: 'role' });
    },
    setActiveSite(domain) {
      currentState.activeSite = String(domain || '');
      return commit({ type: 'site' });
    },

    getQuotaStatus() {
      ensureQuotaDate();
      const mode = currentState.auth.mode;
      const tier = LIMITS[mode] || LIMITS.guest;
      const unlimited = mode === 'signed_in';
      return {
        mode,
        date: currentState.quota.date,
        isSignedIn: unlimited,
        checksUsed: currentState.quota.checksUsed,
        checksLimit: tier.checksPerDay,
        checksRemaining: unlimited ? Infinity : Math.max(0, tier.checksPerDay - currentState.quota.checksUsed),
        importsUsed: currentState.quota.importsUsed,
        importsLimit: tier.importsPerDay,
        importsRemaining: unlimited ? Infinity : Math.max(0, tier.importsPerDay - currentState.quota.importsUsed),
        maxUrlsPerFile: tier.maxUrlsPerFile
      };
    },

    consumeCheckQuota(amount) {
      ensureQuotaDate();
      const n = Math.max(1, Number(amount) || 1);
      const q = window.ACCESSATLAS_APP_STATE.getQuotaStatus();
      if (!q.isSignedIn && q.checksUsed + n > q.checksLimit) return { allowed: false, quota: q };
      currentState.quota.checksUsed += n;
      if (!q.isSignedIn) currentState.auth.hadTrialData = true;
      commit({ type: 'quota', kind: 'checks' });
      return { allowed: true, quota: window.ACCESSATLAS_APP_STATE.getQuotaStatus() };
    },

    consumeImportQuota(amount) {
      ensureQuotaDate();
      const n = Math.max(1, Number(amount) || 1);
      const q = window.ACCESSATLAS_APP_STATE.getQuotaStatus();
      if (!q.isSignedIn && q.importsUsed + n > q.importsLimit) return { allowed: false, quota: q };
      currentState.quota.importsUsed += n;
      if (!q.isSignedIn) currentState.auth.hadTrialData = true;
      commit({ type: 'quota', kind: 'imports' });
      return { allowed: true, quota: window.ACCESSATLAS_APP_STATE.getQuotaStatus() };
    },

    toggleCategory(categoryId) {
      if (currentState.auth.mode !== 'signed_in') {
        if (categoryId === 'all') return clone(currentState);
        currentState.selectedCategories = [categoryId];
        return commit({ type: 'categories' });
      }
      if (categoryId === 'all') {
        currentState.selectedCategories = ['all'];
        return commit({ type: 'categories' });
      }
      const next = new Set(currentState.selectedCategories.filter(function (id) { return id !== 'all'; }));
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      currentState.selectedCategories = next.size ? Array.from(next) : ['all'];
      return commit({ type: 'categories' });
    },

    addReadyUrls(urls) {
      const incoming = (Array.isArray(urls) ? urls : [urls]).map(normalizeQueueItem).filter(Boolean);
      const existing = new Set(currentState.readyToCheckUrls.map(function (e) { return getQueueUrl(e).toLowerCase(); }));
      let added = 0;
      let duplicates = 0;
      incoming.forEach(function (item) {
        const key = item.url.toLowerCase();
        if (existing.has(key)) duplicates += 1;
        else {
          existing.add(key);
          currentState.readyToCheckUrls.push(item);
          added += 1;
        }
      });
      if (added > 0 && currentState.auth.mode !== 'signed_in') currentState.auth.hadTrialData = true;
      return { added, duplicates, state: commit({ type: 'urls', action: 'add' }) };
    },

    updateQueueItem(rawUrl, patch) {
      const url = normalizeUrlString(rawUrl);
      if (!url) return null;
      const now = new Date().toISOString();
      let item = currentState.readyToCheckUrls.find(function (e) { return e.url.toLowerCase() === url.toLowerCase(); });
      if (!item) {
        item = Object.assign({ url, score: null, checkedAt: now, status: 'ready', violationCount: null, categories: clone(currentState.selectedCategories), addedAt: now }, patch || {});
        currentState.readyToCheckUrls.unshift(item);
      } else {
        Object.assign(item, patch || {});
      }
      if (currentState.auth.mode !== 'signed_in') currentState.auth.hadTrialData = true;
      commit({ type: 'urls', action: 'update' });
      return clone(item);
    },

    removeReadyUrl(url) {
      const target = String(url || '').toLowerCase();
      const idx = currentState.readyToCheckUrls.findIndex(function (e) { return getQueueUrl(e).toLowerCase() === target; });
      if (idx === -1) return clone(currentState);
      const [removed] = currentState.readyToCheckUrls.splice(idx, 1);
      currentState.lastUndoItem = { type: 'queue_remove', item: removed, index: idx, timestamp: new Date().toISOString() };
      return commit({ type: 'urls', action: 'remove' });
    },

    clearReadyUrls() {
      currentState.readyToCheckUrls = [];
      return commit({ type: 'urls', action: 'clear' });
    },

    recordImport(entry) {
      const record = Object.assign(
        { id: `IMP-${Date.now()}`, fileName: 'import.csv', fileType: 'csv', urlCount: 0, totalFound: 0, duplicateCount: 0, capped: false, urls: [], importedAt: new Date().toISOString() },
        entry || {}
      );
      currentState.importedFilesHistory.unshift(record);
      if (currentState.auth.mode !== 'signed_in') currentState.auth.hadTrialData = true;
      return commit({ type: 'import', record });
    },

    saveAuditResult(result) {
      if (!result || result.status !== 'ok') return clone(currentState);
      const label = String(result.sourceLabel || 'HTML Document');
      const idx = currentState.auditResults.findIndex(function (r) {
        return String(r.sourceLabel || '').toLowerCase() === label.toLowerCase();
      });
      if (idx !== -1) currentState.auditResults.splice(idx, 1);
      currentState.auditResults.unshift(result);
      currentState.activeSite = label;
      rebuildAggregates();
      if (currentState.auth.mode !== 'signed_in') currentState.auth.hadTrialData = true;
      return commit({ type: 'audit', sourceLabel: label });
    },

    addCrawlRun(run) {
      const nextNum = currentState.crawlRuns.reduce(function (m, r) { return Math.max(m, Number(r.crawlNumber) || 0); }, 0) + 1;
      const entry = Object.assign(
        { id: `RUN-${nextNum}`, site: currentState.activeSite || 'HTML Audit', crawlNumber: nextNum, status: 'Completed', startedAt: new Date().toISOString(), pagesScanned: 1, rawViolations: 0, criticalCount: 0, score: 100, trigger: 'DOMParser audit' },
        run || {}
      );
      currentState.crawlRuns.unshift(entry);
      return commit({ type: 'crawl', run: entry });
    },

    resolveFix(fixId) {
      if (!fixId) return clone(currentState);
      const prev = currentState.resolvedFixIds.indexOf(fixId) !== -1
        ? 'resolved'
        : currentState.falsePositiveFixIds.indexOf(fixId) !== -1
          ? 'false_positive'
          : 'open';
      currentState.falsePositiveFixIds = currentState.falsePositiveFixIds.filter(function (id) { return id !== fixId; });
      if (currentState.resolvedFixIds.indexOf(fixId) === -1) currentState.resolvedFixIds.push(fixId);
      currentState.lastUndoItem = { type: 'fix_status', fixId, previousStatus: prev, newStatus: 'resolved', timestamp: new Date().toISOString() };
      return commit({ type: 'fix', action: 'resolve', fixId });
    },

    markFalsePositive(fixId) {
      if (!fixId) return clone(currentState);
      const prev = currentState.resolvedFixIds.indexOf(fixId) !== -1
        ? 'resolved'
        : currentState.falsePositiveFixIds.indexOf(fixId) !== -1
          ? 'false_positive'
          : 'open';
      currentState.resolvedFixIds = currentState.resolvedFixIds.filter(function (id) { return id !== fixId; });
      if (currentState.falsePositiveFixIds.indexOf(fixId) === -1) currentState.falsePositiveFixIds.push(fixId);
      currentState.lastUndoItem = { type: 'fix_status', fixId, previousStatus: prev, newStatus: 'false_positive', timestamp: new Date().toISOString() };
      return commit({ type: 'fix', action: 'false_positive', fixId });
    },

    reopenFix(fixId) {
      if (!fixId) return clone(currentState);
      currentState.resolvedFixIds = currentState.resolvedFixIds.filter(function (id) { return id !== fixId; });
      currentState.falsePositiveFixIds = currentState.falsePositiveFixIds.filter(function (id) { return id !== fixId; });
      return commit({ type: 'fix', action: 'reopen', fixId });
    },

    toggleAlertRead(alertId) {
      if (!alertId) return clone(currentState);
      if (currentState.readAlertIds.indexOf(alertId) === -1) currentState.readAlertIds.push(alertId);
      else currentState.readAlertIds = currentState.readAlertIds.filter(function (id) { return id !== alertId; });
      return commit({ type: 'alerts', alertId });
    },

    markAllAlertsRead() {
      currentState.readAlertIds = getRealAlerts().map(function (a) { return a.id; });
      return commit({ type: 'alerts', action: 'mark_all_read' });
    },

    getUnreadAlertCount() {
      return getRealAlerts().filter(function (a) { return currentState.readAlertIds.indexOf(a.id) === -1; }).length;
    },

    undoLastAction() {
      const undo = currentState.lastUndoItem;
      if (!undo) return { undone: false };
      if (undo.type === 'fix_status' && undo.fixId) {
        currentState.resolvedFixIds = currentState.resolvedFixIds.filter(function (id) { return id !== undo.fixId; });
        currentState.falsePositiveFixIds = currentState.falsePositiveFixIds.filter(function (id) { return id !== undo.fixId; });
        if (undo.previousStatus === 'resolved') currentState.resolvedFixIds.push(undo.fixId);
        else if (undo.previousStatus === 'false_positive') currentState.falsePositiveFixIds.push(undo.fixId);
      } else if (undo.type === 'queue_remove' && undo.item) {
        const exists = currentState.readyToCheckUrls.some(function (e) {
          return getQueueUrl(e).toLowerCase() === getQueueUrl(undo.item).toLowerCase();
        });
        if (!exists) {
          const pos = Math.min(Math.max(0, Number(undo.index) || 0), currentState.readyToCheckUrls.length);
          currentState.readyToCheckUrls.splice(pos, 0, undo.item);
        }
      }
      currentState.lastUndoItem = null;
      commit({ type: 'undo' });
      return { undone: true };
    },

    computeScore() {
      if (!currentState.auditResults.length) return null;
      const avg = currentState.auditResults.reduce(function (s, r) { return s + (Number(r.score) || 0); }, 0) / currentState.auditResults.length;
      let bonus = 0;
      (currentState.templateFixes || []).forEach(function (fix) {
        if (currentState.resolvedFixIds.indexOf(fix.id) !== -1 || currentState.falsePositiveFixIds.indexOf(fix.id) !== -1) {
          bonus += 3;
        }
      });
      return Math.min(100, Math.round(avg + bonus));
    },

    computePourScores() {
      if (!currentState.auditResults.length) {
        return { Perceivable: null, Operable: null, Understandable: null, Robust: null };
      }
      const totals = { Perceivable: 0, Operable: 0, Understandable: 0, Robust: 0 };
      currentState.auditResults.forEach(function (r) {
        const p = r.pourScores || {};
        totals.Perceivable += Number.isFinite(p.Perceivable) ? p.Perceivable : 100;
        totals.Operable += Number.isFinite(p.Operable) ? p.Operable : 100;
        totals.Understandable += Number.isFinite(p.Understandable) ? p.Understandable : 100;
        totals.Robust += Number.isFinite(p.Robust) ? p.Robust : 100;
      });
      const n = currentState.auditResults.length;
      return {
        Perceivable: Math.round(totals.Perceivable / n),
        Operable: Math.round(totals.Operable / n),
        Understandable: Math.round(totals.Understandable / n),
        Robust: Math.round(totals.Robust / n)
      };
    }
  };
})();

/* AccessAtlas — Persistent Client-Side State Store & SHA-256 Auth Registry
 * State Key: accessatlas_web_state_v1
 * User Registry Key: accessatlas_web_users_v1 (ZERO pre-seeded accounts)
 * Fresh sessions start 100% empty with zero demo data.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'accessatlas_web_state_v1';
  const USERS_KEY = 'accessatlas_web_users_v1';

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

  /* --------------------------------------------------------------------------
   * SHA-256 Password Hashing (Web Crypto API + Pure-JS Offline file:// Fallback)
   * ------------------------------------------------------------------------ */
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
    let k = [];
    let primeCounter = 0;
    const isComposite = {};

    for (let candidate = 2; primeCounter < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        primeCounter += 1;
      }
    }

    let padded = utf8 + '\x80';
    while ((padded.length % 64) - 56) {
      padded += '\x00';
    }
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
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (let i = 0; i < 8; i += 1) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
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

  /* --------------------------------------------------------------------------
   * State Normalization & Storage
   * ------------------------------------------------------------------------ */
  function normalizeAuthMode(mode) {
    if (mode === 'signed_in' || mode === 'member') return 'signed_in';
    if (mode === 'trial') return 'trial';
    return 'guest';
  }

  function normalizeUrlString(rawUrl) {
    let trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    trimmed = trimmed.replace(/^["'`]+|["'`,;]+$/g, '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) {
      return `https://${trimmed}`;
    }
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
      return {
        url,
        score: null,
        checkedAt: null,
        status: 'ready',
        categories: [],
        violationCount: null,
        note: '',
        addedAt: new Date().toISOString()
      };
    }
    return {
      url,
      score: entry.score !== null && Number.isFinite(Number(entry.score)) ? Number(entry.score) : null,
      checkedAt: typeof entry.checkedAt === 'string' ? entry.checkedAt : null,
      status: entry.status === 'checked' ? 'checked' : entry.status === 'cors_blocked' ? 'cors_blocked' : 'ready',
      categories: Array.isArray(entry.categories) ? entry.categories : [],
      violationCount: Number.isFinite(Number(entry.violationCount)) ? Number(entry.violationCount) : null,
      note: typeof entry.note === 'string' ? entry.note : '',
      addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : new Date().toISOString()
    };
  }

  function createDefaultState() {
    return {
      auth: {
        mode: 'guest',
        userId: '',
        name: '',
        email: '',
        role: 'agency_dev',
        hadTrialData: false
      },
      prefs: {
        theme: 'light',
        highContrast: false,
        largeText: false,
        wcagTarget: 'AA'
      },
      quota: {
        date: getTodayString(),
        checksUsed: 0,
        importsUsed: 0
      },
      selectedCategories: ['color'],
      activeSite: '',
      readyToCheckUrls: [],
      importedFilesHistory: [],
      auditResults: [],
      templateFixes: [],
      domIndex: [],
      resolvedFixIds: [],
      falsePositiveFixIds: [],
      crawlRuns: [],
      lastUndoItem: null,
      pendingMigrationToast: false
    };
  }

  function sanitizeArray(val) {
    return Array.isArray(val) ? val : [];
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
    const normalizedQueue = [];
    sanitizeArray(raw.readyToCheckUrls).forEach(function (entry) {
      const item = normalizeQueueItem(entry);
      if (item && !seen.has(item.url.toLowerCase())) {
        seen.add(item.url.toLowerCase());
        normalizedQueue.push(item);
      }
    });

    const mode = normalizeAuthMode(auth.mode);
    let selectedCategories = sanitizeArray(raw.selectedCategories).filter(Boolean);
    if (!selectedCategories.length) selectedCategories = ['color'];
    if (mode !== 'signed_in') {
      const nonAll = selectedCategories.filter(function (id) { return id !== 'all'; });
      selectedCategories = nonAll.length ? [nonAll[0]] : ['color'];
    }

    return {
      auth: {
        mode,
        userId: typeof auth.userId === 'string' ? auth.userId : '',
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
      readyToCheckUrls: normalizedQueue,
      importedFilesHistory: sanitizeArray(raw.importedFilesHistory),
      auditResults: sanitizeArray(raw.auditResults),
      templateFixes: sanitizeArray(raw.templateFixes),
      domIndex: sanitizeArray(raw.domIndex),
      resolvedFixIds: sanitizeArray(raw.resolvedFixIds),
      falsePositiveFixIds: sanitizeArray(raw.falsePositiveFixIds),
      crawlRuns: sanitizeArray(raw.crawlRuns),
      lastUndoItem: raw.lastUndoItem && typeof raw.lastUndoItem === 'object' ? raw.lastUndoItem : null,
      pendingMigrationToast: Boolean(raw.pendingMigrationToast)
    };
  }

  function readStorage() {
    try {
      const serialized = window.localStorage.getItem(STORAGE_KEY);
      if (!serialized) return createDefaultState();
      return normalizeState(JSON.parse(serialized));
    } catch (_err) {
      return createDefaultState();
    }
  }

  function writeStorage(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Restricted browsing fallback.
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
  const listeners = new Set();

  applyPrefsToDOM(currentState.prefs);

  function notify(detail) {
    applyPrefsToDOM(currentState.prefs);
    listeners.forEach(function (fn) {
      try {
        fn(clone(currentState), detail || {});
      } catch (_err) {
        // Isolate listeners.
      }
    });
    window.dispatchEvent(
      new CustomEvent('accessatlas:statechange', {
        detail: { state: clone(currentState), meta: detail || {} }
      })
    );
  }

  function commit(meta) {
    writeStorage(currentState);
    notify(meta);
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
      s.domIndex.length > 0 ||
      s.resolvedFixIds.length > 0 ||
      s.falsePositiveFixIds.length > 0 ||
      s.crawlRuns.length > 0 ||
      s.quota.checksUsed > 0 ||
      s.quota.importsUsed > 0
    );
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
        reject(new Error('Unsupported file type. Choose .xml, .csv, .txt, .json, .html, or .htm.'));
        return;
      }

      const reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('Could not read the selected file.'));
      };
      reader.onload = function () {
        const rawText = String(reader.result || '');

        if (fileType === 'html' || fileType === 'htm') {
          resolve({
            fileName,
            fileType,
            isHtmlFile: true,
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
            const parser = new DOMParser();
            const doc = parser.parseFromString(rawText, 'application/xml');
            const locNodes = doc.getElementsByTagName('loc');
            for (let i = 0; i < locNodes.length; i += 1) {
              const u = normalizeUrlString(locNodes[i].textContent);
              if (u) rawCandidates.push(u);
            }
          } catch (_err) {
            // Regex fallback below.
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
            reject(new Error('Invalid JSON format. Provide an array of URLs or objects containing a "url" field.'));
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

        const uniqueInFile = [];
        const fileSet = new Set();
        let duplicateInFileCount = 0;

        rawCandidates.forEach(function (url) {
          const key = url.toLowerCase();
          if (fileSet.has(key)) duplicateInFileCount += 1;
          else {
            fileSet.add(key);
            uniqueInFile.push(url);
          }
        });

        const existingSet = new Set(
          currentState.readyToCheckUrls.map(function (entry) { return getQueueUrl(entry).toLowerCase(); })
        );

        const newUrls = [];
        let duplicateInQueueCount = 0;
        uniqueInFile.forEach(function (url) {
          if (existingSet.has(url.toLowerCase())) duplicateInQueueCount += 1;
          else newUrls.push(url);
        });

        resolve({
          fileName,
          fileType,
          isHtmlFile: false,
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

  function migrateSessionToUser(user, action) {
    const shouldShowMigrationToast =
      detectTrialData(currentState) || currentState.auth.mode === 'trial';

    currentState.auth = {
      mode: 'signed_in',
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role === 'client_readonly' ? 'client_readonly' : 'agency_dev',
      hadTrialData: shouldShowMigrationToast
    };

    if (user.wcagTarget === 'AAA' || user.wcagTarget === 'AA') {
      currentState.prefs.wcagTarget = user.wcagTarget;
    }

    if (shouldShowMigrationToast) {
      currentState.pendingMigrationToast = true;
    }

    commit({ type: 'auth', action: action || 'signin', migrated: shouldShowMigrationToast });
  }

  async function registerUser(payload) {
    const p = payload || {};
    const name = String(p.name || '').trim();
    const email = String(p.email || '').trim().toLowerCase();
    const password = String(p.password || '');
    const role = p.role === 'client_readonly' ? 'client_readonly' : 'agency_dev';
    const wcagTarget = p.wcagTarget === 'AAA' ? 'AAA' : 'AA';

    if (!name || name.length < 2) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const users = readUsers();
    const duplicate = users.find(function (u) {
      return String(u.email || '').toLowerCase() === email;
    });
    if (duplicate) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: `USR-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      email,
      passwordHash,
      role,
      wcagTarget,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeUsers(users);
    migrateSessionToUser(newUser, 'register');
    return { ok: true, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, wcagTarget: newUser.wcagTarget } };
  }

  async function authenticateUser(payload) {
    const p = payload || {};
    const email = String(p.email || '').trim().toLowerCase();
    const password = String(p.password || '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const users = readUsers();
    const user = users.find(function (u) {
      return String(u.email || '').toLowerCase() === email;
    });
    if (!user) {
      return { ok: false, error: 'No account found for this email. Create an account first.' };
    }

    const candidateHash = await hashPassword(password);
    if (candidateHash !== user.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    migrateSessionToUser(user, 'signin');
    return { ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, wcagTarget: user.wcagTarget } };
  }

  const API = {
    STORAGE_KEY,
    USERS_KEY,
    LIMITS,

    getTodayString,
    normalizeUrlString,
    getQueueUrl,
    applyPrefsToDOM,
    applyPrefsToDocument: applyPrefsToDOM,
    parseUploadedFile,
    hashPassword,
    registerUser,
    authenticateUser,

    getRegisteredUserCount() {
      return readUsers().length;
    },

    get() {
      ensureQuotaDate();
      return clone(currentState);
    },

    subscribe(listener) {
      if (typeof listener !== 'function') return function () {};
      listeners.add(listener);
      return function () { listeners.delete(listener); };
    },

    update(updater, meta) {
      if (typeof updater === 'function') {
        const draft = clone(currentState);
        const result = updater(draft);
        currentState = normalizeState(result !== undefined ? result : draft);
        return commit(meta || { type: 'update' });
      }
      return clone(currentState);
    },

    reset(options) {
      const keepPrefs = Boolean(options && options.keepPrefs);
      const previousPrefs = clone(currentState.prefs);
      currentState = createDefaultState();
      if (keepPrefs) currentState.prefs = previousPrefs;
      return commit({ type: 'reset' });
    },

    getAuthMode() { return currentState.auth.mode; },
    isGuest() { return currentState.auth.mode === 'guest'; },
    isTrial() { return currentState.auth.mode === 'trial'; },
    isSignedIn() { return currentState.auth.mode === 'signed_in'; },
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
        userId: '',
        name: '',
        email: '',
        role: 'agency_dev',
        hadTrialData: currentState.auth.hadTrialData || detectTrialData(currentState)
      };
      const existingNonAll = currentState.selectedCategories.filter(function (id) { return id !== 'all'; });
      currentState.selectedCategories = [existingNonAll[0] || 'color'];
      return commit({ type: 'auth', action: 'start_trial' });
    },

    signOut(options) {
      const opts = options || {};
      const keptPrefs = clone(currentState.prefs);
      currentState.auth = {
        mode: 'guest',
        userId: '',
        name: '',
        email: '',
        role: 'agency_dev',
        hadTrialData: detectTrialData(currentState)
      };
      currentState.prefs = keptPrefs;
      currentState.pendingMigrationToast = false;
      writeStorage(currentState);
      notify({ type: 'auth', action: 'signout' });

      if (opts.redirect !== false) {
        window.location.href = './signed-out.html';
      }
      return clone(currentState);
    },

    setPref(key, value) {
      if (!(key in currentState.prefs)) return clone(currentState);
      currentState.prefs[key] =
        key === 'theme'
          ? (value === 'dark' ? 'dark' : 'light')
          : key === 'wcagTarget'
            ? (value === 'AAA' ? 'AAA' : 'AA')
            : Boolean(value);
      return commit({ type: 'prefs', key });
    },

    toggleTheme() { return API.setPref('theme', currentState.prefs.theme === 'dark' ? 'light' : 'dark'); },
    toggleHighContrast() { return API.setPref('highContrast', !currentState.prefs.highContrast); },
    toggleLargeText() { return API.setPref('largeText', !currentState.prefs.largeText); },
    setWcagTarget(target) { return API.setPref('wcagTarget', target === 'AAA' ? 'AAA' : 'AA'); },

    setRole(role) {
      currentState.auth.role = role === 'client_readonly' ? 'client_readonly' : 'agency_dev';
      return commit({ type: 'role' });
    },

    getQuotaStatus() {
      ensureQuotaDate();
      const mode = currentState.auth.mode;
      const tier = LIMITS[mode] || LIMITS.guest;
      const unlimited = mode === 'signed_in';
      return {
        mode,
        date: currentState.quota.date,
        isGuest: mode === 'guest',
        isTrial: mode === 'trial',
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
      const q = API.getQuotaStatus();
      if (!q.isSignedIn && q.checksUsed + n > q.checksLimit) {
        return { allowed: false, quota: q };
      }
      currentState.quota.checksUsed += n;
      if (!q.isSignedIn) currentState.auth.hadTrialData = true;
      commit({ type: 'quota', kind: 'checks' });
      return { allowed: true, quota: API.getQuotaStatus() };
    },

    consumeImportQuota(amount) {
      ensureQuotaDate();
      const n = Math.max(1, Number(amount) || 1);
      const q = API.getQuotaStatus();
      if (!q.isSignedIn && q.importsUsed + n > q.importsLimit) {
        return { allowed: false, quota: q };
      }
      currentState.quota.importsUsed += n;
      if (!q.isSignedIn) currentState.auth.hadTrialData = true;
      commit({ type: 'quota', kind: 'imports' });
      return { allowed: true, quota: API.getQuotaStatus() };
    },

    setActiveSite(domain) {
      currentState.activeSite = String(domain || '');
      return commit({ type: 'site', domain: currentState.activeSite });
    },

    setSelectedCategories(ids) {
      const clean = Array.isArray(ids) ? ids.filter(Boolean) : [];
      if (!API.isSignedIn()) {
        const nonAll = clean.filter(function (id) { return id !== 'all'; });
        currentState.selectedCategories = [nonAll[0] || 'color'];
      } else {
        currentState.selectedCategories = clean.length ? Array.from(new Set(clean)) : ['all'];
      }
      return commit({ type: 'categories' });
    },

    toggleCategory(categoryId) {
      if (!API.isSignedIn()) {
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
      const existing = new Set(currentState.readyToCheckUrls.map(function (entry) { return getQueueUrl(entry).toLowerCase(); }));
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
      if (added > 0 && !API.isSignedIn()) currentState.auth.hadTrialData = true;
      return { added, duplicates, state: commit({ type: 'urls', action: 'add', added }) };
    },

    updateQueueItem(rawUrl, patch) {
      const url = normalizeUrlString(rawUrl);
      if (!url) return null;
      let item = currentState.readyToCheckUrls.find(function (entry) {
        return entry.url.toLowerCase() === url.toLowerCase();
      });
      const now = new Date().toISOString();
      if (!item) {
        item = Object.assign(
          {
            url,
            score: null,
            checkedAt: now,
            status: 'ready',
            categories: clone(currentState.selectedCategories),
            violationCount: null,
            note: '',
            addedAt: now
          },
          patch || {}
        );
        currentState.readyToCheckUrls.unshift(item);
      } else {
        Object.assign(item, patch || {});
      }
      if (!API.isSignedIn()) currentState.auth.hadTrialData = true;
      commit({ type: 'urls', action: 'update', url });
      return clone(item);
    },

    removeReadyUrl(url) {
      const target = String(url || '').toLowerCase();
      const idx = currentState.readyToCheckUrls.findIndex(function (entry) {
        return getQueueUrl(entry).toLowerCase() === target;
      });
      if (idx === -1) return clone(currentState);
      const [removed] = currentState.readyToCheckUrls.splice(idx, 1);
      currentState.lastUndoItem = {
        type: 'queue_remove',
        item: removed,
        index: idx,
        timestamp: new Date().toISOString()
      };
      return commit({ type: 'urls', action: 'remove', removedUrl: getQueueUrl(removed) });
    },

    clearReadyUrls() {
      currentState.readyToCheckUrls = [];
      return commit({ type: 'urls', action: 'clear' });
    },

    recordImport(entry) {
      const record = Object.assign(
        {
          id: `IMP-${Date.now()}`,
          fileName: 'import.csv',
          fileType: 'csv',
          urlCount: 0,
          totalFound: 0,
          duplicateCount: 0,
          capped: false,
          urls: [],
          importedAt: new Date().toISOString()
        },
        entry || {}
      );
      currentState.importedFilesHistory.unshift(record);
      if (!API.isSignedIn()) currentState.auth.hadTrialData = true;
      return commit({ type: 'import', record });
    },

    saveAuditResult(result) {
      if (!result || typeof result !== 'object') return clone(currentState);
      const label = String(result.sourceLabel || 'Pasted HTML');
      const idx = currentState.auditResults.findIndex(function (r) {
        return String(r.sourceLabel || '').toLowerCase() === label.toLowerCase();
      });
      if (idx !== -1) {
        currentState.auditResults[idx] = result;
      } else {
        currentState.auditResults.unshift(result);
      }
      currentState.activeSite = label;

      if (window.ACCESSATLAS_AUDITOR && typeof window.ACCESSATLAS_AUDITOR.aggregateTemplateFixes === 'function') {
        const agg = window.ACCESSATLAS_AUDITOR.aggregateTemplateFixes(currentState.auditResults);
        currentState.templateFixes = agg.templateFixes;
        currentState.domIndex = agg.domIndex;
      }

      if (!API.isSignedIn()) currentState.auth.hadTrialData = true;
      return commit({ type: 'audit', sourceLabel: label });
    },

    resolveFix(fixId) {
      if (!fixId) return clone(currentState);
      const prevStatus = currentState.resolvedFixIds.indexOf(fixId) !== -1
        ? 'resolved'
        : currentState.falsePositiveFixIds.indexOf(fixId) !== -1
          ? 'false_positive'
          : 'open';
      currentState.falsePositiveFixIds = currentState.falsePositiveFixIds.filter(function (id) { return id !== fixId; });
      if (currentState.resolvedFixIds.indexOf(fixId) === -1) currentState.resolvedFixIds.push(fixId);
      currentState.lastUndoItem = {
        type: 'fix_status',
        fixId,
        previousStatus: prevStatus,
        newStatus: 'resolved',
        timestamp: new Date().toISOString()
      };
      if (!API.isSignedIn()) currentState.auth.hadTrialData = true;
      return commit({ type: 'fix', action: 'resolve', fixId });
    },

    markFalsePositive(fixId) {
      if (!fixId) return clone(currentState);
      const prevStatus = currentState.resolvedFixIds.indexOf(fixId) !== -1
        ? 'resolved'
        : currentState.falsePositiveFixIds.indexOf(fixId) !== -1
          ? 'false_positive'
          : 'open';
      currentState.resolvedFixIds = currentState.resolvedFixIds.filter(function (id) { return id !== fixId; });
      if (currentState.falsePositiveFixIds.indexOf(fixId) === -1) currentState.falsePositiveFixIds.push(fixId);
      currentState.lastUndoItem = {
        type: 'fix_status',
        fixId,
        previousStatus: prevStatus,
        newStatus: 'false_positive',
        timestamp: new Date().toISOString()
      };
      if (!API.isSignedIn()) currentState.auth.hadTrialData = true;
      return commit({ type: 'fix', action: 'false_positive', fixId });
    },

    reopenFix(fixId) {
      if (!fixId) return clone(currentState);
      currentState.resolvedFixIds = currentState.resolvedFixIds.filter(function (id) { return id !== fixId; });
      currentState.falsePositiveFixIds = currentState.falsePositiveFixIds.filter(function (id) { return id !== fixId; });
      return commit({ type: 'fix', action: 'reopen', fixId });
    },

    undoLastAction() {
      const undo = currentState.lastUndoItem;
      if (!undo) return { undone: false, item: null };

      if (undo.type === 'fix_status' && undo.fixId) {
        currentState.resolvedFixIds = currentState.resolvedFixIds.filter(function (id) { return id !== undo.fixId; });
        currentState.falsePositiveFixIds = currentState.falsePositiveFixIds.filter(function (id) { return id !== undo.fixId; });
        if (undo.previousStatus === 'resolved') currentState.resolvedFixIds.push(undo.fixId);
        else if (undo.previousStatus === 'false_positive') currentState.falsePositiveFixIds.push(undo.fixId);
      } else if (undo.type === 'queue_remove' && undo.item) {
        const exists = currentState.readyToCheckUrls.some(function (entry) {
          return getQueueUrl(entry).toLowerCase() === getQueueUrl(undo.item).toLowerCase();
        });
        if (!exists) {
          const pos = Math.min(Math.max(0, Number(undo.index) || 0), currentState.readyToCheckUrls.length);
          currentState.readyToCheckUrls.splice(pos, 0, undo.item);
        }
      }

      currentState.lastUndoItem = null;
      commit({ type: 'undo', item: undo });
      return { undone: true, item: undo };
    },

    addCrawlRun(run) {
      const nextNum =
        currentState.crawlRuns.reduce(function (max, r) {
          return Math.max(max, Number(r.crawlNumber) || 0);
        }, 0) + 1;
      const entry = Object.assign(
        {
          id: `RUN-${nextNum}`,
          site: currentState.activeSite || 'HTML Audit',
          crawlNumber: nextNum,
          status: 'Completed',
          startedAt: new Date().toISOString(),
          pagesScanned: currentState.auditResults.length || 1,
          rawViolations: 0,
          criticalCount: 0,
          score: API.computeScore(),
          trigger: 'Browser DOMParser audit'
        },
        run || {}
      );
      currentState.crawlRuns.unshift(entry);
      if (!API.isSignedIn()) currentState.auth.hadTrialData = true;
      return commit({ type: 'crawl', run: entry });
    },

    computeScore() {
      const results = currentState.auditResults;
      if (!results.length) return null;
      const avg = results.reduce(function (sum, r) {
        return sum + (Number.isFinite(Number(r.score)) ? Number(r.score) : 100);
      }, 0) / results.length;
      const fixes = currentState.templateFixes || [];
      if (!fixes.length) return Math.round(avg);
      const resolvedCount = fixes.filter(function (f) {
        return currentState.resolvedFixIds.indexOf(f.id) !== -1 || currentState.falsePositiveFixIds.indexOf(f.id) !== -1;
      }).length;
      const boosted = avg + (100 - avg) * (resolvedCount / fixes.length);
      return Math.min(100, Math.round(boosted));
    }
  };

  window.ACCESSATLAS_STATE = API;

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY) {
      currentState = readStorage();
      notify({ type: 'storage_sync' });
    }
  });
})();

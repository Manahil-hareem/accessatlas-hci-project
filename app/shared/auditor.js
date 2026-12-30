/* AccessAtlas Mobile Companion — Real DOMParser() WCAG 2.2 Audit Engine
 * Parses real HTML strings or best-effort fetched HTML documents (zero fabricated issues).
 * Deduplicates findings across audited pages into templateFixes, domIndex, and alerts.
 */
(function () {
  'use strict';

  const NAMED_COLORS = {
    black: '#000000',
    white: '#FFFFFF',
    red: '#FF0000',
    green: '#008000',
    blue: '#0000FF',
    yellow: '#FFFF00',
    cyan: '#00FFFF',
    magenta: '#FF00FF',
    gray: '#808080',
    grey: '#808080',
    lightgray: '#D3D3D3',
    lightgrey: '#D3D3D3',
    darkgray: '#A9A9A9',
    darkgrey: '#A9A9A9',
    silver: '#C0C0C0',
    navy: '#000080',
    teal: '#008080',
    purple: '#800080',
    orange: '#FFA500',
    pink: '#FFC0CB',
    maroon: '#800000',
    olive: '#808000',
    lime: '#00FF00',
    aqua: '#00FFFF',
    fuchsia: '#FF00FF',
    indigo: '#4B0082',
    violet: '#EE82EE',
    slate: '#64748B'
  };

  function parseCssColorToHex(raw) {
    if (!raw) return null;
    const str = String(raw).trim().toLowerCase();
    if (!str || str === 'transparent' || str === 'inherit' || str === 'initial' || str === 'currentcolor') {
      return null;
    }
    if (NAMED_COLORS[str]) return NAMED_COLORS[str];

    const hex6 = str.match(/^#([0-9a-f]{6})$/i);
    if (hex6) return `#${hex6[1].toUpperCase()}`;
    const hex3 = str.match(/^#([0-9a-f]{3})$/i);
    if (hex3) {
      const c = hex3[1];
      return `#${c[0]}${c[0]}${c[1]}${c[1]}${c[2]}${c[2]}`.toUpperCase();
    }

    const rgb = str.match(/^rgba?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)/);
    if (rgb) {
      const toHex = function (n) {
        return Math.max(0, Math.min(255, Math.round(Number(n)))).toString(16).padStart(2, '0').toUpperCase();
      };
      return `#${toHex(rgb[1])}${toHex(rgb[2])}${toHex(rgb[3])}`;
    }
    return null;
  }

  function computeLuminance(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    const channels = [0, 2, 4].map(function (idx) {
      const srgb = parseInt(clean.slice(idx, idx + 2), 16) / 255;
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

  function suggestAccessibleColor(fgHex, bgHex, minRatio) {
    const current = computeContrastRatio(fgHex, bgHex);
    if (current !== null && current >= minRatio) return fgHex;
    const hexToRgb = function (hex) {
      const c = hex.replace('#', '');
      return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
    };
    const rgbToHex = function (r, g, b) {
      const h = function (n) { return Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase(); };
      return `#${h(r)}${h(g)}${h(b)}`;
    };
    const darkRatio = computeContrastRatio('#1E1038', bgHex) || 0;
    const lightRatio = computeContrastRatio('#FFFFFF', bgHex) || 0;
    const target = darkRatio >= lightRatio ? [30, 16, 56] : [255, 255, 255];
    const start = hexToRgb(fgHex);

    for (let step = 1; step <= 24; step += 1) {
      const t = step / 24;
      const cand = rgbToHex(
        start[0] + (target[0] - start[0]) * t,
        start[1] + (target[1] - start[1]) * t,
        start[2] + (target[2] - start[2]) * t
      );
      const r = computeContrastRatio(cand, bgHex);
      if (r !== null && r >= minRatio) return cand;
    }
    return darkRatio >= lightRatio ? '#1E1038' : '#FFFFFF';
  }

  function parseInlineStyle(styleAttr) {
    const map = {};
    if (!styleAttr) return map;
    String(styleAttr).split(';').forEach(function (pair) {
      const idx = pair.indexOf(':');
      if (idx === -1) return;
      const prop = pair.slice(0, idx).trim().toLowerCase();
      const val = pair.slice(idx + 1).trim();
      if (prop && val) map[prop] = val;
    });
    return map;
  }

  function getCssSelector(el) {
    if (!el || !el.tagName) return 'document';
    const tag = el.tagName.toLowerCase();
    const id = el.getAttribute && el.getAttribute('id') ? `#${el.getAttribute('id').trim()}` : '';
    if (id) return `${tag}${id}`;
    const cls = el.getAttribute && el.getAttribute('class')
      ? String(el.getAttribute('class')).trim().split(/\s+/).filter(Boolean).slice(0, 2).map(function (c) { return `.${c}`; }).join('')
      : '';
    return `${tag}${cls}`;
  }

  function normalizeSelector(selector) {
    return String(selector || 'document')
      .toLowerCase()
      .replace(/#[a-z0-9_-]*\d+[a-z0-9_-]*/g, '#*')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function truncateSnippet(el, maxLen) {
    const limit = maxLen || 220;
    const raw = el && el.outerHTML ? el.outerHTML : String(el || '');
    const collapsed = raw.replace(/\s+/g, ' ').trim();
    return collapsed.length > limit ? `${collapsed.slice(0, limit)}…` : collapsed;
  }

  function parseFontSizePx(val) {
    if (!val) return null;
    const str = String(val).trim().toLowerCase();
    const px = str.match(/^([0-9.]+)px$/);
    if (px) return parseFloat(px[1]);
    const rem = str.match(/^([0-9.]+)(rem|em)$/);
    if (rem) return parseFloat(rem[1]) * 16;
    const pt = str.match(/^([0-9.]+)pt$/);
    if (pt) return parseFloat(pt[1]) * (96 / 72);
    return null;
  }

  function shouldCheckCategory(selectedCategories, catId) {
    if (!Array.isArray(selectedCategories) || !selectedCategories.length) return true;
    if (selectedCategories.indexOf('all') !== -1) return true;
    return selectedCategories.indexOf(catId) !== -1;
  }

  function isFilenameLikeAlt(altText) {
    const s = String(altText || '').trim();
    if (!s) return false;
    return /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/i.test(s) || /^(img|image|dsc|photo)[-_]?\d+/i.test(s);
  }

  function computePourScores(findings) {
    const buckets = { Perceivable: 100, Operable: 100, Understandable: 100, Robust: 100 };
    const catToPour = {
      color: 'Perceivable',
      images: 'Perceivable',
      typography: 'Perceivable',
      headings: 'Understandable',
      forms: 'Understandable',
      keyboard: 'Operable',
      aria: 'Robust'
    };
    findings.forEach(function (f) {
      const key = catToPour[f.category] || 'Robust';
      const penalty = f.severity === 'Critical' ? 12 : 6;
      buckets[key] = Math.max(0, buckets[key] - penalty);
    });
    return buckets;
  }

  function auditHtmlString(htmlString, sourceLabel, selectedCategories) {
    const label = String(sourceLabel || 'Pasted HTML').trim() || 'Pasted HTML';
    const rawHtml = String(htmlString || '');
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    const cats = Array.isArray(selectedCategories) && selectedCategories.length ? selectedCategories : ['all'];

    const findings = [];
    const domEntries = [];
    let counter = 1;

    function pushFinding(f) {
      if (!shouldCheckCategory(cats, f.category)) return;
      const prefix = label.slice(0, 6).replace(/[^a-z0-9]/gi, '').toUpperCase() || 'DOC';
      const id = `${prefix}-${String(counter).padStart(3, '0')}`;
      counter += 1;
      const entry = Object.assign(
        {
          id,
          sourceLabel: label,
          severity: 'Serious',
          category: 'aria',
          wcag: 'WCAG 4.1.2',
          ruleId: 'generic',
          title: '',
          description: '',
          selector: 'document',
          normalizedSelector: 'document',
          brokenHtml: '',
          fixedHtml: '',
          remediation: '',
          fg: null,
          bg: null,
          fixedFg: null,
          currentRatio: null,
          fixedRatio: null
        },
        f
      );
      entry.normalizedSelector = normalizeSelector(entry.selector);
      findings.push(entry);
      domEntries.push({
        id: `DOM-${id}`,
        ruleId: entry.ruleId,
        selector: entry.selector,
        normalizedSelector: entry.normalizedSelector,
        snippet: entry.brokenHtml,
        category: entry.category,
        wcag: entry.wcag,
        severity: entry.severity,
        sourceLabel: label
      });
    }

    // 1. ARIA & Landmarks
    const htmlEl = doc.documentElement;
    if (!htmlEl || !htmlEl.getAttribute('lang') || !htmlEl.getAttribute('lang').trim()) {
      pushFinding({
        ruleId: 'aria-html-lang',
        category: 'aria',
        wcag: 'WCAG 3.1.1',
        severity: 'Critical',
        title: 'Missing lang attribute on <html> element',
        description: 'Screen readers rely on the page language attribute to select the correct voice and pronunciation rules.',
        selector: 'html',
        brokenHtml: truncateSnippet(htmlEl || '<html>'),
        fixedHtml: '<html lang="en">...</html>',
        remediation: 'Add a valid BCP 47 language code such as lang="en" to the root <html> tag.'
      });
    }

    const titleEl = doc.querySelector('title');
    if (!titleEl || !titleEl.textContent.trim()) {
      pushFinding({
        ruleId: 'aria-missing-title',
        category: 'aria',
        wcag: 'WCAG 2.4.2',
        severity: 'Serious',
        title: 'Missing or empty <title> element',
        description: 'Documents must include a concise, descriptive <title> so users can identify the page across tabs and assistive technologies.',
        selector: 'head > title',
        brokenHtml: titleEl ? truncateSnippet(titleEl) : '<head><!-- missing <title> --></head>',
        fixedHtml: '<title>Page Name — Site Title</title>',
        remediation: 'Add a descriptive <title> inside <head>.'
      });
    }

    if (!doc.querySelector('main, [role="main"]')) {
      pushFinding({
        ruleId: 'aria-missing-main',
        category: 'aria',
        wcag: 'WCAG 1.3.1',
        severity: 'Serious',
        title: 'Missing <main> landmark',
        description: 'Pages should wrap primary content inside a <main> element so keyboard and screen-reader users can jump past navigation.',
        selector: 'body',
        brokenHtml: truncateSnippet(doc.body, 140),
        fixedHtml: '<main id="main-content">...</main>',
        remediation: 'Wrap the primary page content in a single <main> landmark.'
      });
    }

    doc.querySelectorAll('button, a').forEach(function (el) {
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const ariaLabel = (el.getAttribute('aria-label') || '').trim();
      const ariaLabelledBy = (el.getAttribute('aria-labelledby') || '').trim();
      const imgAlt = Array.from(el.querySelectorAll('img')).some(function (img) {
        return Boolean((img.getAttribute('alt') || '').trim());
      });
      if (!text && !ariaLabel && !ariaLabelledBy && !imgAlt) {
        const tag = el.tagName.toLowerCase();
        pushFinding({
          ruleId: tag === 'button' ? 'aria-empty-button' : 'aria-empty-link',
          category: 'aria',
          wcag: 'WCAG 4.1.2',
          severity: 'Critical',
          title: `Empty <${tag}> without an accessible name`,
          description: `This <${tag}> contains no visible text, aria-label, or aria-labelledby attribute.`,
          selector: getCssSelector(el),
          brokenHtml: truncateSnippet(el),
          fixedHtml: `<${tag} aria-label="Descriptive action label">${el.innerHTML || ''}</${tag}>`,
          remediation: `Provide visible text or a concise aria-label on this <${tag}>.`
        });
      }
    });

    // 2. Images & Alt Text
    doc.querySelectorAll('img').forEach(function (img) {
      const role = (img.getAttribute('role') || '').toLowerCase();
      const hasAlt = img.hasAttribute('alt');
      const alt = (img.getAttribute('alt') || '').trim();
      if (role === 'presentation' || role === 'none') return;

      if (!hasAlt) {
        pushFinding({
          ruleId: 'images-missing-alt',
          category: 'images',
          wcag: 'WCAG 1.1.1',
          severity: 'Critical',
          title: 'Image missing alt attribute',
          description: 'Without an alt attribute, screen readers may announce the raw image filename or URL.',
          selector: getCssSelector(img),
          brokenHtml: truncateSnippet(img),
          fixedHtml: truncateSnippet(img).replace('<img', '<img alt="Concise description of image"'),
          remediation: 'Add a meaningful alt description, or use alt="" role="presentation" for decorative images.'
        });
      } else if (!alt || isFilenameLikeAlt(alt)) {
        pushFinding({
          ruleId: 'images-poor-alt',
          category: 'images',
          wcag: 'WCAG 1.1.1',
          severity: 'Serious',
          title: !alt ? 'Empty alt text without role="presentation"' : `Filename-like alt text ("${alt}")`,
          description: !alt
            ? 'Decorative images with empty alt should explicitly declare role="presentation".'
            : 'The alt attribute appears to be a filename rather than a meaningful description.',
          selector: getCssSelector(img),
          brokenHtml: truncateSnippet(img),
          fixedHtml: '<img src="..." alt="Descriptive summary of what the image shows" />',
          remediation: 'Replace with descriptive alt text or mark decorative images with role="presentation".'
        });
      }
    });

    // 3. Forms & Labels
    doc.querySelectorAll('input, select, textarea').forEach(function (field) {
      const tag = field.tagName.toLowerCase();
      const type = (field.getAttribute('type') || '').toLowerCase();
      if (tag === 'input' && ['hidden', 'submit', 'button', 'reset', 'image'].indexOf(type) !== -1) return;

      const id = (field.getAttribute('id') || '').trim();
      const ariaLabel = (field.getAttribute('aria-label') || '').trim();
      const ariaLabelledBy = (field.getAttribute('aria-labelledby') || '').trim();
      const wrappedByLabel = Boolean(field.closest('label'));
      const escapedId = (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
        ? CSS.escape(id)
        : id.replace(/(["\\])/g, '\\$1');
      const matchingLabel = id ? Boolean(doc.querySelector(`label[for="${escapedId}"]`)) : false;

      if (!ariaLabel && !ariaLabelledBy && !wrappedByLabel && !matchingLabel) {
        pushFinding({
          ruleId: 'forms-missing-label',
          category: 'forms',
          wcag: 'WCAG 3.3.2',
          severity: 'Critical',
          title: `Form <${tag}> missing associated label`,
          description: 'Interactive form controls must have a matching <label for>, wrapping <label>, or aria-label.',
          selector: getCssSelector(field),
          brokenHtml: truncateSnippet(field),
          fixedHtml: `<label for="${id || 'field-id'}">Field label</label>\n${truncateSnippet(field).replace(`<${tag}`, `<${tag} id="${id || 'field-id'}"`)}`,
          remediation: 'Associate a visible <label> via matching for/id attributes or supply aria-label.'
        });
      }
    });

    // 4. Headings & Structure
    const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    if (!doc.querySelector('h1')) {
      pushFinding({
        ruleId: 'headings-missing-h1',
        category: 'headings',
        wcag: 'WCAG 1.3.1',
        severity: 'Serious',
        title: 'Document is missing an <h1> heading',
        description: 'Every page should include a primary <h1> heading summarizing the main content.',
        selector: 'body',
        brokenHtml: '<body><!-- no <h1> found --></body>',
        fixedHtml: '<h1>Primary Page Heading</h1>',
        remediation: 'Add a single descriptive <h1> representing the main topic of the page.'
      });
    }

    let prevLevel = 0;
    headings.forEach(function (h) {
      const level = Number(h.tagName.slice(1));
      const text = (h.textContent || '').trim();
      if (!text) {
        pushFinding({
          ruleId: 'headings-empty',
          category: 'headings',
          wcag: 'WCAG 1.3.1',
          severity: 'Serious',
          title: `Empty <h${level}> heading`,
          description: 'Empty heading elements clutter screen-reader heading lists.',
          selector: getCssSelector(h),
          brokenHtml: truncateSnippet(h),
          fixedHtml: `<h${level}>Section Title</h${level}>`,
          remediation: 'Provide meaningful heading text or remove the empty heading tag.'
        });
      }
      if (prevLevel > 0 && level > prevLevel + 1) {
        pushFinding({
          ruleId: 'headings-skip-level',
          category: 'headings',
          wcag: 'WCAG 1.3.1',
          severity: 'Serious',
          title: `Skipped heading level (h${prevLevel} → h${level})`,
          description: `Jumping from <h${prevLevel}> to <h${level}> breaks the semantic document outline.`,
          selector: getCssSelector(h),
          brokenHtml: truncateSnippet(h),
          fixedHtml: `<h${prevLevel + 1}>${text || 'Section Heading'}</h${prevLevel + 1}>`,
          remediation: `Use <h${prevLevel + 1}> instead of <h${level}> and adjust visual sizing with CSS.`
        });
      }
      prevLevel = level;
    });

    // 5. Keyboard & Focus
    doc.querySelectorAll('div[onclick], span[onclick]').forEach(function (el) {
      const hasRole = Boolean((el.getAttribute('role') || '').trim());
      const hasTabindex = el.hasAttribute('tabindex');
      if (!hasRole || !hasTabindex) {
        pushFinding({
          ruleId: 'keyboard-nonsemantic-click',
          category: 'keyboard',
          wcag: 'WCAG 2.1.1',
          severity: 'Critical',
          title: `Clickable <${el.tagName.toLowerCase()}> missing keyboard role/focusability`,
          description: 'Click handlers on <div> or <span> elements cannot be reached or activated with a keyboard.',
          selector: getCssSelector(el),
          brokenHtml: truncateSnippet(el),
          fixedHtml: `<button type="button">${(el.textContent || 'Action').trim()}</button>`,
          remediation: 'Replace with a native <button type="button"> or add role="button", tabindex="0", and Enter/Space handlers.'
        });
      }
    });

    doc.querySelectorAll('[tabindex]').forEach(function (el) {
      const val = parseInt(el.getAttribute('tabindex'), 10);
      if (Number.isFinite(val) && val > 0) {
        pushFinding({
          ruleId: 'keyboard-positive-tabindex',
          category: 'keyboard',
          wcag: 'WCAG 2.4.3',
          severity: 'Serious',
          title: `Positive tabindex="${val}" disrupts focus order`,
          description: 'Positive tabindex values override natural DOM order and confuse keyboard navigation.',
          selector: getCssSelector(el),
          brokenHtml: truncateSnippet(el),
          fixedHtml: truncateSnippet(el).replace(/tabindex=["']\d+["']/i, 'tabindex="0"'),
          remediation: 'Remove positive tabindex and order interactive elements semantically.'
        });
      }
    });

    doc.querySelectorAll('a').forEach(function (a) {
      if (!a.hasAttribute('href') || !a.getAttribute('href').trim()) {
        pushFinding({
          ruleId: 'keyboard-link-missing-href',
          category: 'keyboard',
          wcag: 'WCAG 2.4.4',
          severity: 'Serious',
          title: 'Anchor <a> element missing href attribute',
          description: 'Links without href are not keyboard-focusable and are omitted from screen-reader link lists.',
          selector: getCssSelector(a),
          brokenHtml: truncateSnippet(a),
          fixedHtml: `<a href="./page.html">${(a.textContent || 'Link text').trim()}</a>`,
          remediation: 'Add a valid href URL or convert the element into a <button type="button">.'
        });
      }
    });

    // 6. Typography & Viewport
    const viewportMeta = doc.querySelector('meta[name="viewport"]');
    if (viewportMeta) {
      const content = String(viewportMeta.getAttribute('content') || '').toLowerCase();
      if (/user-scalable\s*=\s*(no|0)/i.test(content) || /maximum-scale\s*=\s*1(\.0+)?(\s|,|$)/i.test(content)) {
        pushFinding({
          ruleId: 'typography-zoom-blocked',
          category: 'typography',
          wcag: 'WCAG 1.4.4',
          severity: 'Critical',
          title: 'Viewport meta disables pinch-to-zoom',
          description: 'Setting user-scalable=no or maximum-scale=1 prevents low-vision users from zooming up to 200%.',
          selector: 'meta[name="viewport"]',
          brokenHtml: truncateSnippet(viewportMeta),
          fixedHtml: '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
          remediation: 'Remove user-scalable=no and maximum-scale=1 restrictions.'
        });
      }
    }

    // 7. Inline Color Contrast & Typography
    doc.querySelectorAll('[style]').forEach(function (el) {
      const styles = parseInlineStyle(el.getAttribute('style'));
      const fontSizePx = parseFontSizePx(styles['font-size']);
      const fontWeight = String(styles['font-weight'] || '').toLowerCase();
      const isBold = fontWeight === 'bold' || parseInt(fontWeight, 10) >= 700;

      if (fontSizePx !== null && fontSizePx < 12) {
        pushFinding({
          ruleId: 'typography-tiny-text',
          category: 'typography',
          wcag: 'WCAG 1.4.12',
          severity: 'Serious',
          title: `Inline font-size too small (${fontSizePx.toFixed(1)}px)`,
          description: 'Text smaller than 12px reduces readability on mobile and desktop screens.',
          selector: getCssSelector(el),
          brokenHtml: truncateSnippet(el),
          fixedHtml: truncateSnippet(el).replace(/font-size\s*:\s*[^;"']+/i, 'font-size: 14px'),
          remediation: 'Increase font size to at least 14px–16px for body text.'
        });
      }

      if (String(styles['text-align'] || '').toLowerCase() === 'justify') {
        pushFinding({
          ruleId: 'typography-justified-text',
          category: 'typography',
          wcag: 'WCAG 1.4.12',
          severity: 'Serious',
          title: 'Justified text alignment detected',
          description: 'Fully justified text creates uneven word spacing that hinders reading.',
          selector: getCssSelector(el),
          brokenHtml: truncateSnippet(el),
          fixedHtml: truncateSnippet(el).replace(/text-align\s*:\s*justify/i, 'text-align: left'),
          remediation: 'Switch text-align from justify to left.'
        });
      }

      const fgHex = parseCssColorToHex(styles.color);
      const bgHex = parseCssColorToHex(styles['background-color'] || styles.background);
      if (fgHex && bgHex) {
        const ratio = computeContrastRatio(fgHex, bgHex);
        const isLarge = fontSizePx !== null && (fontSizePx >= 24 || (isBold && fontSizePx >= 18.67));
        const minRequired = isLarge ? 3.0 : 4.5;
        if (ratio !== null && ratio < minRequired) {
          const suggested = suggestAccessibleColor(fgHex, bgHex, minRequired);
          const suggestedRatio = computeContrastRatio(suggested, bgHex);
          pushFinding({
            ruleId: 'color-low-contrast',
            category: 'color',
            wcag: 'WCAG 1.4.3',
            severity: ratio < 3.0 ? 'Critical' : 'Serious',
            title: `Low inline color contrast (${ratio.toFixed(2)}:1)`,
            description: `${isLarge ? 'Large text' : 'Normal text'} (${fgHex} on ${bgHex}) falls below the ${minRequired}:1 WCAG 2.2 AA threshold.`,
            selector: getCssSelector(el),
            brokenHtml: truncateSnippet(el),
            fixedHtml: truncateSnippet(el).replace(styles.color, suggested),
            remediation: `Update text color from ${fgHex} to ${suggested} on ${bgHex} to reach ${suggestedRatio.toFixed(2)}:1.`,
            fg: fgHex,
            bg: bgHex,
            fixedFg: suggested,
            currentRatio: `${ratio.toFixed(2)}:1`,
            fixedRatio: `${suggestedRatio.toFixed(2)}:1`
          });
        }
      }
    });

    const critCount = findings.filter(function (f) { return f.severity === 'Critical'; }).length;
    const seriousCount = findings.length - critCount;
    const score = Math.max(12, Math.min(100, Math.round(100 - critCount * 11 - seriousCount * 5)));

    return {
      status: 'ok',
      sourceLabel: label,
      auditedAt: new Date().toISOString(),
      score,
      totalViolations: findings.length,
      criticalCount: critCount,
      seriousCount,
      findings,
      domEntries,
      pourScores: computePourScores(findings)
    };
  }

  async function auditUrlWithFetch(url, selectedCategories) {
    const targetUrl = String(url || '').trim();
    if (!targetUrl) {
      return {
        status: 'invalid_url',
        url: targetUrl,
        message: 'Enter a valid http(s) URL before auditing.'
      };
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(function () { controller.abort(); }, 5000) : null;

    try {
      const response = await fetch(targetUrl, controller ? { signal: controller.signal, method: 'GET' } : { method: 'GET' });
      if (timer) window.clearTimeout(timer);
      if (!response.ok) {
        return {
          status: 'cors_blocked',
          url: targetUrl,
          message: 'This site blocked direct browser fetching (CORS). Paste its HTML or attach its .html file to run a real DOM audit.'
        };
      }
      const contentType = String(response.headers.get('content-type') || '').toLowerCase();
      const body = await response.text();
      if (contentType && contentType.indexOf('html') === -1 && body.indexOf('<') === -1) {
        return {
          status: 'cors_blocked',
          url: targetUrl,
          message: 'This site blocked direct browser fetching (CORS). Paste its HTML or attach its .html file to run a real DOM audit.'
        };
      }
      return auditHtmlString(body, targetUrl, selectedCategories);
    } catch (_err) {
      if (timer) window.clearTimeout(timer);
      return {
        status: 'cors_blocked',
        url: targetUrl,
        message: 'This site blocked direct browser fetching (CORS). Paste its HTML or attach its .html file to run a real DOM audit.'
      };
    }
  }

  function aggregateTemplateFixes(auditResults) {
    const list = Array.isArray(auditResults) ? auditResults : [];
    const grouped = new Map();
    const domIndex = [];

    list.forEach(function (res) {
      const findings = Array.isArray(res && res.findings) ? res.findings : [];
      const src = res && res.sourceLabel ? res.sourceLabel : 'HTML Document';
      const createdAt = res && res.auditedAt ? res.auditedAt : new Date().toISOString();

      findings.forEach(function (f) {
        const key = `${f.ruleId || 'rule'}::${normalizeSelector(f.selector)}`;
        let group = grouped.get(key);
        if (!group) {
          group = {
            id: `FX-${String(grouped.size + 1).padStart(3, '0')}`,
            key,
            ruleId: f.ruleId,
            severity: f.severity || 'Serious',
            wcag: f.wcag || 'WCAG 4.1.2',
            title: f.title || 'Accessibility finding',
            summary: f.description || '',
            selector: f.selector || 'document',
            template: f.sourceLabel || src,
            categories: [f.category || 'aria'],
            fg: f.fg || null,
            bg: f.bg || null,
            fixedFg: f.fixedFg || null,
            currentRatio: f.currentRatio || null,
            fixedRatio: f.fixedRatio || null,
            brokenHtml: f.brokenHtml || '',
            fixedHtml: f.fixedHtml || '',
            remediationSteps: f.remediation ? [f.remediation] : [],
            affectedUrls: [src],
            pages: 1,
            createdAt,
            scoreImpact: f.severity === 'Critical' ? 8 : 4
          };
          grouped.set(key, group);
        } else {
          if (group.affectedUrls.indexOf(src) === -1) {
            group.affectedUrls.push(src);
            group.pages = group.affectedUrls.length;
          }
          if (group.categories.indexOf(f.category) === -1 && f.category) {
            group.categories.push(f.category);
          }
          if (f.severity === 'Critical') {
            group.severity = 'Critical';
            group.scoreImpact = 8;
          }
        }

        domIndex.push({
          id: `DOM-${domIndex.length + 1}`,
          fixId: group.id,
          selector: f.selector || 'document',
          template: src,
          domSnippet: f.brokenHtml || '',
          pages: group.pages,
          category: f.category || 'aria',
          wcag: f.wcag || 'WCAG 4.1.2',
          severity: f.severity || 'Serious',
          site: src
        });
      });
    });

    const templateFixes = Array.from(grouped.values());
    const alerts = templateFixes.map(function (fix) {
      return {
        id: `ALT-${fix.id}`,
        fixId: fix.id,
        severity: fix.severity,
        site: fix.affectedUrls[0] || fix.template,
        title: fix.title,
        summary: `${fix.wcag} on ${fix.selector} (${fix.pages} source${fix.pages === 1 ? '' : 's'})`,
        createdAt: fix.createdAt
      };
    });

    return {
      templateFixes,
      domIndex,
      alerts
    };
  }

  window.ACCESSATLAS_AUDITOR = {
    auditHtmlString,
    auditUrlWithFetch,
    aggregateTemplateFixes,
    computeContrastRatio,
    suggestAccessibleColor
  };
})();

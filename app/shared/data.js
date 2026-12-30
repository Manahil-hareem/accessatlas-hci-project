/* AccessAtlas Mobile Companion — Static WCAG 2.2 Metadata Only
 * Zero demo/sample data. 100% offline and independent.
 */
(function () {
  'use strict';

  const CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'color', label: 'Color & Contrast' },
    { id: 'typography', label: 'Typography & Readability' },
    { id: 'images', label: 'Images & Alt Text' },
    { id: 'forms', label: 'Forms & Labels' },
    { id: 'headings', label: 'Headings & Structure' },
    { id: 'aria', label: 'ARIA & Landmarks' },
    { id: 'keyboard', label: 'Keyboard & Focus' }
  ];

  const WCAG_CRITERIA = {
    'WCAG 1.1.1': {
      title: 'Non-text Content',
      level: 'A',
      principle: 'Perceivable',
      summary: 'Non-text content such as images must include a meaningful text alternative or be marked decorative.'
    },
    'WCAG 1.3.1': {
      title: 'Info and Relationships',
      level: 'A',
      principle: 'Perceivable',
      summary: 'Information, structure, and heading hierarchy must be programmatically determinable.'
    },
    'WCAG 1.4.3': {
      title: 'Contrast (Minimum)',
      level: 'AA',
      principle: 'Perceivable',
      summary: 'Visual presentation of text must have a contrast ratio of at least 4.5:1 (3.0:1 for large text).'
    },
    'WCAG 1.4.4': {
      title: 'Resize Text',
      level: 'AA',
      principle: 'Perceivable',
      summary: 'Pages must allow zooming and text resizing up to 200% without loss of content or functionality.'
    },
    'WCAG 1.4.12': {
      title: 'Text Spacing',
      level: 'AA',
      principle: 'Perceivable',
      summary: 'Typography should stay readable with clear sizing, left-aligned text, and adequate spacing.'
    },
    'WCAG 2.1.1': {
      title: 'Keyboard',
      level: 'A',
      principle: 'Operable',
      summary: 'All interactive functionality must be operable through a keyboard interface.'
    },
    'WCAG 2.4.2': {
      title: 'Page Titled',
      level: 'A',
      principle: 'Operable',
      summary: 'Documents must have a descriptive <title> describing topic or purpose.'
    },
    'WCAG 2.4.3': {
      title: 'Focus Order',
      level: 'A',
      principle: 'Operable',
      summary: 'Interactive components must receive focus in an order that preserves meaning and operability.'
    },
    'WCAG 2.4.4': {
      title: 'Link Purpose (In Context)',
      level: 'A',
      principle: 'Operable',
      summary: 'Links must be focusable with valid href attributes and clear accessible names.'
    },
    'WCAG 3.1.1': {
      title: 'Language of Page',
      level: 'A',
      principle: 'Understandable',
      summary: 'The default human language of each page must be declared via the <html lang> attribute.'
    },
    'WCAG 3.3.2': {
      title: 'Labels or Instructions',
      level: 'A',
      principle: 'Understandable',
      summary: 'Labels or accessible names must be provided when content requires user input.'
    },
    'WCAG 4.1.2': {
      title: 'Name, Role, Value',
      level: 'A',
      principle: 'Robust',
      summary: 'For all user interface components, name and role must be programmatically determinable.'
    }
  };

  window.ACCESSATLAS_DATA = {
    CATEGORIES,
    WCAG_CRITERIA
  };
})();

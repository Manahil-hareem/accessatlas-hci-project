/* AccessAtlas — Static WCAG 2.2 Metadata Reference
 * ZERO demo, sample, or pre-populated audit data.
 * Only static WCAG 2.2 categories and criterion reference descriptions.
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
    '1.1.1': {
      code: 'WCAG 1.1.1',
      title: 'Non-text Content',
      level: 'A',
      principle: 'Perceivable',
      category: 'images',
      explanation: 'All non-text content such as images must include a meaningful text alternative, unless marked as decorative.'
    },
    '1.3.1': {
      code: 'WCAG 1.3.1',
      title: 'Info and Relationships',
      level: 'A',
      principle: 'Perceivable',
      category: 'headings',
      explanation: 'Document structure such as landmarks, headings, and form labels must be conveyed programmatically.'
    },
    '1.4.3': {
      code: 'WCAG 1.4.3',
      title: 'Contrast (Minimum)',
      level: 'AA',
      principle: 'Perceivable',
      category: 'color',
      explanation: 'Normal text requires a contrast ratio of at least 4.5:1; large text requires at least 3.0:1.'
    },
    '1.4.4': {
      code: 'WCAG 1.4.4',
      title: 'Resize Text',
      level: 'AA',
      principle: 'Perceivable',
      category: 'typography',
      explanation: 'Pages must allow users to zoom text up to 200% without losing content or functionality.'
    },
    '1.4.12': {
      code: 'WCAG 1.4.12',
      title: 'Text Spacing',
      level: 'AA',
      principle: 'Perceivable',
      category: 'typography',
      explanation: 'Text styling should remain readable without forced justification or tiny fixed font sizes.'
    },
    '2.1.1': {
      code: 'WCAG 2.1.1',
      title: 'Keyboard',
      level: 'A',
      principle: 'Operable',
      category: 'keyboard',
      explanation: 'All interactive controls must be operable through a keyboard interface with semantic roles and focusability.'
    },
    '2.4.2': {
      code: 'WCAG 2.4.2',
      title: 'Page Titled',
      level: 'A',
      principle: 'Operable',
      category: 'aria',
      explanation: 'Every HTML document must provide a descriptive <title> describing its topic or purpose.'
    },
    '2.4.3': {
      code: 'WCAG 2.4.3',
      title: 'Focus Order',
      level: 'A',
      principle: 'Operable',
      category: 'keyboard',
      explanation: 'Avoid positive tabindex values that disrupt natural DOM tab order.'
    },
    '2.4.4': {
      code: 'WCAG 2.4.4',
      title: 'Link Purpose (In Context)',
      level: 'A',
      principle: 'Operable',
      category: 'keyboard',
      explanation: 'Links should have an href destination and an accessible name describing where they lead.'
    },
    '3.1.1': {
      code: 'WCAG 3.1.1',
      title: 'Language of Page',
      level: 'A',
      principle: 'Understandable',
      category: 'aria',
      explanation: 'The root <html> element must define a valid lang attribute for screen reader pronunciation.'
    },
    '3.3.2': {
      code: 'WCAG 3.3.2',
      title: 'Labels or Instructions',
      level: 'A',
      principle: 'Understandable',
      category: 'forms',
      explanation: 'Form controls must have visible or programmatically associated labels.'
    },
    '4.1.2': {
      code: 'WCAG 4.1.2',
      title: 'Name, Role, Value',
      level: 'A',
      principle: 'Robust',
      category: 'aria',
      explanation: 'Interactive components such as buttons and links must expose an accessible name, role, and state.'
    }
  };

  window.ACCESSATLAS_DATA = {
    CATEGORIES,
    WCAG_CRITERIA
  };
})();

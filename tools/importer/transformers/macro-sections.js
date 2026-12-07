/* eslint-disable */
/* global WebImporter */

/**
 * Banco Macro sections transformer.
 *
 * beforeTransform: resolve every section element (selectors tried in order) while the
 * original DOM still exists, then walk in reverse inserting <hr> breaks before every
 * non-first section. Styled sections get a temporary marker on their <hr>. A styled
 * first section gets a temporary marked <hr> that is removed in afterTransform.
 *
 * afterTransform: walk in reverse and insert Section Metadata (style) after each
 * marked <hr>'s section content, i.e. right before the next section break.
 */

const MARKER = 'data-excat-section-id';

function normaliseMain(element) {
  // Live DOM interleaves inline script/style children in .mc-main-content; the
  // template's :nth-child(N) selectors assume only the 14 content children.
  element.querySelectorAll('.mc-main-content').forEach((main) => {
    [...main.children].forEach((child) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'LINK'].includes(child.tagName)) child.remove();
    });
  });
}

function findSection(element, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    try {
      const el = element.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector - try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const sections = (payload && payload.template && payload.template.sections) || [];
  if (sections.length < 2) return;
  const document = element.ownerDocument;

  if (hookName === 'beforeTransform') {
    normaliseMain(element);

    // Resolve all elements first so inserted <hr>s cannot shift :nth-child matches.
    const resolved = sections.map((s) => ({ section: s, el: findSection(element, s) }));

    for (let i = resolved.length - 1; i >= 0; i -= 1) {
      const { section, el } = resolved[i];
      if (!el || !el.parentNode) continue;
      const isFirst = i === 0;
      if (isFirst && !section.style) continue;
      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER, section.id);
      if (isFirst) hr.setAttribute('data-excat-first', 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    const allHrs = () => [...element.querySelectorAll('hr')];

    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const hr = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      if (!hr) continue;

      // Section content ends right before the next <hr> sibling (or end of parent).
      let anchor = hr;
      let next = hr.nextElementSibling;
      while (next && next.tagName !== 'HR') {
        anchor = next;
        next = next.nextElementSibling;
      }

      const meta = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });
      anchor.after(meta);

      if (hr.getAttribute('data-excat-first') === 'true') {
        hr.remove();
      } else {
        hr.removeAttribute(MARKER);
      }
    }

    // Safety: strip any leftover markers
    allHrs().forEach((hr) => {
      if (hr.getAttribute('data-excat-first') === 'true') hr.remove();
      hr.removeAttribute(MARKER);
    });
  }
}

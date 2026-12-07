/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-icon-links
 * Source: .cards-accesos .owl-carousel  (items: .card-acceso, each an <a> wrapping icon img + label p)
 * One row per tile: Cell 1 icon | Cell 2 label as link (+ optional .bajada sub-label)
 * Owl clones are skipped and tiles are de-duplicated by href + label.
 */

function textOf(el) {
  if (!el) return '';
  return el.textContent.replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const cells = [];
  const seen = new Set();

  const items = [...element.querySelectorAll('.card-acceso')]
    .filter((item) => !item.closest('.owl-item.cloned'));

  items.forEach((item) => {
    const anchor = item.querySelector('a[href]');
    const href = anchor ? anchor.getAttribute('href').trim() : '';
    const labelEl = [...item.querySelectorAll('p')].find((p) => !p.classList.contains('bajada') && textOf(p));
    const img = item.querySelector('img');
    const label = textOf(labelEl) || (img && img.getAttribute('alt')) || '';

    const key = `${href}|${label}`;
    if (seen.has(key)) return;
    seen.add(key);

    const iconCell = [];
    // SVG icons are converted by the importer into :icon-name: tokens
    if (img) iconCell.push(img);

    const textCell = [];
    if (label) {
      const p = document.createElement('p');
      if (href) {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        p.append(link);
      } else {
        p.textContent = label;
      }
      textCell.push(p);
    }
    const sub = textOf(item.querySelector('p.bajada'));
    if (sub) {
      const p = document.createElement('p');
      p.textContent = sub;
      textCell.push(p);
    }

    if (!iconCell.length && !textCell.length) return;
    cells.push([iconCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon-links', cells });
  element.replaceWith(block);
}

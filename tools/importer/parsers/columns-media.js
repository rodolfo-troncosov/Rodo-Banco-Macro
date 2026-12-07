/* eslint-disable */
/* global WebImporter */
import { wrapCta } from '../utils/cta.js';

/**
 * Parser: columns-media
 * Source: .contenedor > .container_module  (.img_left / .img_right)
 *   image column: .img_container_module img
 *   text column:  .text_module -> non-empty heading, paragraphs, CTA link
 *                 (empty h3.title_module / p.info_module are dropped; when there is no
 *                  heading, a leading <strong> in the first paragraph becomes the heading)
 * One row, two cells in source order (image left or right).
 */

function textOf(el) {
  if (!el) return '';
  const clone = el.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

/** Split a node's inline children into paragraph groups at <br> runs; pull links out as CTAs. */
function splitParagraph(document, p) {
  const out = [];
  let current = document.createElement('p');
  const flush = () => {
    if (current.textContent.trim() || current.querySelector('img')) out.push(current);
    current = document.createElement('p');
  };
  [...p.childNodes].forEach((node) => {
    if (node.nodeType === 1 && node.tagName === 'BR') {
      flush();
    } else if (node.nodeType === 1 && node.tagName === 'A') {
      flush();
      const cta = document.createElement('p');
      cta.append(wrapCta(document, node, node));
      out.push(cta);
    } else {
      current.append(node);
    }
  });
  flush();
  // trim stray whitespace
  out.forEach((el) => {
    if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.textContent = el.firstChild.textContent.replace(/^\s+/, '');
    if (el.lastChild && el.lastChild.nodeType === 3) el.lastChild.textContent = el.lastChild.textContent.replace(/\s+$/, '');
  });
  return out;
}

export default function parse(element, { document }) {
  const columns = [];

  [...element.children].forEach((col) => {
    if (col.classList.contains('img_container_module') || (!col.classList.contains('text_module') && col.querySelector('img') && !textOf(col))) {
      const imgs = [...col.querySelectorAll('img')];
      if (imgs.length) columns.push(imgs);
      return;
    }

    const cell = [];
    let hasHeading = false;
    [...col.children].forEach((child) => {
      if (/^H[1-6]$/.test(child.tagName)) {
        const t = textOf(child);
        if (!t) return;
        const h = document.createElement('h3');
        h.textContent = t;
        cell.push(h);
        hasHeading = true;
        return;
      }
      if (child.tagName === 'P') {
        if (!textOf(child) && !child.querySelector('img, a')) return;
        // Promote a leading bold line to the heading when the column has none
        if (!hasHeading) {
          const firstEl = child.firstElementChild;
          const leadingText = [...child.childNodes].findIndex((n) => n.nodeType === 3 && n.textContent.trim());
          const firstElIdx = firstEl ? [...child.childNodes].indexOf(firstEl) : -1;
          const strong = firstEl && (firstEl.matches('strong, b') ? firstEl : firstEl.querySelector(':scope > strong, :scope > b'));
          if (strong && (leadingText === -1 || firstElIdx < leadingText) && textOf(strong) === textOf(firstEl)) {
            const h = document.createElement('h3');
            h.textContent = textOf(strong);
            cell.push(h);
            hasHeading = true;
            firstEl.remove();
          }
        }
        cell.push(...splitParagraph(document, child));
        return;
      }
      if (child.tagName === 'A') {
        const p = document.createElement('p');
        p.append(child);
        cell.push(p);
        return;
      }
      if (textOf(child) || child.querySelector('img')) cell.push(child);
    });
    if (cell.length) columns.push(cell);
  });

  const cells = columns.length ? [columns] : [];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-media', cells });
  element.replaceWith(block);
}

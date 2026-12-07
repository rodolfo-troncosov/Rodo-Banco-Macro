/* eslint-disable */
/* global WebImporter */
import { wrapCta } from '../utils/cta.js';

/**
 * Parser: columns-banner
 * Source: .section-beneficios .row.banner-02
 *   image column: .pic-banner (img, or inline background-image)
 *   text column:  .txt-banner -> first non-empty heading (h4/h6) as h3, paragraphs, CTA link
 * One row, two cells: illustration | heading, paragraph, CTA link
 */

function textOf(el) {
  if (!el) return '';
  const clone = el.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

function bgImage(el, document) {
  if (!el) return null;
  const style = el.getAttribute('style') || '';
  const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
  if (!m) return null;
  const img = document.createElement('img');
  img.src = m[1];
  return img;
}

export default function parse(element, { document }) {
  const pic = element.querySelector('.pic-banner');
  const txt = element.querySelector('.txt-banner');

  const imageCell = [];
  const img = (pic && pic.querySelector('img'))
    || bgImage(pic, document)
    || bgImage(element, document)
    || [...element.querySelectorAll('img')].find((i) => !txt || !txt.contains(i));
  if (img) imageCell.push(img);

  const textCell = [];
  const scope = txt || element;
  let hasHeading = false;
  [...scope.querySelectorAll('h1, h2, h3, h4, h5, h6, p, a[href]')].forEach((el) => {
    const t = textOf(el);
    if (!t) return;
    if (/^H[1-6]$/.test(el.tagName)) {
      const h = document.createElement(hasHeading ? 'p' : 'h3');
      h.textContent = t;
      textCell.push(h);
      hasHeading = true;
    } else if (el.tagName === 'P') {
      if (el.querySelector('a') && t === [...el.querySelectorAll('a')].map(textOf).join(' ')) return;
      const p = document.createElement('p');
      p.textContent = t;
      textCell.push(p);
    } else {
      const link = document.createElement('a');
      link.href = el.getAttribute('href').trim();
      link.textContent = t;
      const p = document.createElement('p');
      p.append(wrapCta(document, el, link));
      textCell.push(p);
    }
  });

  const cells = [];
  if (imageCell.length || textCell.length) cells.push([imageCell, textCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-banner', cells });
  element.replaceWith(block);
}

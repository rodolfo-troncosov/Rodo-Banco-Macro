/* eslint-disable */
/* global WebImporter */
import { wrapCta } from '../utils/cta.js';

/**
 * Parser: carousel-cards
 * Source: .bm-v2-estirado-container  (items: .bm-v2-estirado-card)
 *   image: inline background-image on .bm-v2-estirado-image (or an <img> inside it)
 *   text:  .bm-v2-estirado-content -> h3 title, p description, a.bm-v2-estirado-btn CTA
 * The track repeats its slides (15 children for 5 real slides): dedupe by title + href.
 * One row per slide: Cell 1 image | Cell 2 heading, paragraph, CTA link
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
  const cells = [];
  const seen = new Set();

  // The site's JS clones slides for infinite scroll and marks clones aria-hidden="true".
  const all = [...element.querySelectorAll('.bm-v2-estirado-card')]
    .filter((item) => !item.closest('.owl-item.cloned'));
  const visible = all.filter((item) => item.getAttribute('aria-hidden') !== 'true');
  const items = visible.length ? visible : all;

  items.forEach((item) => {
    const content = item.querySelector('.bm-v2-estirado-content') || item;
    const heading = [...content.querySelectorAll('h1, h2, h3, h4, h5, h6')].find((h) => textOf(h));
    const title = textOf(heading);
    const cta = content.querySelector('a[href]');
    const href = cta ? cta.getAttribute('href').trim() : '';

    const key = `${title}|${href}`;
    if (seen.has(key)) return;
    seen.add(key);

    const imageCell = [];
    const imgWrap = item.querySelector('.bm-v2-estirado-image');
    const img = (imgWrap && imgWrap.querySelector('img'))
      || bgImage(imgWrap, document)
      || bgImage(item.querySelector('[style*="background"]'), document);
    if (img) imageCell.push(img);

    const textCell = [];
    if (title) {
      const h = document.createElement('h3');
      h.textContent = title;
      textCell.push(h);
    }
    content.querySelectorAll('p').forEach((p) => {
      const t = textOf(p);
      if (!t) return;
      const para = document.createElement('p');
      para.textContent = t;
      textCell.push(para);
    });
    if (cta && textOf(cta)) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = textOf(cta);
      const p = document.createElement('p');
      p.append(wrapCta(document, cta, link));
      textCell.push(p);
    }

    if (!imageCell.length && !textCell.length) return;
    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-cards', cells });
  element.replaceWith(block);
}

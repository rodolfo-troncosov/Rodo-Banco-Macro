/* eslint-disable */
/* global WebImporter */
import { wrapCta } from '../utils/cta.js';

/**
 * Parser: cards-horizontal
 * Source: section#set-banners > .container > .row  (items: .banner-01)
 *   image: <img> in .banner-01 or inline background-image on .banner-01 / .pic-banner
 *   text:  .txt-banner -> first non-empty heading (h4/h6; empty h5 dropped), paragraphs, CTA link
 * One row per card: Cell 1 image | Cell 2 heading, paragraph, CTA link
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

  const items = [...element.querySelectorAll('.banner-01')]
    .filter((item) => !item.closest('.owl-item.cloned'));

  items.forEach((item) => {
    const txt = item.querySelector('.txt-banner') || item;

    const imageCell = [];
    const img = [...item.querySelectorAll('img')].find((i) => !txt.contains(i) || txt === item);
    const picture = img
      || bgImage(item, document)
      || bgImage(item.querySelector('.pic-banner'), document)
      || bgImage(item.querySelector('[style*="background"]'), document);
    if (picture) imageCell.push(picture);

    const textCell = [];
    const heading = [...txt.querySelectorAll('h1, h2, h3, h4, h5, h6')].find((h) => textOf(h));
    if (heading) {
      const h = document.createElement('h3');
      h.textContent = textOf(heading);
      textCell.push(h);
    }

    txt.querySelectorAll('p').forEach((p) => {
      if (!textOf(p)) return;
      if (p.querySelector('a') && textOf(p) === [...p.querySelectorAll('a')].map(textOf).join(' ')) return;
      const para = document.createElement('p');
      para.textContent = textOf(p);
      textCell.push(para);
    });

    txt.querySelectorAll('a[href]').forEach((a) => {
      const label = textOf(a);
      if (!label) return;
      const link = document.createElement('a');
      link.href = a.getAttribute('href').trim();
      link.textContent = label;
      const p = document.createElement('p');
      p.append(wrapCta(document, a, link));
      textCell.push(p);
    });

    if (!imageCell.length && !textCell.length) return;
    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-horizontal', cells });
  element.replaceWith(block);
}

/* eslint-disable */
/* global WebImporter */
import { wrapCta } from '../utils/cta.js';

/**
 * Parser: cards-image-cta
 * Sources:
 *   rc2: section.mod--card--container  (.mod--card items)
 *        title h3.title-h3 (strong > h6), description h6.subtitle-h6,
 *        CTA a.mod--card--btn, image img.card--img
 *   rc8: section#mod-card-container .row.mx-auto.my-auto  (.card-front items)
 *        title .content-mod-card > h6 (empty h4 dropped), description p,
 *        CTA a.btn, image in sibling div. .card-back (hover face) is ignored.
 * One row per card: Cell 1 image | Cell 2 heading, paragraph, CTA link
 */

function textOf(el) {
  if (!el) return '';
  const clone = el.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

function makeLink(document, a) {
  if (!a || !a.getAttribute('href')) return null;
  const label = textOf(a);
  if (!label) return null;
  const link = document.createElement('a');
  link.href = a.getAttribute('href').trim();
  link.textContent = label;
  const p = document.createElement('p');
  p.append(wrapCta(document, a, link));
  return p;
}

export default function parse(element, { document }) {
  const cells = [];

  // rc2 cards and rc8 front faces are disjoint, no overlap
  const items = [...element.querySelectorAll('.mod--card, .card-front')]
    .filter((item) => !item.closest('.owl-item.cloned'));

  items.forEach((item) => {
    let titleText = '';
    let descText = '';
    let cta = null;
    let img = null;

    if (item.classList.contains('mod--card')) {
      titleText = textOf(item.querySelector('.title-h3'));
      descText = textOf(item.querySelector('.subtitle-h6'));
      cta = item.querySelector('a.mod--card--btn');
      img = item.querySelector('img.card--img') || item.querySelector('img');
    } else {
      const content = item.querySelector('.content-mod-card');
      if (content) {
        const heading = [...content.querySelectorAll(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6')]
          .find((h) => textOf(h));
        titleText = textOf(heading);
        descText = [...content.querySelectorAll(':scope > p')].map(textOf).filter(Boolean).join(' ');
        cta = content.querySelector(':scope > a[href]');
      }
      img = item.querySelector(':scope > div:not(.content-mod-card) img') || item.querySelector('img');
    }

    const imageCell = [];
    if (img) imageCell.push(img);

    const textCell = [];
    if (titleText) {
      const h = document.createElement('h3');
      h.textContent = titleText;
      textCell.push(h);
    }
    if (descText) {
      const p = document.createElement('p');
      p.textContent = descText;
      textCell.push(p);
    }
    const ctaP = makeLink(document, cta);
    if (ctaP) textCell.push(ctaP);

    if (!imageCell.length && !textCell.length) return;
    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-image-cta', cells });
  element.replaceWith(block);
}

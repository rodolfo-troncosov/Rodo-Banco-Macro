/* eslint-disable */
/* global WebImporter */
import { wrapCta } from '../utils/cta.js';

/**
 * Parser: carousel-hero
 * Source: .mc-main-content > div.owl-carousel[id^="custom--slider-"]
 * One row per slide:
 *   Cell 1: desktop image, then mobile image (block treats 2nd picture as mobile)
 *   Cell 2: heading (from h4.custom--slider--title), paragraphs, CTA links
 */

function textOf(el) {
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

  const slides = [...element.querySelectorAll('.custom--slider')]
    .filter((s) => !s.closest('.owl-item.cloned'));

  const seen = new Set();
  slides.forEach((slide) => {
    const titleEl = slide.querySelector('.custom--slider--title');
    const title = titleEl ? textOf(titleEl) : '';

    const desktop = slide.querySelector('img.d-md-block');
    const mobile = slide.querySelector('img.d-md-none');
    const key = `${title}|${desktop ? desktop.getAttribute('src') : ''}`;
    if (seen.has(key)) return;
    seen.add(key);

    // Image cell: desktop first, mobile second
    const imageCell = [];
    if (desktop) imageCell.push(desktop);
    if (mobile) imageCell.push(mobile);
    if (!imageCell.length) {
      const anyImg = slide.querySelector('img');
      if (anyImg) imageCell.push(anyImg);
      else {
        const bg = bgImage(slide, document) || bgImage(slide.querySelector('[style*="background"]'), document);
        if (bg) imageCell.push(bg);
      }
    }

    // Text cell
    const textCell = [];
    if (title) {
      const h = document.createElement('h2');
      h.textContent = title;
      textCell.push(h);
    }

    slide.querySelectorAll('.custom--slider--text > p').forEach((p) => {
      if (p.textContent.trim()) textCell.push(p);
    });

    slide.querySelectorAll('.bm-banner-cta a[href]').forEach((a) => {
      const label = a.textContent.replace(/\s+/g, ' ').trim();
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

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-hero', cells });
  element.replaceWith(block);
}

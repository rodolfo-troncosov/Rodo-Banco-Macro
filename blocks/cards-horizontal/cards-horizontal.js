import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/** Card layout: image on the left, title / text / CTA on the right. */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-horizontal-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-horizontal-card';

    [...row.children].forEach((cell) => {
      const hasText = cell.textContent.trim() !== '';
      if (cell.querySelector('picture') && !hasText && !li.querySelector('.cards-horizontal-card-image')) {
        cell.className = 'cards-horizontal-card-image';
        li.prepend(cell);
      } else if (hasText || cell.querySelector('a')) {
        const existing = li.querySelector('.cards-horizontal-card-body');
        if (existing) {
          existing.append(...cell.childNodes);
        } else {
          cell.className = 'cards-horizontal-card-body';
          li.append(cell);
        }
      }
    });

    // drop empty headings (source sometimes carries an empty h5 before the title)
    li.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
      if (!h.textContent.trim() && !h.querySelector('img')) h.remove();
    });

    if (!li.querySelector('.cards-horizontal-card-image')) li.classList.add('cards-horizontal-card-no-image');
    if (li.children.length) ul.append(li);
  });

  optimizeImages(ul);
  block.replaceChildren(ul);
}

import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '1000' }]));
  });
}

/** Two columns: large image beside heading / text / CTA. Image side follows authoring order. */
export default function decorate(block) {
  optimizeImages(block);
  const firstRow = block.firstElementChild;
  const colCount = firstRow ? firstRow.children.length : 0;
  block.classList.add(`columns-media-${colCount}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-media-row');
    [...row.children].forEach((col, idx) => {
      // drop empty headings (source carries an empty h3 before the real title)
      col.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
        if (!h.textContent.trim() && !h.querySelector('img')) h.remove();
      });
      const pic = col.querySelector('picture');
      if (pic && !col.textContent.trim()) {
        col.classList.add('columns-media-img-col');
        if (idx > 0) row.classList.add('columns-media-image-end');
      } else {
        col.classList.add('columns-media-text-col');
        // mark the subtitle line that follows the title (styled without sibling selectors)
        const heading = col.querySelector('h1, h2, h3, h4, h5, h6');
        const next = heading?.nextElementSibling;
        if (next?.tagName === 'P' && !next.querySelector('a')) next.classList.add('columns-media-subtitle');
      }
    });
  });
}

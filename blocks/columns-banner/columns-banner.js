import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/** Rounded banner box: illustration | title, text, CTA. */
export default function decorate(block) {
  optimizeImages(block);
  [...block.children].forEach((row) => {
    row.classList.add('columns-banner-row');
    [...row.children].forEach((col) => {
      col.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
        if (!h.textContent.trim() && !h.querySelector('img')) h.remove();
      });
      if (!col.textContent.trim() && !col.querySelector('picture, img, svg')) {
        col.remove();
        return;
      }
      if (col.querySelector('picture, img') && !col.textContent.trim()) {
        col.classList.add('columns-banner-img-col');
      } else {
        col.classList.add('columns-banner-text-col');
      }
    });
  });
}

import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

/**
 * Card layout: text (title + description) on top, image below, with the CTA
 * overlaid on the bottom of the image (CSS positions it against the card).
 * The CTA stays at the end of the text body so narrow layouts can show it inline.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-image-cta-card';

    let imageCell = null;
    let bodyCell = null;
    [...row.children].forEach((cell) => {
      const onlyPicture = cell.querySelector('picture, img') && !cell.textContent.trim();
      if (onlyPicture && !imageCell) {
        imageCell = cell;
      } else if (cell.textContent.trim() || cell.querySelector('a')) {
        if (!bodyCell) bodyCell = cell;
        else bodyCell.append(...cell.childNodes);
      }
    });

    if (bodyCell) {
      bodyCell.className = 'cards-image-cta-card-body';
      li.append(bodyCell);

      // CTA: the last link in the body, kept in (or moved to) its own block at the end
      const links = [...bodyCell.querySelectorAll('a')];
      const cta = links[links.length - 1];
      if (cta) {
        let ctaWrapper = cta.closest('p');
        if (!ctaWrapper || !bodyCell.contains(ctaWrapper)
          || ctaWrapper.textContent.trim() !== cta.textContent.trim()) {
          ctaWrapper = document.createElement('p');
          ctaWrapper.append(cta);
        }
        ctaWrapper.classList.add('cards-image-cta-card-cta');
        bodyCell.append(ctaWrapper);
      }
    }

    if (imageCell) {
      imageCell.className = 'cards-image-cta-card-image';
      li.append(imageCell);
    } else {
      li.classList.add('cards-image-cta-card-no-image');
    }

    if (li.children.length) ul.append(li);
  });

  optimizeImages(ul);
  block.replaceChildren(ul);
}

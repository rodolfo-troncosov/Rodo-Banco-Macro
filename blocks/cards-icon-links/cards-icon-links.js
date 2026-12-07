import { createOptimizedPicture } from '../../scripts/aem.js';

const CHEVRON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 27" width="15" height="27" aria-hidden="true" focusable="false"><path d="M2 2l11 11.5L2 25" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]));
  });
}

const isIconCell = (cell) => !cell.textContent.trim()
  && !!cell.querySelector('picture, img, svg, .icon');

function buildCard(row) {
  const li = document.createElement('li');
  li.className = 'cards-icon-links-card';

  [...row.children].forEach((cell) => {
    if (isIconCell(cell) && !li.querySelector('.cards-icon-links-card-icon')) {
      cell.className = 'cards-icon-links-card-icon';
      li.prepend(cell);
    } else if (cell.textContent.trim() || cell.querySelector('a')) {
      const body = li.querySelector('.cards-icon-links-card-body');
      if (body) body.append(...cell.childNodes);
      else {
        cell.className = 'cards-icon-links-card-body';
        li.append(cell);
      }
    }
  });

  // an icon authored inside the text cell is lifted out
  if (!li.querySelector('.cards-icon-links-card-icon')) {
    const icon = li.querySelector('.cards-icon-links-card-body picture, .cards-icon-links-card-body .icon');
    if (icon) {
      const iconCell = document.createElement('div');
      iconCell.className = 'cards-icon-links-card-icon';
      const parent = icon.parentElement;
      iconCell.append(icon);
      if (parent && parent.tagName === 'P' && !parent.textContent.trim() && !parent.children.length) parent.remove();
      li.prepend(iconCell);
    }
  }

  // EDS button decoration is not wanted on tile labels
  li.querySelectorAll('a.button').forEach((a) => a.classList.remove('button', 'primary', 'secondary', 'accent'));
  li.querySelectorAll('.button-container').forEach((p) => p.classList.remove('button-container'));

  if (li.querySelector('a[href]')) li.classList.add('cards-icon-links-card-linked');
  return li.children.length ? li : null;
}

function createArrow(direction, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `cards-icon-links-nav cards-icon-links-nav-${direction}`;
  button.setAttribute('aria-label', label);
  button.innerHTML = CHEVRON;
  return button;
}

/** Tiles: small icon + link label in a swipeable row; the whole tile is clickable. */
export default async function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-icon-links-list';

  [...block.children].forEach((row) => {
    const li = buildCard(row);
    if (li) ul.append(li);
  });

  optimizeImages(ul);

  const prev = createArrow('prev', 'Anterior');
  const next = createArrow('next', 'Siguiente');
  block.replaceChildren(ul, prev, next);

  const step = () => {
    const card = ul.querySelector('.cards-icon-links-card');
    if (!card) return ul.clientWidth;
    const gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  const updateNav = () => {
    const max = ul.scrollWidth - ul.clientWidth;
    const scrollable = max > 1;
    block.classList.toggle('is-scrollable', scrollable);
    prev.hidden = !scrollable || ul.scrollLeft <= 1;
    next.hidden = !scrollable || ul.scrollLeft >= max - 1;
  };

  block.addEventListener('click', (e) => {
    const arrow = e.target.closest('.cards-icon-links-nav');
    if (!arrow) return;
    const dir = arrow.classList.contains('cards-icon-links-nav-prev') ? -1 : 1;
    ul.scrollBy({ left: dir * step(), behavior: 'smooth' });
  });

  ul.addEventListener('scroll', updateNav, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(updateNav).observe(ul);
  updateNav();

  // tiles cut off by the scroller edge are dimmed, as in the source slider
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-partial', entry.intersectionRatio < 0.95);
      });
    }, { root: ul, threshold: [0, 0.5, 0.95, 1] });
    ul.querySelectorAll('.cards-icon-links-card').forEach((li) => io.observe(li));
  }
}

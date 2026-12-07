import { createOptimizedPicture } from '../../scripts/aem.js';

const AUTOPLAY_MS = 5000;
const TRANSITION_MS = 500;
const SWIPE_THRESHOLD = 40;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function createSlide(row, slideIndex, carouselId) {
  const slide = document.createElement('li');
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-cards-${carouselId}-slide-${slideIndex}`;
  slide.classList.add('carousel-cards-slide');

  optimizeImages(row);
  const cells = [...row.querySelectorAll(':scope > div')];
  const imageCell = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim())
    || cells.find((c) => c.querySelector('picture, img'));
  cells.forEach((cell) => {
    if (cell === imageCell) {
      cell.classList.add('carousel-cards-slide-image');
      slide.append(cell);
    } else if (cell.textContent.trim() || cell.querySelector('a, img')) {
      cell.classList.add('carousel-cards-slide-content');
      slide.append(cell);
    }
  });
  if (!imageCell) slide.classList.add('carousel-cards-slide-no-image');

  // a paragraph holding only a link is the card CTA (authored plain, bold or italic)
  slide.querySelectorAll('.carousel-cards-slide-content p').forEach((p) => {
    const links = p.querySelectorAll('a[href]');
    if (links.length === 1 && p.textContent.trim() === links[0].textContent.trim()) {
      p.classList.add('carousel-cards-cta-wrapper');
      links[0].classList.add('carousel-cards-cta');
    }
  });

  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    if (!heading.id) heading.id = `${slide.id}-title`;
    slide.setAttribute('aria-labelledby', heading.id);
  }
  return slide;
}

function createClone(slide) {
  const clone = slide.cloneNode(true);
  clone.removeAttribute('id');
  clone.removeAttribute('aria-labelledby');
  clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  clone.classList.add('carousel-cards-slide-clone');
  clone.setAttribute('aria-hidden', 'true');
  clone.inert = true;
  clone.querySelectorAll('a, button').forEach((el) => { el.tabIndex = -1; });
  return clone;
}

/**
 * Looping track like the source: the active card is centered in the full-bleed viewport,
 * one set of clones on each side keeps neighbours visible; dots, autoplay, swipe, keys.
 */
function initCarousel(block, slides) {
  const viewport = block.querySelector('.carousel-cards-slides-container');
  const track = block.querySelector('.carousel-cards-slides');
  const dots = [...block.querySelectorAll('.carousel-cards-slide-indicator button')];
  const count = slides.length;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 0;
  let offset = 0;
  let busy = false;
  let lockTimer;
  let autoplayTimer;
  let hovered = false;
  let focused = false;

  slides.slice().reverse().forEach((s) => track.prepend(createClone(s)));
  slides.forEach((s) => track.append(createClone(s)));

  const positionFor = (index) => {
    const target = track.children[index + count];
    return viewport.clientWidth / 2 - (target.offsetLeft + target.offsetWidth / 2);
  };

  const setTransform = (x, animate) => {
    track.style.transition = animate ? '' : 'none';
    track.style.transform = `translateX(${x}px)`;
  };

  const updateDots = () => {
    const active = ((current % count) + count) % count;
    block.dataset.activeSlide = active;
    dots.forEach((dot, idx) => {
      if (idx === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    slides.forEach((s, idx) => s.classList.toggle('is-active', idx === active));
  };

  const layout = (animate) => {
    offset = positionFor(current);
    setTransform(offset, animate && !reduceMotion);
    if (animate && !reduceMotion) {
      busy = true;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(() => { busy = false; }, TRANSITION_MS + 100);
    } else {
      // flush so the next animated move starts from here
      track.getBoundingClientRect();
      busy = false;
    }
    updateDots();
  };

  const wrap = () => {
    if (current >= count) { current = 0; layout(false); }
    if (current < 0) { current = count - 1; layout(false); }
  };

  const goTo = (index) => {
    if (busy || index === current) return;
    current = index;
    layout(true);
    if (reduceMotion) wrap();
  };

  track.addEventListener('transitionend', (e) => {
    if (e.target !== track) return;
    busy = false;
    clearTimeout(lockTimer);
    wrap();
  });

  // autoplay, paused while hovered, focused or hidden (as on the source)
  const stop = () => { clearInterval(autoplayTimer); autoplayTimer = null; };
  const start = () => {
    stop();
    if (reduceMotion || hovered || focused) return;
    autoplayTimer = setInterval(() => {
      if (!document.hidden && !busy) goTo(current + 1);
    }, AUTOPLAY_MS);
  };
  block.addEventListener('mouseenter', () => { hovered = true; stop(); });
  block.addEventListener('mouseleave', () => { hovered = false; start(); });
  block.addEventListener('focusin', (e) => {
    // pause for keyboard focus only; a mouse click on a dot keeps autoplay running
    if (!e.target.matches(':focus-visible')) return;
    focused = true;
    stop();
    const slide = e.target.closest('.carousel-cards-slide:not(.carousel-cards-slide-clone)');
    if (slide) goTo(parseInt(slide.dataset.slideIndex, 10));
  });
  block.addEventListener('focusout', (e) => {
    if (block.contains(e.relatedTarget)) return;
    focused = false;
    start();
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  // focusing a link must not scroll the clipped viewport
  viewport.addEventListener('scroll', () => { viewport.scrollLeft = 0; });

  dots.forEach((dot, idx) => dot.addEventListener('click', () => goTo(idx)));

  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // swipe / drag
  let startX = null;
  let startY = 0;
  let dx = 0;
  let dragging = false;
  let suppressClick = false;
  // swallow the click that follows a drag so links inside cards don't fire
  viewport.addEventListener('click', (e) => {
    if (!suppressClick) return;
    e.preventDefault();
    e.stopPropagation();
  }, { capture: true });
  viewport.addEventListener('pointerdown', (e) => {
    if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
    dragging = false;
  });
  viewport.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    dx = e.clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - startY)) return;
      dragging = true;
      stop();
      viewport.setPointerCapture(e.pointerId);
      block.classList.add('is-dragging');
    }
    setTransform(offset + dx, false);
  });
  const endDrag = () => {
    if (startX === null) return;
    startX = null;
    if (!dragging) return;
    dragging = false;
    block.classList.remove('is-dragging');
    if (dx <= -SWIPE_THRESHOLD) current += 1;
    else if (dx >= SWIPE_THRESHOLD) current -= 1;
    layout(true);
    if (reduceMotion) wrap();
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
    if (!hovered && !focused) start();
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('dragstart', (e) => e.preventDefault());

  let resizeTimer;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => layout(false), 100);
  }).observe(viewport);

  layout(false);
  block.querySelectorAll('img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', () => layout(false), { once: true });
  });
  setTimeout(start, 100);
}

let carouselId = 0;
export default function decorate(block) {
  carouselId += 1;
  block.id = `carousel-cards-${carouselId}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  const isSingleSlide = rows.length < 2;

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');
  block.tabIndex = -1;

  const container = document.createElement('div');
  container.classList.add('carousel-cards-slides-container');
  const track = document.createElement('ul');
  track.classList.add('carousel-cards-slides');
  container.append(track);

  let indicators;
  if (!isSingleSlide) {
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Carousel Slide Controls');
    indicators = document.createElement('ol');
    indicators.classList.add('carousel-cards-slide-indicators');
    nav.append(indicators);
    block.append(nav);
  }

  const slides = rows.map((row, idx) => {
    const slide = createSlide(row, idx, carouselId);
    track.append(slide);
    if (indicators) {
      const li = document.createElement('li');
      li.classList.add('carousel-cards-slide-indicator');
      li.dataset.targetSlide = idx;
      li.innerHTML = `<button type="button" aria-label="Show Slide ${idx + 1} of ${rows.length}" aria-controls="${slide.id}"></button>`;
      indicators.append(li);
    }
    row.remove();
    return slide;
  });

  block.prepend(container);
  if (isSingleSlide) {
    block.classList.add('carousel-cards-single');
    return;
  }
  initCarousel(block, slides);
}

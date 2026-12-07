import { createOptimizedPicture } from '../../scripts/aem.js';

const AUTOPLAY_MS = 6000;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(
      createOptimizedPicture(img.src, img.alt, false, [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }]),
    );
  });
}

function updateActiveSlide(block, slideIndex) {
  block.dataset.activeSlide = slideIndex;
  block.querySelectorAll('.carousel-hero-slide').forEach((slide, idx) => {
    const active = idx === slideIndex;
    slide.setAttribute('aria-hidden', !active);
    slide.querySelectorAll('a, button').forEach((el) => {
      if (active) el.removeAttribute('tabindex');
      else el.setAttribute('tabindex', '-1');
    });
  });
  block.querySelectorAll('.carousel-hero-slide-indicator button').forEach((button, idx) => {
    if (idx === slideIndex) {
      button.setAttribute('disabled', '');
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('disabled');
      button.removeAttribute('aria-current');
    }
  });
}

export function showSlide(block, slideIndex = 0) {
  const slides = block.querySelectorAll('.carousel-hero-slide');
  if (!slides.length) return;
  let idx = slideIndex;
  if (idx < 0) idx = slides.length - 1;
  if (idx >= slides.length) idx = 0;
  const track = block.querySelector('.carousel-hero-slides');
  track.scrollTo({ top: 0, left: slides[idx].offsetLeft - track.offsetLeft, behavior: 'smooth' });
  updateActiveSlide(block, idx);
}

function bindEvents(block) {
  const current = () => parseInt(block.dataset.activeSlide || '0', 10);

  block.querySelectorAll('.carousel-hero-slide-indicator button').forEach((button) => {
    button.addEventListener('click', () => {
      showSlide(block, parseInt(button.parentElement.dataset.targetSlide, 10));
    });
  });
  block.querySelector('.slide-prev')?.addEventListener('click', () => showSlide(block, current() - 1));
  block.querySelector('.slide-next')?.addEventListener('click', () => showSlide(block, current() + 1));

  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') showSlide(block, current() - 1);
    if (e.key === 'ArrowRight') showSlide(block, current() + 1);
  });

  // keep indicators in sync when the user swipes / scrolls the track natively
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        updateActiveSlide(block, parseInt(entry.target.dataset.slideIndex, 10));
      }
    });
  }, { root: block.querySelector('.carousel-hero-slides'), threshold: 0.6 });
  block.querySelectorAll('.carousel-hero-slide').forEach((slide) => observer.observe(slide));

  // autoplay, paused on hover/focus/touch and when reduced motion is requested
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let timer;
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => {
    stop();
    timer = setInterval(() => showSlide(block, current() + 1), AUTOPLAY_MS);
  };
  block.addEventListener('mouseenter', stop);
  block.addEventListener('mouseleave', start);
  block.addEventListener('focusin', stop);
  block.addEventListener('focusout', start);
  block.addEventListener('touchstart', stop, { passive: true });
  start();
}

function createSlide(row, slideIndex, carouselId) {
  const slide = document.createElement('li');
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-hero-${carouselId}-slide-${slideIndex}`;
  slide.classList.add('carousel-hero-slide');

  optimizeImages(row);
  const cells = [...row.querySelectorAll(':scope > div')];
  // image cell: the first cell holding a picture (fallback: first cell)
  const imageCell = cells.find((c) => c.querySelector('picture')) || null;
  cells.forEach((cell) => {
    if (cell === imageCell) {
      cell.classList.add('carousel-hero-slide-image');
      // optional second picture = mobile image
      const pictures = cell.querySelectorAll('picture');
      if (pictures.length > 1) {
        cell.classList.add('carousel-hero-slide-image-responsive');
        pictures[0].classList.add('carousel-hero-image-desktop');
        pictures[1].classList.add('carousel-hero-image-mobile');
      }
      slide.append(cell);
    } else if (cell.textContent.trim() || cell.querySelector('a, img')) {
      cell.classList.add('carousel-hero-slide-content');
      slide.append(cell);
    }
  });
  if (!imageCell) slide.classList.add('carousel-hero-slide-no-image');

  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    if (!heading.id) heading.id = `${slide.id}-title`;
    slide.setAttribute('aria-labelledby', heading.id);
  }
  return slide;
}

let carouselId = 0;
export default function decorate(block) {
  carouselId += 1;
  block.id = `carousel-hero-${carouselId}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  const isSingleSlide = rows.length < 2;

  const labels = {
    roleDescription: 'Carousel',
    controls: 'Carousel Slide Controls',
    previous: 'Previous Slide',
    next: 'Next Slide',
    show: 'Show Slide',
    of: 'of',
  };

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', labels.roleDescription);
  block.tabIndex = -1;

  const container = document.createElement('div');
  container.classList.add('carousel-hero-slides-container');

  const track = document.createElement('ul');
  track.classList.add('carousel-hero-slides');

  let indicators;
  if (!isSingleSlide) {
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', labels.controls);
    indicators = document.createElement('ol');
    indicators.classList.add('carousel-hero-slide-indicators');
    nav.append(indicators);

    const buttons = document.createElement('div');
    buttons.classList.add('carousel-hero-navigation-buttons');
    buttons.innerHTML = `
      <button type="button" class="slide-prev" aria-label="${labels.previous}"></button>
      <button type="button" class="slide-next" aria-label="${labels.next}"></button>
    `;
    container.append(buttons);
    block.append(nav);
  }

  rows.forEach((row, idx) => {
    track.append(createSlide(row, idx, carouselId));
    if (indicators) {
      const li = document.createElement('li');
      li.classList.add('carousel-hero-slide-indicator');
      li.dataset.targetSlide = idx;
      li.innerHTML = `<button type="button" aria-label="${labels.show} ${idx + 1} ${labels.of} ${rows.length}"></button>`;
      indicators.append(li);
    }
    row.remove();
  });

  container.prepend(track);
  block.prepend(container);

  updateActiveSlide(block, 0);
  if (!isSingleSlide) bindEvents(block);
}

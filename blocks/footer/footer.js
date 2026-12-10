/**
 * Footer block.
 * All copy, links and images come from the footer fragment (footer.plain.html).
 * This file only adds structure, classes and behavior.
 */

import normalizeFragment from '../../scripts/normalize-fragment.js';

const FILE_LINK = /\.(pdf|docx?|xlsx?|zip)$|^\/\d{6,}$/i;

/**
 * Fetches the footer fragment. Uses /content first (local preview),
 * then the site root (published site). Independent of page metadata.
 * @returns {Promise<{html: string, url: string}|null>}
 */
async function fetchFooterFragment() {
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  return { html: await resp.text(), url: resp.url };
}

/**
 * Resolves relative image paths against the fragment URL so they work on any page.
 * @param {Element} root
 * @param {string} baseUrl
 */
function resolveImagePaths(root, baseUrl) {
  root.querySelectorAll('img[src], source[srcset]').forEach((el) => {
    const attr = el.hasAttribute('src') ? 'src' : 'srcset';
    const value = el.getAttribute(attr);
    if (!/^(https?:|data:|\/)/.test(value)) {
      el.setAttribute(attr, new URL(value, baseUrl).href);
    }
  });
}

/**
 * Opens links to other sites and file downloads in a new tab.
 * @param {Element} root
 */
function setLinkTargets(root) {
  root.querySelectorAll('a[href]').forEach((a) => {
    const url = new URL(a.href, window.location.href);
    const isExternal = url.origin !== window.location.origin;
    if (isExternal || FILE_LINK.test(url.pathname)) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });
}

/**
 * Links that contain two images get a default + hover icon pair.
 * @param {Element} root
 */
function decorateIconLinks(root) {
  root.querySelectorAll('a').forEach((a) => {
    const imgs = a.querySelectorAll('img');
    if (!imgs.length) return;
    const hasText = a.textContent.trim().length > 0;
    a.classList.add(hasText ? 'footer-text-icon-link' : 'footer-image-link');
    if (imgs.length > 1) {
      a.classList.add('footer-icon-swap');
      imgs[0].classList.add('footer-icon-default');
      imgs[1].classList.add('footer-icon-hover');
      imgs[1].setAttribute('aria-hidden', 'true');
    }
    if (!hasText && !a.getAttribute('aria-label')) {
      const alt = imgs[0].getAttribute('alt');
      if (alt) a.setAttribute('aria-label', alt);
    }
  });
}

/**
 * Turns list items with a plain-text label and a nested list into toggles.
 * @param {Element} section
 * @param {number} sectionIndex
 */
function decorateToggleLists(section, sectionIndex) {
  section.querySelectorAll(':scope li').forEach((li, i) => {
    const sublist = li.querySelector(':scope > ul');
    if (!sublist) return;
    const labelNodes = [...li.childNodes].filter((n) => n !== sublist);
    const label = labelNodes.map((n) => n.textContent).join(' ').trim();
    if (!label || li.querySelector(':scope > a')) return;
    labelNodes.forEach((n) => n.remove());
    const id = `footer-sublist-${sectionIndex}-${i}`;
    sublist.id = id;
    sublist.classList.add('footer-sublist');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'footer-toggle';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id);
    const text = document.createElement('span');
    text.textContent = label;
    const arrow = document.createElement('span');
    arrow.className = 'footer-toggle-icon';
    arrow.setAttribute('aria-hidden', 'true');
    button.append(text, arrow);
    li.classList.add('footer-has-sublist');
    li.prepend(button);
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      li.classList.toggle('is-open', !expanded);
    });
  });
}

/**
 * Groups each heading with the list that follows it into a column.
 * @param {Element} section
 */
function decorateColumns(section) {
  const headings = [...section.querySelectorAll(':scope > h2, :scope > h3, :scope > h4')];
  headings.forEach((heading) => {
    const column = document.createElement('div');
    column.className = 'footer-column';
    heading.classList.add('footer-column-heading');
    heading.before(column);
    column.append(heading);
    let next = column.nextElementSibling;
    while (next && !/^H[2-4]$/.test(next.tagName)) {
      const current = next;
      next = next.nextElementSibling;
      column.append(current);
    }
  });
}

/**
 * Classifies the direct children of a section by their content.
 * @param {Element} section
 */
function decorateSectionChildren(section) {
  [...section.children].forEach((child) => {
    const links = child.querySelectorAll('a');
    const imageLinks = child.querySelectorAll('a.footer-image-link');
    if (child.tagName === 'UL' && links.length && links.length === imageLinks.length) {
      child.classList.add('footer-icon-list');
    } else if (child.tagName === 'UL') {
      child.classList.add('footer-link-list');
    } else if (child.tagName === 'P' && !links.length) {
      child.classList.add('footer-text');
      // two adjacent text paragraphs: the second is the small-screen variant of the first
      const prev = child.previousElementSibling;
      if (prev && prev.classList.contains('footer-text') && !prev.classList.contains('footer-text-mobile')) {
        prev.classList.add('footer-text-desktop');
        child.classList.add('footer-text-mobile');
      }
    } else if (child.tagName === 'P' && links.length && links.length === imageLinks.length) {
      child.classList.add('footer-image-links');
    } else if (child.tagName === 'P' && child.querySelector('a.footer-text-icon-link')) {
      child.classList.add('footer-text-icon');
    }
  });
}

/**
 * A text+image link in the last section is a floating launcher (e.g. chat).
 * @param {Element} section
 * @returns {Element|null}
 */
function extractFloatingLauncher(section) {
  const holder = section.querySelector(':scope > p.footer-text-icon');
  if (!holder) return null;
  const link = holder.querySelector('a');
  link.classList.add('footer-launcher');
  const label = [...link.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE);
  const span = document.createElement('span');
  span.textContent = label.map((n) => n.textContent).join('').trim();
  label.forEach((n) => n.remove());
  link.append(span);
  holder.remove();
  return link;
}

/**
 * Wraps section content in a centered inner container.
 * @param {Element} section
 */
function wrapInner(section) {
  const inner = document.createElement('div');
  inner.className = 'footer-inner';
  inner.append(...section.childNodes);
  section.append(inner);
}

/**
 * Assigns a role class to a section based on what it contains.
 * @param {Element} section
 * @returns {string}
 */
function detectSectionRole(section) {
  if (section.querySelector(':scope > h2, :scope > h3, :scope > h4')) return 'columns';
  if (section.querySelector(':scope > ul > li > ul')) return 'menu';
  if (section.querySelector('.footer-icon-list')) return 'apps';
  return 'legal';
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooterFragment();
  block.textContent = '';
  if (!fragment) return;

  const parsed = new DOMParser().parseFromString(fragment.html, 'text/html');
  const root = document.createElement('div');
  root.className = 'footer-sections';
  root.append(...parsed.body.children);
  // imported fragments may lack the <p> wrappers Edge Delivery adds when publishing
  normalizeFragment(root);
  resolveImagePaths(root, fragment.url);
  setLinkTargets(root);
  decorateIconLinks(root);

  let launcher = null;
  const sections = [...root.children].filter((el) => el.tagName === 'DIV');
  sections.forEach((section, index) => {
    section.classList.add('footer-section', `footer-section-${index + 1}`);
    decorateSectionChildren(section);
    const role = detectSectionRole(section);
    section.classList.add(`footer-${role}`);
    if (role === 'menu') decorateToggleLists(section, index);
    if (role === 'columns') decorateColumns(section);
    if (index === sections.length - 1) launcher = extractFloatingLauncher(section);
    wrapInner(section);
  });

  block.append(root);
  if (launcher) block.append(launcher);
}

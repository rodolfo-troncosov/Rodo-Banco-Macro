import normalizeFragment from '../../scripts/normalize-fragment.js';

// media query match that indicates desktop width
const isDesktop = window.matchMedia('(min-width: 900px)');

// scroll offset after which the header collapses into the compact bar
const COMPACT_SCROLL_OFFSET = 50;

/*
 * nav.plain.html sections, in authoring order:
 * 0 brand    - logo link (first) and optional light logo for the compact bar (second)
 * 1 utility  - icon links shown in the top bar
 * 2 tools    - dropdown trigger (label paragraph) + its list of links
 * 3 cta      - call-to-action links rendered as pill buttons
 * 4 sections - main navigation links
 * 5 dialog   - content shown in a modal when a "#hash" link in the nav is clicked
 * 6 promo    - page-load promotional modal: desktop image, mobile image, then CTA links
 * 7 mobile   - mobile menu tree (nested lists: group label > links / sub-group label > links)
 * 8 mobiletools - mobile header action (first paragraph link) + mobile menu tiles (list)
 */
const SECTION_NAMES = ['brand', 'utility', 'tools', 'cta', 'sections', 'dialog', 'promo', 'mobile', 'mobiletools'];

// the promotional modal is shown once per browser session
const PROMO_SEEN_KEY = 'nav-promo-seen';

/**
 * Fetches the nav fragment (local preview first, then the site root used by DA/EDS).
 * @returns {Promise<DocumentFragment|null>}
 */
async function fetchNavFragment() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const template = document.createElement('template');
  template.innerHTML = await resp.text();
  // imported fragments may lack the <p> wrappers Edge Delivery adds when publishing
  normalizeFragment(template.content);
  // resolve relative image paths against the fragment location
  template.content.querySelectorAll('img[src]').forEach((img) => {
    img.setAttribute('src', new URL(img.getAttribute('src'), resp.url).href);
  });
  return template.content;
}

/**
 * Creates an element with an optional class name.
 * @param {string} tag
 * @param {string} [className]
 * @returns {HTMLElement}
 */
function el(tag, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  return element;
}

/**
 * Opens external links in a new tab (used for the top bar links).
 * @param {Element} root
 */
function decorateLinks(root) {
  root.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!/^https?:/.test(href)) return;
    try {
      if (new URL(href).host !== window.location.host) {
        a.target = '_blank';
        a.rel = 'noopener';
      }
    } catch (e) {
      // ignore malformed URLs
    }
  });
}

/**
 * Builds the brand (logo) area.
 * @param {Element} section
 * @param {number} index which authored logo paragraph to use
 * @param {string} className
 * @returns {HTMLElement|null}
 */
function buildBrand(section, index, className, altIndex = -1) {
  const paragraphs = section ? [...section.querySelectorAll(':scope > p')] : [];
  const source = paragraphs[index];
  if (!source) return null;
  const alt = altIndex >= 0 && paragraphs[altIndex] ? paragraphs[altIndex].querySelector('img') : null;
  const brand = el('div', className);
  let link = source.querySelector('a');
  if (!link) {
    link = el('a');
    link.href = '/';
    link.append(...source.childNodes);
  }
  if (!link.getAttribute('aria-label')) {
    const img = link.querySelector('img');
    if (img && img.alt) link.setAttribute('aria-label', img.alt);
  }
  if (alt) {
    const altImg = alt.cloneNode(true);
    altImg.classList.add('nav-brand-alt');
    altImg.alt = '';
    link.append(altImg);
  }
  brand.append(link);
  return brand;
}

/**
 * Builds a list from the first ul of a section.
 * @param {Element} section
 * @param {string} className
 * @returns {HTMLUListElement|null}
 */
function buildList(section, className) {
  const list = section ? section.querySelector('ul') : null;
  if (!list) return null;
  list.className = className;
  return list;
}

/**
 * Closes every open dropdown in the nav.
 * @param {Element} nav
 * @param {Element} [except] toggle to keep open
 */
function closeDropdowns(nav, except) {
  nav.querySelectorAll('.nav-dropdown-toggle[aria-expanded="true"]').forEach((toggle) => {
    if (toggle !== except) toggle.setAttribute('aria-expanded', 'false');
  });
}

/**
 * Builds a click-toggled dropdown from a section: the first paragraph is the trigger
 * label (may contain an icon), the first list holds the dropdown links.
 * @param {Element} section
 * @param {Element} nav
 * @param {number} index
 * @returns {HTMLElement|null}
 */
function buildDropdown(section, nav, index) {
  if (!section) return null;
  const label = section.querySelector(':scope > p');
  const list = section.querySelector('ul');
  if (!label && !list) return null;

  const wrapper = el('div', 'nav-dropdown');
  const toggle = el('button', 'nav-dropdown-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  if (label) {
    const img = label.querySelector('img');
    if (img) {
      const icon = el('span', 'nav-dropdown-icon');
      icon.append(img);
      toggle.append(icon);
    }
    const text = el('span', 'nav-dropdown-label');
    text.append(...label.childNodes);
    toggle.append(text);
  }
  wrapper.append(toggle);

  if (list) {
    const id = `nav-dropdown-${index}`;
    list.id = id;
    list.className = 'nav-dropdown-menu';
    toggle.setAttribute('aria-controls', id);
    wrapper.append(list);
  }

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    closeDropdowns(nav, toggle);
    toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  });
  return wrapper;
}

/**
 * Builds a modal dialog from a section; opened by in-nav "#hash" links.
 * @param {Element} section
 * @returns {HTMLDialogElement|null}
 */
function buildDialog(section) {
  if (!section || !section.children.length) return null;
  const dialog = el('dialog', 'nav-dialog');
  const heading = section.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    heading.id = heading.id || 'nav-dialog-title';
    dialog.setAttribute('aria-labelledby', heading.id);
  }
  const close = el('button', 'nav-dialog-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Cerrar');
  close.addEventListener('click', () => dialog.close());
  const content = el('div', 'nav-dialog-content');
  content.append(...section.childNodes);
  dialog.append(close, content);
  // close when clicking outside the content column (backdrop area)
  dialog.addEventListener('click', (e) => {
    if (!content.contains(e.target) && e.target !== close) dialog.close();
  });
  dialog.addEventListener('close', () => { document.body.style.overflowY = ''; });
  return dialog;
}

/**
 * Toggles the mobile menu.
 * @param {Element} nav
 * @param {boolean|null} forceExpanded
 */
function toggleMenu(nav, forceExpanded = null) {
  const expanded = forceExpanded !== null ? forceExpanded : nav.getAttribute('aria-expanded') !== 'true';
  const open = expanded && !isDesktop.matches;
  nav.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (nav.parentElement) nav.parentElement.classList.toggle('is-open', open);
  const button = nav.querySelector('.nav-hamburger button');
  if (button) {
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.setAttribute('aria-label', open ? 'Cerrar navegación' : 'Abrir navegación');
  }
  document.body.style.overflowY = open ? 'hidden' : '';
  if (!open) {
    nav.querySelectorAll('.nav-mobile-toggle[aria-expanded="true"]')
      .forEach((t) => t.setAttribute('aria-expanded', 'false'));
  }
}

/**
 * Turns nested lists into an accordion: every li that holds a nested ul gets its
 * label wrapped in a toggle button (several groups may be open at once).
 * @param {HTMLUListElement} list
 * @param {number} depth
 */
function decorateAccordion(list, depth = 1) {
  list.classList.add(`nav-mobile-level-${depth}`);
  [...list.children].forEach((li) => {
    const sub = li.querySelector(':scope > ul');
    if (!sub) return;
    li.classList.add('nav-mobile-group');
    const toggle = el('button', 'nav-mobile-toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    [...li.childNodes].forEach((node) => { if (node !== sub) toggle.append(node); });
    toggle.textContent = toggle.textContent.trim();
    li.prepend(toggle);
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
    });
    decorateAccordion(sub, depth + 1);
  });
}

/**
 * Builds the mobile menu panel (accordion tree + tiles).
 * @param {Element} menuSection
 * @param {HTMLUListElement|null} tiles
 * @returns {HTMLElement|null}
 */
function buildMobilePanel(menuSection, tiles) {
  const list = menuSection ? menuSection.querySelector('ul') : null;
  if (!list && !tiles) return null;
  const panel = el('div', 'nav-mobile-panel');
  const inner = el('div', 'nav-mobile-inner');
  if (list) {
    const mobileNav = el('nav', 'nav-mobile-menu');
    mobileNav.setAttribute('aria-label', 'Menú');
    list.className = 'nav-mobile-list';
    decorateAccordion(list);
    mobileNav.append(list);
    inner.append(mobileNav);
  }
  if (tiles) {
    tiles.className = 'nav-mobile-tiles';
    // make the whole tile clickable: move the icon inside its link
    tiles.querySelectorAll(':scope > li').forEach((li) => {
      const a = li.querySelector('a');
      const img = li.querySelector(':scope > img');
      if (a && img) a.prepend(img);
    });
    inner.append(tiles);
  }
  panel.append(inner);
  return panel;
}

/**
 * Builds the page-load promotional modal: first image = desktop, second = mobile,
 * links = call-to-action buttons.
 * @param {Element} section
 * @returns {HTMLDialogElement|null}
 */
function buildPromo(section) {
  if (!section) return null;
  const images = [...section.querySelectorAll('img')];
  const links = [...section.querySelectorAll('a')];
  if (!images.length && !links.length) return null;
  const dialog = el('dialog', 'nav-promo');
  const [desktopImg, mobileImg] = images;
  if (desktopImg && desktopImg.alt) dialog.setAttribute('aria-label', desktopImg.alt);
  if (desktopImg) {
    const picture = el('picture', 'nav-promo-media');
    if (mobileImg) {
      const source = document.createElement('source');
      source.media = '(min-width: 900px)';
      source.srcset = desktopImg.getAttribute('src');
      picture.append(source);
      mobileImg.loading = 'eager';
      picture.append(mobileImg);
    } else {
      picture.append(desktopImg);
    }
    dialog.append(picture);
  }
  const close = el('button', 'nav-promo-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Cerrar');
  close.addEventListener('click', () => dialog.close());
  dialog.append(close);
  if (links.length) {
    const actions = el('div', 'nav-promo-actions');
    links.forEach((a, i) => {
      a.className = i === 0 ? 'nav-promo-primary' : 'nav-promo-secondary';
      actions.append(a);
    });
    dialog.append(actions);
  }
  // backdrop click closes (clicks on the backdrop target the dialog outside its box)
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right
      && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) dialog.close();
  });
  return dialog;
}

/**
 * Resolves once the header stylesheet has applied, so the modal never renders unstyled
 * (an unstyled dialog resizes and moves once the CSS arrives, which counts as layout shift).
 * @returns {Promise<void>}
 */
function whenHeaderStylesReady(probe) {
  // the header stylesheet defines --nav-ink on .nav-wrapper; poll until it has applied
  const applied = () => getComputedStyle(probe).getPropertyValue('--nav-ink').trim() !== '';
  return new Promise((resolve) => {
    const started = performance.now();
    const check = () => {
      if (applied() || performance.now() - started > 3000) resolve();
      else requestAnimationFrame(check);
    };
    check();
  });
}

/**
 * Opens the promotional modal unless it was already shown in this session.
 * @param {HTMLDialogElement} promo
 */
function showPromoOnce(promo) {
  try {
    if (window.sessionStorage.getItem(PROMO_SEEN_KEY)) return;
    window.sessionStorage.setItem(PROMO_SEEN_KEY, '1');
  } catch (e) {
    // storage unavailable: still show it
  }
  whenHeaderStylesReady(promo.parentElement || promo).then(() => {
    if (promo.isConnected && !promo.open) promo.showModal();
  });
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNavFragment();
  block.textContent = '';
  if (!fragment) return;

  const sections = {};
  [...fragment.children].filter((child) => child.tagName === 'DIV').forEach((section, i) => {
    if (SECTION_NAMES[i]) sections[SECTION_NAMES[i]] = section;
  });

  const nav = el('div', 'nav');
  nav.id = 'nav';
  nav.setAttribute('aria-expanded', 'false');

  // compact bar content (shown once the page is scrolled) uses the light logo
  // and a copy of the call-to-action links
  const brand = buildBrand(sections.brand, 0, 'nav-brand', 1);
  const compactBrand = buildBrand(sections.brand, 1, 'nav-brand nav-brand-compact');
  const utility = buildList(sections.utility, 'nav-utility');
  const dropdown = buildDropdown(sections.tools, nav, 0);
  const cta = buildList(sections.cta, 'nav-cta');
  const navSections = buildList(sections.sections, 'nav-sections');
  const dialog = buildDialog(sections.dialog);
  const promo = buildPromo(sections.promo);
  const mobileTools = sections.mobiletools;
  const mobileActionLink = mobileTools ? mobileTools.querySelector(':scope > p a') : null;
  const mobilePanel = buildMobilePanel(sections.mobile, buildList(mobileTools, 'nav-mobile-tiles'));

  // top bar
  const top = el('div', 'nav-top');
  const topInner = el('div', 'nav-row');
  const compact = el('div', 'nav-compact');
  if (compactBrand) compact.append(compactBrand);
  if (cta) {
    const compactCta = cta.cloneNode(true);
    compactCta.className = 'nav-cta nav-cta-compact';
    compact.append(compactCta);
  }
  topInner.append(compact);
  if (utility) topInner.append(utility);
  const tools = el('div', 'nav-tools');
  if (dropdown) tools.append(dropdown);
  topInner.append(tools);
  top.append(topInner);

  // main bar
  const main = el('div', 'nav-main');
  const mainInner = el('div', 'nav-row');
  const hamburger = el('div', 'nav-hamburger');
  hamburger.innerHTML = '<button type="button" aria-controls="nav" aria-expanded="false" '
    + 'aria-label="Abrir navegación"><span class="nav-hamburger-icon"></span></button>';
  hamburger.addEventListener('click', () => toggleMenu(nav));
  mainInner.append(hamburger);
  if (brand) mainInner.append(brand);
  const menu = el('nav', 'nav-menu');
  menu.setAttribute('aria-label', 'Principal');
  if (cta) menu.append(cta);
  if (navSections) menu.append(navSections);
  mainInner.append(menu);
  if (mobileActionLink) {
    const action = el('div', 'nav-mobile-action');
    action.append(mobileActionLink);
    mainInner.append(action);
    decorateLinks(action);
  }
  main.append(mainInner);
  if (mobilePanel) main.append(mobilePanel);

  // main bar first in the DOM (mobile reading order); CSS shows the top bar first on desktop
  nav.append(main, top);
  if (utility) decorateLinks(utility);
  if (dropdown) decorateLinks(dropdown);

  // in-nav "#hash" links open the dialog
  if (dialog) {
    nav.querySelectorAll('.nav-utility a[href^="#"]:not([href="#"])').forEach((link) => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        closeDropdowns(nav);
        dialog.showModal();
        document.body.style.overflowY = 'hidden';
      });
    });
  }

  // close dropdowns on outside click / Escape
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) closeDropdowns(nav);
  });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    const open = nav.querySelector('.nav-dropdown-toggle[aria-expanded="true"]');
    if (open) {
      closeDropdowns(nav);
      open.focus();
    } else if (nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, false);
      hamburger.querySelector('button').focus();
    }
  });

  const navWrapper = el('div', 'nav-wrapper');
  navWrapper.append(nav);
  if (dialog) navWrapper.append(dialog);
  if (promo) navWrapper.append(promo);
  block.append(navWrapper);
  if (promo) showPromoOnce(promo);

  // compact header after scrolling; keep the header's in-flow height so the page does not jump
  const header = block.closest('header');
  const onScroll = () => {
    const isCompact = window.scrollY > COMPACT_SCROLL_OFFSET;
    if (isCompact === navWrapper.classList.contains('is-compact')) return;
    if (header) header.style.minHeight = isCompact ? `${header.offsetHeight}px` : '';
    navWrapper.classList.toggle('is-compact', isCompact);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // reset state when crossing the desktop breakpoint
  isDesktop.addEventListener('change', () => {
    closeDropdowns(nav);
    toggleMenu(nav, false);
  });
}

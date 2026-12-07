/* eslint-disable */
/* global WebImporter */

/**
 * Banco Macro cleanup transformer.
 *
 * Section selectors in page-templates.json use `.mc-main-content > :nth-child(N)`
 * (N = 1..14), which were derived from the cleaned DOM where .mc-main-content has
 * exactly 14 content children. On the live DOM, inline <script>/<style> elements are
 * interleaved between those children (33 children total), so they are stripped from
 * .mc-main-content in beforeTransform to normalise the live DOM to the 14 content
 * sections. No other direct child of .mc-main-content is removed here.
 */

const REMOVE_BEFORE = [
  // global header (also contains the geo/float-message promo modals)
  'div.mc-header-macro',
  // footer (contains the "App Macro" app-download band .mc-social-app-container)
  '#page-top > footer',
  'body > footer',
  '.mc-social-app-container',
  // chat assistant modal ("Eme") and chat button
  'div.modal.mc-bd-example-modal-lg-2',
  '#Chat_Bottom_Right',
  // promo / popup modals and lightboxes
  '.geoModal',
  '[id^="float-message-"]',
  '.bm-modal-overlay',
  '.mini-modal',
  '#cboxOverlay',
  '#colorbox',
  // accessibility widget
  '#inclusite',
  // survey / tracking pixels and seals
  '#ZN_2mgvsS6i0OY4z5A',
  '[id^="batBeacon"]',
  '[id^="DigiCertClickID"]',
  '[id^="_hjSafeContext"]',
  'script[src*="clarity"]',
  // cookie banners (none found on capture; kept generic)
  '[id*="cookie" i]',
  '[class*="cookie-banner" i]',
  // owl-carousel cloned duplicates and controls
  '.owl-item.cloned',
  '.owl-nav',
  '.owl-dots',
  // hidden flip-card back placeholder and aria-hidden duplicate carousel cards
  '#mod-card-container .card-back',
  '.bm-v2-estirado-card[aria-hidden="true"]',
];

const REMOVE_AFTER = [
  'script',
  'style',
  'noscript',
  'iframe',
  'link',
  'meta',
];

export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // Normalise .mc-main-content so :nth-child(N) section selectors match the
    // 14 content sections (live DOM interleaves inline script/style children).
    element.querySelectorAll('.mc-main-content').forEach((main) => {
      [...main.children].forEach((child) => {
        if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'LINK'].includes(child.tagName)) child.remove();
      });
    });

    WebImporter.DOMUtils.remove(element, REMOVE_BEFORE);
  }

  if (hookName === 'afterTransform') {
    WebImporter.DOMUtils.remove(element, REMOVE_AFTER);

    // Drop empty headings (no text and no media)
    element.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
      if (!h.textContent.trim() && !h.querySelector('img, picture, svg, video')) h.remove();
    });

    // Strip tracking / inline handler attributes
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach(({ name }) => {
        if (
          name.startsWith('data-gtm')
          || name.startsWith('data-track')
          || name.startsWith('data-analytics')
          || name === 'onclick'
          || name === 'onload'
        ) {
          el.removeAttribute(name);
        }
      });
    });
  }
}

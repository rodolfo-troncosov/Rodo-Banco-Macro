/* eslint-disable */
/* global WebImporter */

import carouselHeroParser from './parsers/carousel-hero.js';
import cardsImageCtaParser from './parsers/cards-image-cta.js';
import cardsHorizontalParser from './parsers/cards-horizontal.js';
import cardsIconLinksParser from './parsers/cards-icon-links.js';
import carouselCardsParser from './parsers/carousel-cards.js';
import columnsMediaParser from './parsers/columns-media.js';
import columnsBannerParser from './parsers/columns-banner.js';
import cleanupTransformer from './transformers/macro-cleanup.js';
import sectionsTransformer from './transformers/macro-sections.js';

const PAGE_TEMPLATE = {
  "name": "home-page",
  "urls": [
    "https://www.macro.com.ar/home-page"
  ],
  "representativeUrl": "https://www.macro.com.ar/home-page",
  "description": "Banco Macro homepage",
  "blocks": [
    {
      "name": "carousel-hero",
      "instances": [
        ".mc-main-content > div.owl-carousel[id^=\"custom--slider-\"]"
      ]
    },
    {
      "name": "cards-image-cta",
      "instances": [
        "section.mod--card--container",
        "section#mod-card-container .row.mx-auto.my-auto"
      ]
    },
    {
      "name": "cards-horizontal",
      "instances": [
        "section#set-banners > .container > .row"
      ]
    },
    {
      "name": "cards-icon-links",
      "instances": [
        ".cards-accesos .owl-carousel"
      ]
    },
    {
      "name": "carousel-cards",
      "instances": [
        ".bm-v2-estirado-container"
      ]
    },
    {
      "name": "columns-media",
      "instances": [
        ".contenedor > .container_module"
      ]
    },
    {
      "name": "columns-banner",
      "instances": [
        ".section-beneficios .row.banner-02"
      ]
    }
  ],
  "urlPattern": "/*",
  "sections": [
    {
      "id": "rc1",
      "name": "Hero carousel",
      "selector": [
        ".mc-main-content > div.owl-carousel[id^=\"custom--slider-\"]",
        ".mc-main-content > :nth-child(1)"
      ],
      "style": null,
      "blocks": [
        "carousel-hero"
      ],
      "defaultContent": []
    },
    {
      "id": "rc2",
      "name": "Quick product actions",
      "selector": [
        ".mc-main-content > section.mod--card--container",
        ".mc-main-content > :nth-child(2)"
      ],
      "style": "light-blue",
      "blocks": [
        "cards-image-cta"
      ],
      "defaultContent": []
    },
    {
      "id": "rc3",
      "name": "Selecta / Jubilados banners",
      "selector": [
        ".mc-main-content > :nth-child(3)"
      ],
      "style": "light-blue",
      "blocks": [
        "cards-horizontal"
      ],
      "defaultContent": []
    },
    {
      "id": "rc4",
      "name": "Todo lo que Macro tiene para vos",
      "selector": [
        ".mc-main-content > section[id^=\"accesos-rapidos\"]",
        ".mc-main-content > :nth-child(4)"
      ],
      "style": "light-blue",
      "blocks": [
        "cards-icon-links"
      ],
      "defaultContent": [
        "section[id^=\"accesos-rapidos\"] > .container-fluid > h2"
      ]
    },
    {
      "id": "rc5",
      "name": "Beneficios pensados para vos",
      "selector": [
        ".mc-main-content > div.theme-macro",
        ".mc-main-content > :nth-child(5)"
      ],
      "style": "light-blue",
      "blocks": [
        "carousel-cards"
      ],
      "defaultContent": [
        ".bm-v2-estirado-title"
      ]
    },
    {
      "id": "rc6",
      "name": "Empresas heading",
      "selector": [
        ".mc-main-content > :nth-child(6)"
      ],
      "style": "dark-blue",
      "blocks": [],
      "defaultContent": [
        ".mc-title-container-lateral"
      ]
    },
    {
      "id": "rc7",
      "name": "Queremos acompañar a tu negocio",
      "selector": [
        ".mc-main-content > :nth-child(7)"
      ],
      "style": "dark-blue",
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc8",
      "name": "Empresas solution cards",
      "selector": [
        ".mc-main-content > :nth-child(8)"
      ],
      "style": "dark-blue",
      "blocks": [
        "cards-image-cta"
      ],
      "defaultContent": []
    },
    {
      "id": "rc9",
      "name": "Negocios y Profesionales banner",
      "selector": [
        ".mc-main-content > :nth-child(9)"
      ],
      "style": "dark-blue",
      "blocks": [
        "columns-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "rc10",
      "name": "Payway / QR banners",
      "selector": [
        ".mc-main-content > :nth-child(10)"
      ],
      "style": "dark-blue",
      "blocks": [
        "cards-horizontal"
      ],
      "defaultContent": []
    },
    {
      "id": "rc11",
      "name": "Seguridad heading",
      "selector": [
        ".mc-main-content > :nth-child(11)"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        ".mc-title-container-lateral"
      ]
    },
    {
      "id": "rc12",
      "name": "Seguridad banner",
      "selector": [
        ".mc-main-content > :nth-child(12)"
      ],
      "style": null,
      "blocks": [
        "columns-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "rc13",
      "name": "Arte y cultura heading",
      "selector": [
        ".mc-main-content > :nth-child(13)"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        ".mc-title-container-lateral"
      ]
    },
    {
      "id": "rc14",
      "name": "Diorama exhibition",
      "selector": [
        ".mc-main-content > :nth-child(14)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    }
  ]
};

const parsers = {
  'carousel-hero': carouselHeroParser,
  'cards-image-cta': cardsImageCtaParser,
  'cards-horizontal': cardsHorizontalParser,
  'cards-icon-links': cardsIconLinksParser,
  'carousel-cards': carouselCardsParser,
  'columns-media': columnsMediaParser,
  'columns-banner': columnsBannerParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

// Source paths that are the site's root page (https://www.macro.com.ar/ redirects to /home-page).
const ROOT_PATHS = ['', '/home-page'];

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(ROOT_PATHS.includes(rawPath) ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};

/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-home-page.js
  var import_home_page_exports = {};
  __export(import_home_page_exports, {
    default: () => import_home_page_default
  });

  // tools/importer/utils/cta.js
  var PRIMARY = /(^|\s)(cta-primario|mod--card--btn|cta-selecta|btn\s*blue|blue)(\s|$)|color-bg-/;
  var SECONDARY = /(^|\s)(cta-secundario|cta-terciario)(\s|$)/;
  function ctaKind(source) {
    if (!source || !source.getAttribute) return null;
    const cls = source.getAttribute("class") || "";
    if (SECONDARY.test(cls)) return "secondary";
    if (PRIMARY.test(cls)) return "primary";
    return null;
  }
  function wrapCta(document, source, link) {
    const kind = ctaKind(source);
    if (!kind) return link;
    const wrapper = document.createElement(kind === "primary" ? "strong" : "em");
    wrapper.append(link);
    return wrapper;
  }

  // tools/importer/parsers/carousel-hero.js
  function textOf(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return clone.textContent.replace(/\s+/g, " ").trim();
  }
  function bgImage(el, document) {
    if (!el) return null;
    const style = el.getAttribute("style") || "";
    const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    if (!m) return null;
    const img = document.createElement("img");
    img.src = m[1];
    return img;
  }
  function parse(element, { document }) {
    const cells = [];
    const slides = [...element.querySelectorAll(".custom--slider")].filter((s) => !s.closest(".owl-item.cloned"));
    const seen = /* @__PURE__ */ new Set();
    slides.forEach((slide) => {
      const titleEl = slide.querySelector(".custom--slider--title");
      const title = titleEl ? textOf(titleEl) : "";
      const desktop = slide.querySelector("img.d-md-block");
      const mobile = slide.querySelector("img.d-md-none");
      const key = `${title}|${desktop ? desktop.getAttribute("src") : ""}`;
      if (seen.has(key)) return;
      seen.add(key);
      const imageCell = [];
      if (desktop) imageCell.push(desktop);
      if (mobile) imageCell.push(mobile);
      if (!imageCell.length) {
        const anyImg = slide.querySelector("img");
        if (anyImg) imageCell.push(anyImg);
        else {
          const bg = bgImage(slide, document) || bgImage(slide.querySelector('[style*="background"]'), document);
          if (bg) imageCell.push(bg);
        }
      }
      const textCell = [];
      if (title) {
        const h = document.createElement("h2");
        h.textContent = title;
        textCell.push(h);
      }
      slide.querySelectorAll(".custom--slider--text > p").forEach((p) => {
        if (p.textContent.trim()) textCell.push(p);
      });
      slide.querySelectorAll(".bm-banner-cta a[href]").forEach((a) => {
        const label = a.textContent.replace(/\s+/g, " ").trim();
        if (!label) return;
        const link = document.createElement("a");
        link.href = a.getAttribute("href").trim();
        link.textContent = label;
        const p = document.createElement("p");
        p.append(wrapCta(document, a, link));
        textCell.push(p);
      });
      if (!imageCell.length && !textCell.length) return;
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-hero", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-image-cta.js
  function textOf2(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return clone.textContent.replace(/\s+/g, " ").trim();
  }
  function makeLink(document, a) {
    if (!a || !a.getAttribute("href")) return null;
    const label = textOf2(a);
    if (!label) return null;
    const link = document.createElement("a");
    link.href = a.getAttribute("href").trim();
    link.textContent = label;
    const p = document.createElement("p");
    p.append(wrapCta(document, a, link));
    return p;
  }
  function parse2(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll(".mod--card, .card-front")].filter((item) => !item.closest(".owl-item.cloned"));
    items.forEach((item) => {
      let titleText = "";
      let descText = "";
      let cta = null;
      let img = null;
      if (item.classList.contains("mod--card")) {
        titleText = textOf2(item.querySelector(".title-h3"));
        descText = textOf2(item.querySelector(".subtitle-h6"));
        cta = item.querySelector("a.mod--card--btn");
        img = item.querySelector("img.card--img") || item.querySelector("img");
      } else {
        const content = item.querySelector(".content-mod-card");
        if (content) {
          const heading = [...content.querySelectorAll(":scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6")].find((h) => textOf2(h));
          titleText = textOf2(heading);
          descText = [...content.querySelectorAll(":scope > p")].map(textOf2).filter(Boolean).join(" ");
          cta = content.querySelector(":scope > a[href]");
        }
        img = item.querySelector(":scope > div:not(.content-mod-card) img") || item.querySelector("img");
      }
      const imageCell = [];
      if (img) imageCell.push(img);
      const textCell = [];
      if (titleText) {
        const h = document.createElement("h3");
        h.textContent = titleText;
        textCell.push(h);
      }
      if (descText) {
        const p = document.createElement("p");
        p.textContent = descText;
        textCell.push(p);
      }
      const ctaP = makeLink(document, cta);
      if (ctaP) textCell.push(ctaP);
      if (!imageCell.length && !textCell.length) return;
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-image-cta", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-horizontal.js
  function textOf3(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return clone.textContent.replace(/\s+/g, " ").trim();
  }
  function bgImage2(el, document) {
    if (!el) return null;
    const style = el.getAttribute("style") || "";
    const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    if (!m) return null;
    const img = document.createElement("img");
    img.src = m[1];
    return img;
  }
  function parse3(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll(".banner-01")].filter((item) => !item.closest(".owl-item.cloned"));
    items.forEach((item) => {
      const txt = item.querySelector(".txt-banner") || item;
      const imageCell = [];
      const img = [...item.querySelectorAll("img")].find((i) => !txt.contains(i) || txt === item);
      const picture = img || bgImage2(item, document) || bgImage2(item.querySelector(".pic-banner"), document) || bgImage2(item.querySelector('[style*="background"]'), document);
      if (picture) imageCell.push(picture);
      const textCell = [];
      const heading = [...txt.querySelectorAll("h1, h2, h3, h4, h5, h6")].find((h) => textOf3(h));
      if (heading) {
        const h = document.createElement("h3");
        h.textContent = textOf3(heading);
        textCell.push(h);
      }
      txt.querySelectorAll("p").forEach((p) => {
        if (!textOf3(p)) return;
        if (p.querySelector("a") && textOf3(p) === [...p.querySelectorAll("a")].map(textOf3).join(" ")) return;
        const para = document.createElement("p");
        para.textContent = textOf3(p);
        textCell.push(para);
      });
      txt.querySelectorAll("a[href]").forEach((a) => {
        const label = textOf3(a);
        if (!label) return;
        const link = document.createElement("a");
        link.href = a.getAttribute("href").trim();
        link.textContent = label;
        const p = document.createElement("p");
        p.append(wrapCta(document, a, link));
        textCell.push(p);
      });
      if (!imageCell.length && !textCell.length) return;
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-horizontal", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon-links.js
  function textOf4(el) {
    if (!el) return "";
    return el.textContent.replace(/\s+/g, " ").trim();
  }
  function parse4(element, { document }) {
    const cells = [];
    const seen = /* @__PURE__ */ new Set();
    const items = [...element.querySelectorAll(".card-acceso")].filter((item) => !item.closest(".owl-item.cloned"));
    items.forEach((item) => {
      const anchor = item.querySelector("a[href]");
      const href = anchor ? anchor.getAttribute("href").trim() : "";
      const labelEl = [...item.querySelectorAll("p")].find((p) => !p.classList.contains("bajada") && textOf4(p));
      const img = item.querySelector("img");
      const label = textOf4(labelEl) || img && img.getAttribute("alt") || "";
      const key = `${href}|${label}`;
      if (seen.has(key)) return;
      seen.add(key);
      const iconCell = [];
      if (img) iconCell.push(img);
      const textCell = [];
      if (label) {
        const p = document.createElement("p");
        if (href) {
          const link = document.createElement("a");
          link.href = href;
          link.textContent = label;
          p.append(link);
        } else {
          p.textContent = label;
        }
        textCell.push(p);
      }
      const sub = textOf4(item.querySelector("p.bajada"));
      if (sub) {
        const p = document.createElement("p");
        p.textContent = sub;
        textCell.push(p);
      }
      if (!iconCell.length && !textCell.length) return;
      cells.push([iconCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-icon-links", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-cards.js
  function textOf5(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return clone.textContent.replace(/\s+/g, " ").trim();
  }
  function bgImage3(el, document) {
    if (!el) return null;
    const style = el.getAttribute("style") || "";
    const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    if (!m) return null;
    const img = document.createElement("img");
    img.src = m[1];
    return img;
  }
  function parse5(element, { document }) {
    const cells = [];
    const seen = /* @__PURE__ */ new Set();
    const all = [...element.querySelectorAll(".bm-v2-estirado-card")].filter((item) => !item.closest(".owl-item.cloned"));
    const visible = all.filter((item) => item.getAttribute("aria-hidden") !== "true");
    const items = visible.length ? visible : all;
    items.forEach((item) => {
      const content = item.querySelector(".bm-v2-estirado-content") || item;
      const heading = [...content.querySelectorAll("h1, h2, h3, h4, h5, h6")].find((h) => textOf5(h));
      const title = textOf5(heading);
      const cta = content.querySelector("a[href]");
      const href = cta ? cta.getAttribute("href").trim() : "";
      const key = `${title}|${href}`;
      if (seen.has(key)) return;
      seen.add(key);
      const imageCell = [];
      const imgWrap = item.querySelector(".bm-v2-estirado-image");
      const img = imgWrap && imgWrap.querySelector("img") || bgImage3(imgWrap, document) || bgImage3(item.querySelector('[style*="background"]'), document);
      if (img) imageCell.push(img);
      const textCell = [];
      if (title) {
        const h = document.createElement("h3");
        h.textContent = title;
        textCell.push(h);
      }
      content.querySelectorAll("p").forEach((p) => {
        const t = textOf5(p);
        if (!t) return;
        const para = document.createElement("p");
        para.textContent = t;
        textCell.push(para);
      });
      if (cta && textOf5(cta)) {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = textOf5(cta);
        const p = document.createElement("p");
        p.append(wrapCta(document, cta, link));
        textCell.push(p);
      }
      if (!imageCell.length && !textCell.length) return;
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-cards", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-media.js
  function textOf6(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return clone.textContent.replace(/\s+/g, " ").trim();
  }
  function splitParagraph(document, p) {
    const out = [];
    let current = document.createElement("p");
    const flush = () => {
      if (current.textContent.trim() || current.querySelector("img")) out.push(current);
      current = document.createElement("p");
    };
    [...p.childNodes].forEach((node) => {
      if (node.nodeType === 1 && node.tagName === "BR") {
        flush();
      } else if (node.nodeType === 1 && node.tagName === "A") {
        flush();
        const cta = document.createElement("p");
        cta.append(wrapCta(document, node, node));
        out.push(cta);
      } else {
        current.append(node);
      }
    });
    flush();
    out.forEach((el) => {
      if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.textContent = el.firstChild.textContent.replace(/^\s+/, "");
      if (el.lastChild && el.lastChild.nodeType === 3) el.lastChild.textContent = el.lastChild.textContent.replace(/\s+$/, "");
    });
    return out;
  }
  function parse6(element, { document }) {
    const columns = [];
    [...element.children].forEach((col) => {
      if (col.classList.contains("img_container_module") || !col.classList.contains("text_module") && col.querySelector("img") && !textOf6(col)) {
        const imgs = [...col.querySelectorAll("img")];
        if (imgs.length) columns.push(imgs);
        return;
      }
      const cell = [];
      let hasHeading = false;
      [...col.children].forEach((child) => {
        if (/^H[1-6]$/.test(child.tagName)) {
          const t = textOf6(child);
          if (!t) return;
          const h = document.createElement("h3");
          h.textContent = t;
          cell.push(h);
          hasHeading = true;
          return;
        }
        if (child.tagName === "P") {
          if (!textOf6(child) && !child.querySelector("img, a")) return;
          if (!hasHeading) {
            const firstEl = child.firstElementChild;
            const leadingText = [...child.childNodes].findIndex((n) => n.nodeType === 3 && n.textContent.trim());
            const firstElIdx = firstEl ? [...child.childNodes].indexOf(firstEl) : -1;
            const strong = firstEl && (firstEl.matches("strong, b") ? firstEl : firstEl.querySelector(":scope > strong, :scope > b"));
            if (strong && (leadingText === -1 || firstElIdx < leadingText) && textOf6(strong) === textOf6(firstEl)) {
              const h = document.createElement("h3");
              h.textContent = textOf6(strong);
              cell.push(h);
              hasHeading = true;
              firstEl.remove();
            }
          }
          cell.push(...splitParagraph(document, child));
          return;
        }
        if (child.tagName === "A") {
          const p = document.createElement("p");
          p.append(child);
          cell.push(p);
          return;
        }
        if (textOf6(child) || child.querySelector("img")) cell.push(child);
      });
      if (cell.length) columns.push(cell);
    });
    const cells = columns.length ? [columns] : [];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-media", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-banner.js
  function textOf7(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
    return clone.textContent.replace(/\s+/g, " ").trim();
  }
  function bgImage4(el, document) {
    if (!el) return null;
    const style = el.getAttribute("style") || "";
    const m = style.match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    if (!m) return null;
    const img = document.createElement("img");
    img.src = m[1];
    return img;
  }
  function parse7(element, { document }) {
    const pic = element.querySelector(".pic-banner");
    const txt = element.querySelector(".txt-banner");
    const imageCell = [];
    const img = pic && pic.querySelector("img") || bgImage4(pic, document) || bgImage4(element, document) || [...element.querySelectorAll("img")].find((i) => !txt || !txt.contains(i));
    if (img) imageCell.push(img);
    const textCell = [];
    const scope = txt || element;
    let hasHeading = false;
    [...scope.querySelectorAll("h1, h2, h3, h4, h5, h6, p, a[href]")].forEach((el) => {
      const t = textOf7(el);
      if (!t) return;
      if (/^H[1-6]$/.test(el.tagName)) {
        const h = document.createElement(hasHeading ? "p" : "h3");
        h.textContent = t;
        textCell.push(h);
        hasHeading = true;
      } else if (el.tagName === "P") {
        if (el.querySelector("a") && t === [...el.querySelectorAll("a")].map(textOf7).join(" ")) return;
        const p = document.createElement("p");
        p.textContent = t;
        textCell.push(p);
      } else {
        const link = document.createElement("a");
        link.href = el.getAttribute("href").trim();
        link.textContent = t;
        const p = document.createElement("p");
        p.append(wrapCta(document, el, link));
        textCell.push(p);
      }
    });
    const cells = [];
    if (imageCell.length || textCell.length) cells.push([imageCell, textCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-banner", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/macro-cleanup.js
  var REMOVE_BEFORE = [
    // global header (also contains the geo/float-message promo modals)
    "div.mc-header-macro",
    // footer (contains the "App Macro" app-download band .mc-social-app-container)
    "#page-top > footer",
    "body > footer",
    ".mc-social-app-container",
    // chat assistant modal ("Eme") and chat button
    "div.modal.mc-bd-example-modal-lg-2",
    "#Chat_Bottom_Right",
    // promo / popup modals and lightboxes
    ".geoModal",
    '[id^="float-message-"]',
    ".bm-modal-overlay",
    ".mini-modal",
    "#cboxOverlay",
    "#colorbox",
    // accessibility widget
    "#inclusite",
    // survey / tracking pixels and seals
    "#ZN_2mgvsS6i0OY4z5A",
    '[id^="batBeacon"]',
    '[id^="DigiCertClickID"]',
    '[id^="_hjSafeContext"]',
    'script[src*="clarity"]',
    // cookie banners (none found on capture; kept generic)
    '[id*="cookie" i]',
    '[class*="cookie-banner" i]',
    // owl-carousel cloned duplicates and controls
    ".owl-item.cloned",
    ".owl-nav",
    ".owl-dots",
    // hidden flip-card back placeholder and aria-hidden duplicate carousel cards
    "#mod-card-container .card-back",
    '.bm-v2-estirado-card[aria-hidden="true"]'
  ];
  var REMOVE_AFTER = [
    "script",
    "style",
    "noscript",
    "iframe",
    "link",
    "meta"
  ];
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      element.querySelectorAll(".mc-main-content").forEach((main) => {
        [...main.children].forEach((child) => {
          if (["SCRIPT", "STYLE", "NOSCRIPT", "LINK"].includes(child.tagName)) child.remove();
        });
      });
      WebImporter.DOMUtils.remove(element, REMOVE_BEFORE);
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, REMOVE_AFTER);
      element.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
        if (!h.textContent.trim() && !h.querySelector("img, picture, svg, video")) h.remove();
      });
      element.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach(({ name }) => {
          if (name.startsWith("data-gtm") || name.startsWith("data-track") || name.startsWith("data-analytics") || name === "onclick" || name === "onload") {
            el.removeAttribute(name);
          }
        });
      });
    }
  }

  // tools/importer/transformers/macro-sections.js
  var MARKER = "data-excat-section-id";
  function normaliseMain(element) {
    element.querySelectorAll(".mc-main-content").forEach((main) => {
      [...main.children].forEach((child) => {
        if (["SCRIPT", "STYLE", "NOSCRIPT", "LINK"].includes(child.tagName)) child.remove();
      });
    });
  }
  function findSection(element, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      try {
        const el = element.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const sections = payload && payload.template && payload.template.sections || [];
    if (sections.length < 2) return;
    const document = element.ownerDocument;
    if (hookName === "beforeTransform") {
      normaliseMain(element);
      const resolved = sections.map((s) => ({ section: s, el: findSection(element, s) }));
      for (let i = resolved.length - 1; i >= 0; i -= 1) {
        const { section, el } = resolved[i];
        if (!el || !el.parentNode) continue;
        const isFirst = i === 0;
        if (isFirst && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        if (isFirst) hr.setAttribute("data-excat-first", "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      const allHrs = () => [...element.querySelectorAll("hr")];
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const hr = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        if (!hr) continue;
        let anchor = hr;
        let next = hr.nextElementSibling;
        while (next && next.tagName !== "HR") {
          anchor = next;
          next = next.nextElementSibling;
        }
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        anchor.after(meta);
        if (hr.getAttribute("data-excat-first") === "true") {
          hr.remove();
        } else {
          hr.removeAttribute(MARKER);
        }
      }
      allHrs().forEach((hr) => {
        if (hr.getAttribute("data-excat-first") === "true") hr.remove();
        hr.removeAttribute(MARKER);
      });
    }
  }

  // tools/importer/import-home-page.js
  var PAGE_TEMPLATE = {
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
          '.mc-main-content > div.owl-carousel[id^="custom--slider-"]'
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
          '.mc-main-content > div.owl-carousel[id^="custom--slider-"]',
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
          '.mc-main-content > section[id^="accesos-rapidos"]',
          ".mc-main-content > :nth-child(4)"
        ],
        "style": "light-blue",
        "blocks": [
          "cards-icon-links"
        ],
        "defaultContent": [
          'section[id^="accesos-rapidos"] > .container-fluid > h2'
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
        "name": "Queremos acompa\xF1ar a tu negocio",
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
  var parsers = {
    "carousel-hero": parse,
    "cards-image-cta": parse2,
    "cards-horizontal": parse3,
    "cards-icon-links": parse4,
    "carousel-cards": parse5,
    "columns-media": parse6,
    "columns-banner": parse7
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  var ROOT_PATHS = ["", "/home-page"];
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_home_page_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(ROOT_PATHS.includes(rawPath) ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_home_page_exports);
})();

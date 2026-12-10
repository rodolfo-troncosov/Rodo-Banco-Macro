/*
 * Edge Delivery normalizes documents when it renders them: loose inline content
 * of a section is wrapped in <p>, consecutive links to the same URL are merged
 * and a caption next to an image link becomes part of that link. Fragments
 * written directly as HTML (e.g. imported .plain.html files) skip that step.
 * normalizeFragment() brings both shapes to the published one so blocks can
 * rely on a single structure. It is a no-op on already published markup.
 */

const BLOCK_TAGS = new Set([
  'P', 'DIV', 'UL', 'OL', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'TABLE', 'BLOCKQUOTE', 'PRE', 'HR', 'FIGURE', 'SECTION',
]);

const isElement = (node, tag) => node?.nodeType === Node.ELEMENT_NODE
  && (!tag || node.tagName === tag);
const isBlank = (node) => node?.nodeType === Node.TEXT_NODE && !node.textContent.trim();

/** An element that holds only images (a picture, or a link around pictures). */
function isImageOnly(node) {
  if (isElement(node, 'PICTURE') || isElement(node, 'IMG')) return true;
  return isElement(node, 'A') && !node.textContent.trim() && !!node.querySelector('picture, img');
}

/**
 * Merges each link into the previous sibling link when both share the same href
 * and nothing but markup-free whitespace separates them.
 * @param {Element} root
 */
function mergeAdjacentLinks(root) {
  root.querySelectorAll('a[href]').forEach((a) => {
    if (!a.parentNode) return; // already merged into a previous link
    for (;;) {
      let next = a.nextSibling;
      while (isBlank(next) || isElement(next, 'BR')) next = next.nextSibling;
      if (!isElement(next, 'A') || next.getAttribute('href') !== a.getAttribute('href')) return;
      // line breaks between the two links stay, inside the merged link
      while (a.nextSibling !== next) {
        const between = a.nextSibling;
        if (isElement(between, 'BR')) a.append(between);
        else between.remove();
      }
      a.append(...next.childNodes);
      next.remove();
    }
  });
}

/**
 * A paragraph made of one image-only link plus plain text: the text is the
 * link's caption, so it moves into the link (keeping its position).
 * @param {Element} p
 */
function absorbCaption(p) {
  const nodes = [...p.childNodes].filter((n) => !isBlank(n));
  const links = nodes.filter((n) => isElement(n, 'A'));
  if (links.length !== 1 || !isImageOnly(links[0])) return;
  if (!nodes.every((n) => n === links[0] || n.nodeType === Node.TEXT_NODE)) return;
  const [link] = links;
  const before = [];
  const after = [];
  let seen = false;
  [...p.childNodes].forEach((n) => {
    if (n === link) seen = true;
    else if (n.nodeType === Node.TEXT_NODE) (seen ? after : before).push(n);
  });
  link.prepend(...before);
  link.append(...after);
}

/**
 * Wraps each run of inline nodes that sits directly in a section in a <p>.
 * Two image-only nodes with nothing between them become separate paragraphs.
 * @param {Element} section
 */
function wrapInlineRuns(section) {
  let run = [];
  const flush = () => {
    if (run.some((n) => isElement(n) || n.textContent.trim())) {
      const p = document.createElement('p');
      run[0].before(p);
      p.append(...run);
    }
    run = [];
  };
  [...section.childNodes].forEach((node) => {
    if (isElement(node) && BLOCK_TAGS.has(node.tagName)) {
      flush();
    } else if (isElement(node) || node.nodeType === Node.TEXT_NODE) {
      if (isImageOnly(node) && isImageOnly(run[run.length - 1])) flush();
      run.push(node);
    }
  });
  flush();
}

/**
 * Normalizes every top-level section (div) of a fragment root.
 * @param {ParentNode} root element or document fragment holding the sections
 */
export default function normalizeFragment(root) {
  const sections = [...root.children].filter((el) => el.tagName === 'DIV');
  sections.forEach((section) => {
    // split into paragraphs first: adjacent image links at section level stay separate
    wrapInlineRuns(section);
    // a list with a paragraph in any item has paragraphs in every item
    section.querySelectorAll('ul, ol').forEach((list) => {
      const items = [...list.children].filter((li) => li.tagName === 'LI');
      if (items.some((li) => li.querySelector(':scope > p'))) items.forEach(wrapInlineRuns);
    });
    mergeAdjacentLinks(section);
    section.querySelectorAll(':scope > p').forEach(absorbCaption);
  });
}

/* eslint-disable */
/**
 * Maps a source CTA link to EDS button authoring:
 * filled CTAs -> <strong><a></strong> (button primary),
 * outlined CTAs -> <em><a></em> (button secondary),
 * anything else stays a plain link.
 */
const PRIMARY = /(^|\s)(cta-primario|mod--card--btn|cta-selecta|btn\s*blue|blue)(\s|$)|color-bg-/;
const SECONDARY = /(^|\s)(cta-secundario|cta-terciario)(\s|$)/;

export function ctaKind(source) {
  if (!source || !source.getAttribute) return null;
  const cls = source.getAttribute('class') || '';
  if (SECONDARY.test(cls)) return 'secondary';
  if (PRIMARY.test(cls)) return 'primary';
  return null;
}

/** Returns the node to append inside the CTA paragraph: the link, optionally wrapped. */
export function wrapCta(document, source, link) {
  const kind = ctaKind(source);
  if (!kind) return link;
  const wrapper = document.createElement(kind === 'primary' ? 'strong' : 'em');
  wrapper.append(link);
  return wrapper;
}

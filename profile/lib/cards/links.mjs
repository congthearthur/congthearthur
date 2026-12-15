import * as simpleIcons from 'simple-icons';
import { THEMES } from '../svg.mjs';
import { dl, esc } from '../util.mjs';

const FALLBACK_PATH = 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1'; // chain link, drawn as a stroke
const ICON_SCALE = 1.4;

export function links(theme, { config }) {
  const th = THEMES[theme];
  return config.links.map(({ label, icon }, i) => {
    const known = simpleIcons[icon]?.path;
    const glyph = known
      ? `<path d="${known}" fill="${th.text}" transform="translate(30 22) scale(${ICON_SCALE})"/>`
      : `<path d="${FALLBACK_PATH}" fill="none" stroke="${th.text}" stroke-width="2" stroke-linecap="round" transform="translate(30 22) scale(${ICON_SCALE})"/>`;
    const body = `<g class="f" ${dl(i * 0.3)}><rect x="10" y="10" width="280" height="60" rx="10" fill="${th.ramp[0]}" stroke="${th.border}"/>${glyph}<text class="b" x="90" y="46" font-size="20">${esc(label)}</text></g>`;
    return { id: `link-${i + 1}`, w: 300, h: 80, body, alt: label };
  });
}

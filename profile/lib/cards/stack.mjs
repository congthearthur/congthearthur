import * as simpleIcons from 'simple-icons';
import { THEMES } from '../svg.mjs';
import { dl, esc } from '../util.mjs';

const PER_ROW = 8;
const TILE = { w: 140, h: 100, gap: 10, top: 64 };
const FALLBACK_PATH = 'M3 5h18v3H3zM3 10.5h18v3H3zM3 16h18v3H3z'; // simple stacked bars, for tools without a logo
const ICON_SCALE = 1.2;

export function stack(theme, { config }) {
  const th = THEMES[theme];
  const rows = Math.ceil(config.stack.length / PER_ROW);
  const left = (1280 - (PER_ROW * TILE.w + (PER_ROW - 1) * TILE.gap)) / 2;
  const tiles = config.stack.map(({ name, icon }, i) => {
    const x = left + (i % PER_ROW) * (TILE.w + TILE.gap);
    const y = TILE.top + Math.floor(i / PER_ROW) * (TILE.h + TILE.gap);
    const path = simpleIcons[icon]?.path ?? FALLBACK_PATH;
    const iconSize = 24 * ICON_SCALE;
    return `<g class="f" ${dl(i * 0.18)}><rect x="${x}" y="${y}" width="${TILE.w}" height="${TILE.h}" rx="10" fill="${th.ramp[0]}" stroke="${th.border}"/>
<path d="${path}" fill="${th.text}" transform="translate(${x + TILE.w / 2 - iconSize / 2} ${y + 16}) scale(${ICON_SCALE})"/>
<text x="${x + TILE.w / 2}" y="${y + TILE.h - 16}" font-size="14" text-anchor="middle">${esc(name)}</text></g>`;
  });
  const h = TILE.top + rows * (TILE.h + TILE.gap) + 10;
  return [{ id: 'stack', w: 1280, h, body: `<text class="m" x="30" y="40" font-size="16"># stack</text>${tiles.join('')}`, alt: 'My stack' }];
}

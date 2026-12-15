import { THEMES } from '../svg.mjs';
import { dl, esc } from '../util.mjs';

const TOP_LANGS = 4;
const CELL = { x: 30, y: 60, pitch: 24, size: 20 };

// Largest-remainder rounding so the 100 squares always add up.
function percents(languages) {
  const total = languages.reduce((s, l) => s + l.size, 0) || 1;
  const top = languages.slice(0, TOP_LANGS);
  const rest = total - top.reduce((s, l) => s + l.size, 0);
  const all = (rest > 0 ? [...top, { name: 'Other', size: rest }] : top).map((l) => ({ ...l, raw: (l.size / total) * 100 }));
  const floors = all.map((l) => ({ ...l, pct: Math.floor(l.raw) }));
  const missing = 100 - floors.reduce((s, l) => s + l.pct, 0);
  const order = [...floors].sort((a, b) => (b.raw % 1) - (a.raw % 1)).slice(0, missing).map((l) => l.name);
  return floors.map((l) => ({ ...l, pct: l.pct + (order.includes(l.name) ? 1 : 0) }));
}

export function languages(theme, { data }) {
  const th = THEMES[theme];
  const langs = percents(data.languages);
  const colours = [th.ramp[4], th.ramp[3], th.ramp[2], th.ramp[1], th.border];
  const squares = langs.flatMap((l, li) => Array.from({ length: l.pct }, () => colours[Math.min(li, colours.length - 1)]));
  const grid = squares.map((fill, i) => {
    const [c, r] = [i % 10, Math.floor(i / 10)];
    return `<rect class="p" x="${CELL.x + c * CELL.pitch}" y="${CELL.y + r * CELL.pitch}" width="${CELL.size}" height="${CELL.size}" rx="3" fill="${fill}" ${dl(i * 0.035)}/>`;
  });
  const legend = langs.map((l, i) => {
    const y = 90 + i * 36;
    return `<g class="l" ${dl(0.5 + i * 0.3)}><rect x="300" y="${y - 14}" width="16" height="16" rx="3" fill="${colours[Math.min(i, colours.length - 1)]}"/>
<text x="326" y="${y}" font-size="16">${esc(l.name)}</text><text class="m" x="600" y="${y}" font-size="16" text-anchor="end">${l.pct}%</text></g>`;
  });
  return [{ id: 'languages', w: 630, h: 300, sample: data.sample, body: `<text class="m" x="30" y="40" font-size="16"># languages · 1 square = 1%</text>${grid.join('')}${legend.join('')}`, alt: 'Languages' }];
}

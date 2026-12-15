import { THEMES } from '../svg.mjs';
import { dl, ramp7 } from '../util.mjs';

const BLOCK = { w: 40, h: 12, gap: 3, max: 14 };
const SCALE_TOP = 5000; // a tower is full at this value (log scale, so small numbers still show)
const BASE_Y = 250;
const PITCH = 114;

const blocksFor = (v) => (v <= 0 ? 0 : Math.min(BLOCK.max, Math.round(1 + ((BLOCK.max - 1) * Math.log10(v)) / Math.log10(SCALE_TOP))));

export function stats(theme, { data }) {
  const shades = ramp7(THEMES[theme].ramp);
  const items = [['commits', data.commits], ['PRs', data.prs], ['issues', data.issues], ['stars', data.stars], ['repos', data.repos]];
  const out = items.map(([label, value], col) => {
    const cx = 30 + PITCH / 2 + col * PITCH - 6;
    const n = blocksFor(value);
    const blocks = Array.from({ length: n }, (_, j) => {
      const y = BASE_Y - (j + 1) * (BLOCK.h + BLOCK.gap);
      const lv = 1 + Math.round((j / Math.max(1, BLOCK.max - 1)) * 5);
      return `<rect class="d" x="${cx - BLOCK.w / 2}" y="${y}" width="${BLOCK.w}" height="${BLOCK.h}" rx="2" fill="${shades[lv]}" ${dl(col * 0.15 + j * 0.05)}/>`;
    }).join('');
    const top = BASE_Y - n * (BLOCK.h + BLOCK.gap) - 6;
    return `${blocks}<text class="b l" x="${cx}" y="${top}" font-size="18" text-anchor="middle" ${dl(col * 0.15 + n * 0.05 + 0.3)}>${value}</text>
<text class="m" x="${cx}" y="274" font-size="13" text-anchor="middle">${label}</text>`;
  });
  return [{ id: 'stats', w: 630, h: 300, sample: data.sample, body: `<text class="m" x="30" y="40" font-size="16"># stats · 1y commits</text>${out.join('')}`, alt: 'GitHub stats' }];
}

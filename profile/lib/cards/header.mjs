import { THEMES } from '../svg.mjs';
import { dl, esc, ramp7, rng } from '../util.mjs';
import { litCells, textWidth } from '../pixelfont.mjs';

const PHOTO = { x: 30, y: 30, pitch: 9, size: 8, n: 40 };
const GRID = { x: 440, y: 48, pitch: 14, size: 12, cols: 57, rows: 9 };

export function header(theme, { config, photo }) {
  const th = THEMES[theme];
  const shades = ramp7(th.ramp);
  const rand = rng(7);
  const out = [];

  photo[theme].forEach((lv, i) => {
    const [cx, cy] = [i % PHOTO.n, Math.floor(i / PHOTO.n)];
    out.push(`<rect class="p" x="${PHOTO.x + cx * PHOTO.pitch}" y="${PHOTO.y + cy * PHOTO.pitch}" width="${PHOTO.size}" height="${PHOTO.size}" rx="2" fill="${shades[lv]}" ${dl((cx + cy) * 0.035)}/>`);
  });

  const col0 = Math.floor((GRID.cols - textWidth(config.name)) / 2);
  const lit = litCells(config.name, col0).map(([c, r]) => [c, r + 1]);
  const pos = (c, r) => `x="${GRID.x + c * GRID.pitch}" y="${GRID.y + r * GRID.pitch}" width="${GRID.size}" height="${GRID.size}" rx="2"`;

  for (let r = 0; r < GRID.rows; r++) {
    for (let c = 0; c < GRID.cols; c++) {
      const v = rand();
      const lv = v < 0.5 ? 0 : v < 0.8 ? 1 : v < 0.95 ? 2 : 3;
      out.push(`<rect ${pos(c, r)} fill="${shades[lv]}"/>`);
    }
  }
  lit.forEach(([c, r]) => out.push(`<rect class="l" ${pos(c, r)} fill="${shades[6]}" ${dl(0.6 + c * 0.04)}/>`));

  const gridW = GRID.cols * GRID.pitch;
  const gridH = GRID.rows * GRID.pitch;
  out.push(
    `<clipPath id="gc"><rect x="${GRID.x}" y="${GRID.y}" width="${gridW}" height="${gridH}"/></clipPath>`,
    `<linearGradient id="sw"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    `<g clip-path="url(#gc)"><rect class="sw" x="${GRID.x - 160}" y="${GRID.y}" width="160" height="${gridH}" fill="url(#sw)"/></g>`,
    `<text class="b l" x="${GRID.x}" y="235" font-size="34" ${dl(1)}>${esc(config.fullName)}</text>`,
    `<text class="m l" x="${GRID.x}" y="278" font-size="20" ${dl(1.4)}>${esc(config.role)}</text>`,
    `<text class="a l" x="${GRID.x}" y="318" font-size="16" ${dl(1.8)}>github.com/${esc(config.username)}</text>`,
  );

  return [{ id: 'header', w: 1280, h: 420, body: out.join(''), alt: `${config.fullName}, ${config.role}` }];
}

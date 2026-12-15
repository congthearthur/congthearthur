import { THEMES } from '../svg.mjs';
import { dl, esc, ramp7, rng, wrap } from '../util.mjs';

const DESC_WIDTH = 62; // characters per line at 14px mono inside a 630px card
const CHAR_W = 8.4;
const CHIP_PAD = 16;

function projectCard(theme, project, index) {
  const th = THEMES[theme];
  const shades = ramp7(th.ramp);
  const rand = rng(100 + index);
  const deco = Array.from({ length: 6 }, (_, k) =>
    `<rect class="p" x="${510 + k * 16}" y="24" width="12" height="12" rx="2.5" fill="${shades[1 + Math.floor(rand() * 6)]}" ${dl(k * 0.15)}/>`).join('');
  const desc = wrap(project.description, DESC_WIDTH).map((line, i) => `<text class="m" x="30" y="${80 + i * 22}" font-size="14">${esc(line)}</text>`).join('');
  let x = 30 + 18 + project.language.length * CHAR_W + 14;
  const chips = project.tags.map((tag) => {
    const w = tag.length * CHAR_W * 0.9 + CHIP_PAD;
    const chip = `<rect x="${x}" y="116" width="${w}" height="26" rx="6" fill="${th.ramp[0]}" stroke="${th.border}"/><text class="m" x="${x + w / 2}" y="134" font-size="12" text-anchor="middle">${esc(tag)}</text>`;
    x += w + 8;
    return chip;
  }).join('');
  const body = `<text class="b a" x="30" y="52" font-size="24">${esc(project.name)}</text>${deco}${desc}
<g class="l" ${dl(0.4 + index * 0.2)}><circle cx="39" cy="129" r="6" fill="${th.ramp[3]}"/><text x="52" y="134" font-size="13">${esc(project.language)}</text>${chips}</g>`;
  return { id: `project-${index + 1}`, w: 630, h: 160, body, alt: `${project.name}: ${project.description}` };
}

export function projects(theme, { config }) {
  const head = { id: 'projects', w: 1280, h: 80, alt: 'Projects', body: `<text class="b" x="30" y="48" font-size="26"># projects</text><text class="m" x="1250" y="48" font-size="14" text-anchor="end">click a card to open the repo</text>` };
  return [head, ...config.projects.map((p, i) => projectCard(theme, p, i))];
}

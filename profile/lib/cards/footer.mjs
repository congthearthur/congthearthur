import { THEMES } from '../svg.mjs';
import { dl } from '../util.mjs';

const BAR_SQUARES = 40;

export function footer(theme) {
  const th = THEMES[theme];
  const bar = Array.from({ length: BAR_SQUARES }, (_, i) =>
    `<rect class="p" x="${30 + i * 18}" y="78" width="14" height="14" rx="3" fill="${th.ramp[3]}" ${dl(1 + i * 0.05)}/>`).join('');
  const body = `<text class="l" x="30" y="52" font-size="18" ${dl(0.2)}>$ git push origin main</text>${bar}
<text class="m l" x="770" y="91" font-size="14" ${dl(3.1)}>100%</text>
<text class="a b l" x="30" y="132" font-size="18" ${dl(3.5)}>Everything up-to-date</text>`;
  return [{ id: 'footer', w: 1280, h: 160, body, alt: 'git push origin main: everything up-to-date' }];
}

import { THEMES } from '../svg.mjs';
import { dl, fmtDate } from '../util.mjs';

const GRID = { x: 30, y: 64, pitch: 15, size: 12 };
const STREAK_LIGHT_SECONDS = 3; // the longest streak lights up over this long at most
const MAX_DAY_STEP = 0.08;

// Longest run of days with contributions, and the run that ends today (or yesterday).
export function streakStats(days) {
  let best = { len: 0, start: 0 };
  let run = 0;
  days.forEach((d, i) => {
    run = d.count > 0 ? run + 1 : 0;
    if (run > best.len) best = { len: run, start: i - run + 1 };
  });
  let end = days.length - 1;
  if (end >= 0 && days[end].count === 0) end -= 1;
  let current = 0;
  while (end - current >= 0 && days[end - current].count > 0) current += 1;
  return { best, current, currentStart: end - current + 1, currentEnd: end };
}

export function streak(theme, { data }) {
  const th = THEMES[theme];
  const days = data.weeks.flat();
  const total = days.reduce((s, d) => s + d.count, 0);
  const max = Math.max(1, ...days.map((d) => d.count));
  const level = (c) => (c === 0 ? 0 : Math.min(4, 1 + Math.floor((c / max) * 3.999)));
  const { best, current, currentStart, currentEnd } = streakStats(days);

  const where = new Map();
  const cells = data.weeks.flatMap((week, wi) =>
    week.map((d) => {
      const [x, y] = [GRID.x + wi * GRID.pitch, GRID.y + d.wd * GRID.pitch];
      where.set(d.date, [x, y]);
      return `<rect class="p" x="${x}" y="${y}" width="${GRID.size}" height="${GRID.size}" rx="2.5" fill="${th.ramp[level(d.count)]}" ${dl(wi * 0.04)}/>`;
    }),
  );
  const step = Math.min(MAX_DAY_STEP, STREAK_LIGHT_SECONDS / Math.max(1, best.len));
  const lit = days.slice(best.start, best.start + best.len).map((d, k) => {
    const [x, y] = where.get(d.date);
    return `<rect class="l" x="${x}" y="${y}" width="${GRID.size}" height="${GRID.size}" rx="2.5" fill="${th.lit}" ${dl(2.5 + k * step)}/>`;
  });

  const range = (a, b) => (b < a || !days[a] ? '–' : `${fmtDate(days[a].date)} – ${fmtDate(days[b].date)}`);
  const stat = (x, value, label, sub) =>
    `<text class="b" x="${x}" y="110" font-size="36">${value}</text><text x="${x}" y="136" font-size="13">${label}</text><text class="m" x="${x}" y="158" font-size="12">${sub}</text>`;
  const panel = [
    stat(880, total, 'contributions', 'last 12 months'),
    stat(1005, current, 'current streak', range(currentStart, currentEnd)),
    stat(1125, best.len, 'longest streak', range(best.start, best.start + best.len - 1)),
  ].join('');

  return [{ id: 'streak', w: 1280, h: 220, sample: data.sample, alt: 'Contribution streak', body: `<text class="m" x="30" y="40" font-size="16"># streak</text>${cells.join('')}${lit.join('')}<g class="l" ${dl(0.5)}>${panel}</g>` }];
}

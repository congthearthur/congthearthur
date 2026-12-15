import { createHash } from 'node:crypto';
import { THEMES } from '../svg.mjs';
import { dl, esc } from '../util.mjs';

const ROW = 50;
const TOP = 90;
const MAX_MESSAGE = 60; // keeps the message clear of the date at 18px mono

export function about(theme, { config }) {
  const th = THEMES[theme];
  const lines = config.about;
  const last = TOP + (lines.length - 1) * ROW;
  const rows = lines.map(({ message, date }, i) => {
    if (message.length > MAX_MESSAGE) throw new Error(`about message too long (${message.length} > ${MAX_MESSAGE}): ${message}`);
    const y = TOP + i * ROW;
    const hash = createHash('sha1').update(message).digest('hex').slice(0, 7);
    const head = i === 0;
    return `<g class="l" ${dl(0.6 + i * 0.9)}>
<circle cx="60" cy="${y}" r="7" fill="${th.ramp[3]}"/>
<text class="a" x="90" y="${y + 6}" font-size="18">${hash}</text>
${head ? `<rect x="190" y="${y - 14}" width="166" height="28" rx="6" fill="${th.ramp[3]}"/><text x="199" y="${y + 6}" font-size="15" style="fill:#fff">(HEAD -&gt; main)</text>` : ''}
<text x="${head ? 372 : 190}" y="${y + 6}" font-size="18">${esc(message)}</text>
<text class="m" x="1240" y="${y + 6}" font-size="16" text-anchor="end">${esc(date)}</text></g>`;
  });
  const body = `<text class="m" x="30" y="46" font-size="16">$ git log --graph --oneline</text>
<rect class="g" x="58" y="${TOP}" width="4" height="${last - TOP}" fill="${th.ramp[3]}"/>${rows.join('')}`;
  return [{ id: 'about', w: 1280, h: last + 50, body, alt: 'git log of what I am working on' }];
}

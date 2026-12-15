// Seeded PRNG: cards stay byte-identical between runs, so the daily commit only happens when data changes.
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

// 5 palette stops -> 7 levels (0 = empty square, 6 = full).
export const ramp7 = (r) => [
  r[0],
  ...Array.from({ length: 6 }, (_, k) => {
    const p = (k / 5) * 3;
    const i = Math.min(2, Math.floor(p));
    return mix(r[1 + i], r[2 + i], p - i);
  }),
];

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const dl = (s) => `style="animation-delay:${s.toFixed(2)}s"`;

export const wrap = (s, n) =>
  s.split(' ').reduce((lines, w) => {
    const last = lines[lines.length - 1];
    return last !== undefined && (last + ' ' + w).length <= n
      ? [...lines.slice(0, -1), last + ' ' + w]
      : [...lines, w];
  }, []);

export const fmtDate = (d) =>
  new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

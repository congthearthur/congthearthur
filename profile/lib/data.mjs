import { readFile } from 'node:fs/promises';
import { rng } from './util.mjs';

const DAY_MS = 86400000;

// Used only when profile/data/github.json is missing; cards then carry a "Sample data" label.
function sampleData() {
  const rand = rng(42);
  const end = Date.now();
  const days = Array.from({ length: 365 }, (_, i) => {
    const d = new Date(end - (364 - i) * DAY_MS);
    const burst = Math.sin(i / 23) > 0.2 ? 1 : 0.25;
    return { date: d.toISOString().slice(0, 10), wd: d.getUTCDay(), count: rand() < burst ? Math.floor(rand() * 9) : 0 };
  });
  const weeks = days.reduce((acc, d) => (d.wd === 0 || !acc.length ? [...acc, [d]] : [...acc.slice(0, -1), [...acc.at(-1), d]]), []);
  return {
    sample: true, weeks, commits: 412, prs: 38, issues: 12, stars: 21, repos: 9,
    languages: [{ name: 'TypeScript', size: 640 }, { name: 'Python', size: 210 }, { name: 'HTML', size: 80 }, { name: 'CSS', size: 40 }, { name: 'Shell', size: 30 }],
  };
}

export async function loadData() {
  try {
    return { ...JSON.parse(await readFile(new URL('../data/github.json', import.meta.url), 'utf8')), sample: false };
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    return sampleData();
  }
}

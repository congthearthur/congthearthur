import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { loadData } from './lib/data.mjs';
import { photoLevels } from './lib/photo.mjs';
import { svg } from './lib/svg.mjs';
import { header } from './lib/cards/header.mjs';
import { about } from './lib/cards/about.mjs';
import { stack } from './lib/cards/stack.mjs';
import { stats } from './lib/cards/stats.mjs';
import { languages } from './lib/cards/languages.mjs';
import { streak } from './lib/cards/streak.mjs';
import { projects } from './lib/cards/projects.mjs';
import { links } from './lib/cards/links.mjs';
import { footer } from './lib/cards/footer.mjs';

const root = new URL('../', import.meta.url);
const config = JSON.parse(await readFile(new URL('profile/config.json', root), 'utf8'));
const ctx = { config, data: await loadData(), photo: await photoLevels({ path: new URL(config.photo.path, root).pathname, crop: config.photo.crop }) };

const THEME_NAMES = ['light', 'dark'];
const BUILDERS = [header, about, stack, stats, languages, streak, projects, links, footer];

await mkdir(new URL('profile/cards/', root), { recursive: true });
const written = [];
for (const theme of THEME_NAMES) {
  for (const build of BUILDERS) {
    for (const card of build(theme, ctx)) {
      await writeFile(new URL(`profile/cards/${card.id}-${theme}.svg`, root), await svg({ ...card, theme }));
      written.push(card.id);
    }
  }
}

// README: <picture> switches light/dark; full width, pairs at 49%, link buttons at 23%.
const pic = (id, alt, width, href) => {
  const img = `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg"><img src="profile/cards/${id}-light.svg" alt="${alt.replace(/"/g, '&quot;')}" width="${width}"></picture>`;
  return href ? `<a href="${href}">${img}</a>` : img;
};
const alts = Object.fromEntries(THEME_NAMES.flatMap(() => BUILDERS.flatMap((b) => b('light', ctx))).map((c) => [c.id, c.alt]));
const readme = [
  pic('header', alts.header, '100%'),
  pic('about', alts.about, '100%'),
  pic('stack', alts.stack, '100%'),
  `${pic('stats', alts.stats, '49%')} ${pic('languages', alts.languages, '49%')}`,
  pic('streak', alts.streak, '100%'),
  pic('projects', alts.projects, '100%'),
  config.projects.map((p, i) => pic(`project-${i + 1}`, alts[`project-${i + 1}`], '49%', p.url)).join(' '),
  config.links.map((l, i) => pic(`link-${i + 1}`, l.label, '23%', l.url)).join(' '),
  pic('footer', alts.footer, '100%'),
].map((block) => `<p align="center">${block}</p>`).join('\n\n') + '\n';
await writeFile(new URL('README.md', root), readme);

// Local preview at GitHub's README width, light and dark.
const preview = (mode, bg, fg) =>
  `<section style="background:${bg};color:${fg};padding:24px;margin:0 0 24px"><h3 style="font:600 14px system-ui">${mode}</h3><div style="max-width:830px;margin:auto">${readme.replace(/<picture>.*?<img src="([^"]+)-light\.svg"(.*?)><\/picture>/g, (_, p, rest) => `<img src="${p}-${mode}.svg"${rest}>`)}</div></section>`;
await writeFile(new URL('profile/preview.html', root), `<!doctype html><meta charset="utf-8"><title>Profile preview</title><body style="margin:0">${preview('light', '#fff', '#1f2328')}${preview('dark', '#0d1117', '#e6edf3')}`);
console.log(`Rendered ${written.length} cards, data: ${ctx.data.sample ? 'SAMPLE' : 'real'}.`);

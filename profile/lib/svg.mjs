import { readFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

export const THEMES = {
  light: {
    card: '#F2F6FC', border: '#CFDCEE', text: '#0B1A33', muted: '#55698A', lit: '#0A3CCB',
    ramp: ['#E3ECF7', '#B9D2F2', '#7FAEE8', '#2A6FDB', '#123F8F'],
  },
  dark: {
    card: '#0A1220', border: '#1C2B45', text: '#EAF1FB', muted: '#8FA3C2', lit: '#D6E8FF',
    ramp: ['#14213A', '#1B3C73', '#2A6FDB', '#4C93F5', '#8CC0FF'],
  },
};

const FONT_DIR = new URL('../../node_modules/@fontsource/jetbrains-mono/files/', import.meta.url);
const WEIGHTS = [500, 800];
const buffers = await Promise.all(
  WEIGHTS.map((w) => readFile(new URL(`jetbrains-mono-latin-${w}-normal.woff2`, FONT_DIR))),
);

// One cycle = 12 s: build (ripple, up to ~4 s), hold, clear, rebuild. Resting state is the finished card.
const CSS = `
.p,.d,.f,.l,.g,.sw{animation:12s infinite both;transform-box:fill-box;transform-origin:center}
.p{animation-name:p}.d{animation-name:d}.f{animation-name:f}.l{animation-name:l}
.g{animation-name:g;transform-origin:top}.sw{animation-name:sw}
@keyframes p{0%{opacity:0;transform:scale(.2)}4%{opacity:1;transform:scale(1)}86%{opacity:1;transform:scale(1)}92%,100%{opacity:0;transform:scale(.2)}}
@keyframes d{0%{opacity:0;transform:translateY(-40px)}5%{opacity:1;transform:none}86%{opacity:1;transform:none}92%,100%{opacity:0;transform:translateY(-40px)}}
@keyframes f{0%{opacity:0;transform:scaleX(0)}5%{opacity:1;transform:scaleX(1)}86%{opacity:1;transform:scaleX(1)}92%,100%{opacity:0;transform:scaleX(0)}}
@keyframes l{0%{opacity:0}3%{opacity:1}86%{opacity:1}92%,100%{opacity:0}}
@keyframes g{0%{opacity:1;transform:scaleY(0)}12%{transform:scaleY(1)}86%{opacity:1;transform:scaleY(1)}92%,100%{opacity:0;transform:scaleY(1)}}
@keyframes sw{0%,32%{opacity:0;transform:translateX(0)}34%{opacity:1}44%{opacity:1;transform:translateX(900px)}46%,100%{opacity:0;transform:translateX(900px)}}
@media (prefers-reduced-motion:reduce){.p,.d,.f,.l,.g,.sw{animation:none!important}.sw{opacity:0}}`;

export async function svg({ w, h, theme, body, sample = false, alt = '' }) {
  const t = THEMES[theme];
  const used = body.replace(/<[^>]+>/g, '') + ' &<>"\'0123456789';
  const chars = [...new Set(used)].join('');
  const faces = await Promise.all(
    buffers.map(async (buf, i) => {
      const sub = await subsetFont(buf, chars, { targetFormat: 'woff2' });
      return `@font-face{font-family:JB;font-weight:${WEIGHTS[i]};src:url(data:font/woff2;base64,${sub.toString('base64')}) format('woff2')}`;
    }),
  );
  const tag = sample ? `<text class="m" x="${w - 20}" y="30" font-size="12" text-anchor="end">Sample data</text>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${alt}"><style>${faces.join('')}${CSS}text{font-family:JB,monospace;font-weight:500;fill:${t.text}}.m{fill:${t.muted}}.a{fill:${t.ramp[3]}}.b{font-weight:800}</style><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${t.card}" stroke="${t.border}"/>${body}${tag}</svg>`;
}

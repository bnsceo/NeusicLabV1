// Draws the share previews (1200 x 630 JPEG, what chats and social sites show for a link) from HTML, in the logo's colours, with the studio's
// real screenshots or the hero's vinyl (run launch/scene-poster.mjs first).
// Run: node launch/share-images.mjs <a folder whose node_modules has playwright, e.g. the studio repo> [chromium path]
// Writes social/<name>-v10.jpg. Change the -v10 suffix (here and in the pages) when a picture changes, so sites fetch it again.
import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const [mods, exe] = process.argv.slice(2);
const { chromium } = createRequire(join(mods, 'package.json'))('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const f = (p) => pathToFileURL(join(root, p)).href;

// name, headline (two lines), the line under it, the address shown, and the picture on the right: a screenshot, the book cover, or none
const CARDS = [
  ['home-en', ['Make beats in', 'your browser.'], 'NeusicWave Studio: channel rack, playlist, piano roll, sampler, mixer and DJ view. Free to make music.', 'neusicwave.com', 'shot:hero'],
  ['home-es', ['Haz beats en', 'tu navegador.'], 'NeusicWave Studio: rack de canales, playlist, piano roll, sampler, mezclador y vista DJ. Hacer música es gratis.', 'neusicwave.com/es', 'shot:hero'],
  ['release-pack', ['Release Pack', '$125 flat.'], 'Cover artwork, plus a bio and press kit, for artists who need help developing.', 'neusicwave.com/release-pack', 'none'],
  ['release-pack-privacy', ['Release Pack', 'privacy notice'], 'What NeusicWave does with the files and details you send through the Release Pack form.', 'neusicwave.com/release-pack/privacy', 'none'],
  ['books', ['Monetize', 'Your Music'], 'Stop performing. Start owning. A practical guide for independent artists, by Anderson Paulino.', 'neusicwave.com/books', 'book'],
  ['studio-door', ['A studio in', 'your browser.'], 'NeusicWave Studio. Play first; come in when it sounds good. Free to make music.', 'studio.neusicwave.com', 'shot:hero'],
  ['studio-dj', ['DJ in', 'your browser.'], 'NeusicWave Studio DJ view: four decks, AutoMIX, a soundboard, video DJ and MIDI controllers.', 'studio.neusicwave.com/dj', 'shot:dj'],
];

// the logo's colours (sampled by launch/logo-colours.py, the same as css/site/launch.css)
const K = { ground: '#040612', panel: '#141622', ink: '#e1e0e6', soft: '#b2b1b6', cyan: '#73c9ff', blue: '#8f88ff', violet: '#d75aff', pink: '#ff8bc2', hi: '#e1e0e6', mid: '#cbcac8', lo: '#b2b1b6', dark: '#857487' };
const NEON = `linear-gradient(90deg,${K.cyan},${K.blue} 36%,${K.violet} 68%,${K.pink})`;
// a small waveform like the logo's, as the mark before the address
const wave = (() => { let r = ''; for (let i = 0; i < 18; i++) { const v = Math.sin((i + 1) * 39.425) * 43758.5453, h = 4 + 14 * Math.sin(Math.PI * i / 17) * (0.3 + 0.7 * (v - Math.floor(v))); r += `<rect x="${i * 4}" y="${18 - h}" width="2" height="${2 * h}" rx="1"/>`; } return r; })();
const html = ([, [l1, l2], sub, addr, pic]) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${f('assets/fonts/archivo-latin.woff2')}) format('woff2')}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:${K.ground};color:${K.ink};font-family:Archivo,sans-serif;position:relative}
.brand{position:absolute;left:56px;top:48px;display:flex;align-items:center;gap:14px;font-weight:850;font-stretch:80%;font-size:30px;z-index:2}
.brand img{width:48px;height:48px;border-radius:50%}
h1{position:absolute;left:56px;top:150px;z-index:2;font-weight:850;font-stretch:68%;font-size:${pic === 'none' ? 118 : 92}px;line-height:.9;letter-spacing:-.01em}
h1 span{display:block;white-space:nowrap;background:linear-gradient(180deg,${K.hi} 0%,${K.hi} 38%,${K.lo} 54%,${K.mid} 72%,${K.hi} 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
h1::after{content:'';display:block;height:9px;margin-top:14px;background:linear-gradient(180deg,${K.hi},${K.lo} 60%,${K.dark})}
p{position:absolute;left:56px;bottom:112px;width:${pic === 'none' ? 600 : 500}px;font-size:26px;line-height:1.35;color:${K.soft};z-index:2}
.addr{position:absolute;left:56px;bottom:48px;display:flex;align-items:center;gap:14px;font-size:22px;font-weight:700;z-index:2}
.addr svg{width:72px;height:36px}
.shot{position:absolute;left:650px;top:96px;width:1200px;background:${K.panel}}
.shot img{display:block;width:1200px}
.book{position:absolute;right:96px;top:56px;height:518px}
.disc{position:absolute;right:-190px;top:-10px;width:650px;height:650px}
.neon{position:absolute;left:0;right:0;bottom:0;height:8px;background:${NEON}}
</style></head><body>
<div class="brand"><img src="${f('assets/site/logo.jpg')}" alt="">NeusicWave</div>
<h1><span>${l1}</span><span>${l2}</span></h1>
<p>${sub}</p>
<div class="addr"><svg viewBox="0 0 72 36"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="72" y1="0" y2="0"><stop offset="0" stop-color="${K.cyan}"/><stop offset=".36" stop-color="${K.blue}"/><stop offset=".68" stop-color="${K.violet}"/><stop offset="1" stop-color="${K.pink}"/></linearGradient></defs><g fill="url(#g)">${wave}</g></svg>${addr}</div>
${pic.startsWith('shot:') ? `<div class="shot"><img src="${f(`assets/studio/${pic.slice(5)}-2000.webp`)}" alt=""></div>` : ''}
${pic === 'book' ? `<img class="book" src="${f('books/monetize-your-music-cover.jpg')}" alt="">` : ''}
${pic === 'none' ? `<img class="disc" src="${f('assets/site/vinyl-1100.webp')}" alt="">` : ''}
<div class="neon"></div>
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'share-'));
const b = await chromium.launch(exe ? { executablePath: exe } : {});
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const card of CARDS) {
  const file = join(tmp, card[0] + '.html');
  writeFileSync(file, html(card));
  await p.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const out = join(root, 'social', card[0] + '-v10.jpg');
  await p.screenshot({ path: out, type: 'jpeg', quality: 84 });
  const kb = statSync(out).size / 1024;
  if (kb > 300) throw new Error(`${out} is ${kb.toFixed(0)} KB; share images must stay under 300 KB`);
  console.log('social/' + card[0] + '-v10.jpg', kb.toFixed(0) + ' KB');
}
await b.close();
rmSync(tmp, { recursive: true, force: true });

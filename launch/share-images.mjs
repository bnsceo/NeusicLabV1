// Draws the share previews (1200 x 630 JPEG, what chats and social sites show for a link) from HTML, with the studio's real screenshots.
// Run: node launch/share-images.mjs <a folder whose node_modules has playwright, e.g. the studio repo> [chromium path]
// Writes social/<name>-v8.jpg. Change the -v8 suffix (here and in the pages) when a picture changes, so sites fetch it again.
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
  ['home-en', ['Make beats in', 'your browser.'], 'Neusic Studio: channel rack, playlist, piano roll, sampler, mixer and DJ view. Free to make music.', 'neusicwave.com', 'shot:hero'],
  ['home-es', ['Haz beats en', 'tu navegador.'], 'Neusic Studio: rack de canales, playlist, piano roll, sampler, mezclador y vista DJ. Hacer música es gratis.', 'neusicwave.com/es', 'shot:hero'],
  ['release-pack', ['Release Pack', '$125 flat.'], 'Cover artwork, a bio and press kit, and promo clips for artists who need help developing.', 'neusicwave.com/release-pack', 'none'],
  ['release-pack-privacy', ['Release Pack', 'privacy notice'], 'What NeusicWave does with the files and details you send through the Release Pack form.', 'neusicwave.com/release-pack/privacy', 'none'],
  ['books', ['Monetize', 'Your Music'], 'Stop performing. Start owning. A practical guide for independent artists, by Anderson Paulino.', 'neusicwave.com/books', 'book'],
  ['studio-door', ['A studio in', 'your browser.'], 'Neusic Studio. Play first; come in when it sounds good. Free to make music.', 'studio.neusicwave.com', 'shot:hero'],
  ['studio-dj', ['Neusic Studio', 'DJ view'], 'Two decks, a crossfader, a soundboard, AutoMIX and MIDI controller support, in your browser.', 'studio.neusicwave.com/dj', 'shot:dj'],
];

const html = ([, [l1, l2], sub, addr, pic]) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${f('assets/fonts/archivo-latin.woff2')}) format('woff2')}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#0d0e10;color:#f1f1ec;font-family:Archivo,sans-serif;position:relative}
.brand{position:absolute;left:56px;top:48px;display:flex;align-items:center;gap:14px;font-weight:850;font-stretch:80%;font-size:30px}
.brand img{width:48px;height:48px;border-radius:50%}
h1{position:absolute;left:56px;top:150px;width:${pic === 'none' ? 1088 : 560}px;font-weight:850;font-stretch:68%;font-size:${pic === 'none' ? 132 : 92}px;line-height:.9;letter-spacing:-.01em}
h1 span{display:block;white-space:nowrap}
p{position:absolute;left:56px;bottom:112px;width:${pic === 'none' ? 860 : 500}px;font-size:26px;line-height:1.35;color:#c9ccd1}
.addr{position:absolute;left:56px;bottom:48px;display:flex;align-items:center;gap:14px;font-size:22px;font-weight:700}
.addr i{display:block;width:14px;height:14px;background:#e60012}
.shot{position:absolute;left:650px;top:96px;width:1200px;background:#17191c}
.shot img{display:block;width:1200px}
.book{position:absolute;right:96px;top:56px;height:518px}
.bar{position:absolute;right:0;top:0;width:24px;height:630px;background:#e60012}
</style></head><body>
<div class="brand"><img src="${f('assets/site/logo.jpg')}" alt="">NeusicWave</div>
<h1><span>${l1}</span><span>${l2}</span></h1>
<p>${sub}</p>
<div class="addr"><i></i>${addr}</div>
${pic.startsWith('shot:') ? `<div class="shot"><img src="${f(`assets/studio/${pic.slice(5)}-2000.webp`)}" alt=""></div>` : ''}
${pic === 'book' ? `<img class="book" src="${f('books/monetize-your-music-cover.jpg')}" alt="">` : ''}
${pic === 'none' ? '<div class="bar"></div>' : ''}
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'share-'));
const b = await chromium.launch(exe ? { executablePath: exe } : {});
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const card of CARDS) {
  const file = join(tmp, card[0] + '.html');
  writeFileSync(file, html(card));
  await p.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const out = join(root, 'social', card[0] + '-v8.jpg');
  await p.screenshot({ path: out, type: 'jpeg', quality: 84 });
  const kb = statSync(out).size / 1024;
  if (kb > 300) throw new Error(`${out} is ${kb.toFixed(0)} KB; share images must stay under 300 KB`);
  console.log('social/' + card[0] + '-v8.jpg', kb.toFixed(0) + ' KB');
}
await b.close();
rmSync(tmp, { recursive: true, force: true });

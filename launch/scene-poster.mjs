// Makes the hero's poster (assets/site/vinyl-1100.webp and vinyl-600.webp): a still frame of the vinyl scene itself, shown before the scene
// starts and wherever WebGL is off. Run after `node launch/build.mjs ...`:
//   node launch/scene-poster.mjs <a folder whose node_modules has playwright, e.g. the studio repo> [chromium path]   (needs ImageMagick: magick)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const [mods, exe] = process.argv.slice(2);
const { chromium } = createRequire(join(mods, 'package.json'))('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html';
  try { const body = await readFile(join(root, p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const b = await chromium.launch(exe ? { executablePath: exe } : {});
// "reduce motion" makes the scene draw one still frame; the page is 1440 wide, so the disc is about 550 px, taken at 2x
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await p.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()));
await p.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
await p.waitForSelector('.disc.live', { timeout: 20000 });
await p.waitForTimeout(1500); // the poster under it has faded out
const png = join(tmpdir(), 'vinyl-poster.png');
await p.locator('.disc').screenshot({ path: png });
await b.close(); server.close();
for (const w of [1100, 600]) {
  const out = join(root, `assets/site/vinyl-${w}.webp`);
  execFileSync('magick', [png, '-strip', '-resize', `${w}x${w}`, '-quality', '80', out]);
  console.log(out.slice(root.length + 1));
}

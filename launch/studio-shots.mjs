// Takes the landing page's screenshots from the real studio (never mock-ups). Run the studio first:
//   cd <neusic-studio repo> && npm run build && npx vite preview --port 4191 --strictPort
// then: node launch/studio-shots.mjs <studio repo (for its playwright)> <out dir for the PNGs> [chromium path]
// and: sh launch/studio-images.sh <that out dir>   (WebP + JPEG, sized for the page, into assets/studio/)
import { createRequire } from 'node:module';
const [repo, out, exe] = process.argv.slice(2);
const { chromium } = createRequire(repo + '/package.json')('playwright');
const URL = 'http://localhost:4191/';
const b = await chromium.launch(exe ? { executablePath: exe } : {});
const wait = (p, ms) => p.waitForTimeout(ms);

async function open(viewport, scale = 1.25, touch = false) {
  const p = await b.newPage({ viewport, deviceScaleFactor: scale, hasTouch: touch, isMobile: touch });
  await p.addInitScript(() => { localStorage.setItem('ns_plan_override', 'full'); localStorage.setItem('neusic.tour.seen', '1'); }); // no first-visit tour over the pictures
  await p.goto(URL);
  await wait(p, 1200);
  return p;
}
const gotIt = (p) => p.getByRole('button', { name: 'Got it' }).first().click({ timeout: 2000 }).catch(() => {});
const shot = (p, name, el) => (el || p).screenshot({ path: `${out}/${name}.png` }).then(() => console.log(name));
const ready = (p) => p.getByRole('button', { name: /^Track Bass/ }).first().waitFor({ timeout: 45000 }).then(() => wait(p, 1500), () => {}); // the beat waits for its sounds (up to 20 s)
const DESK = { width: 1920, height: 1200 }; // a full-width screen, 16:10 as the page's picture slots

// 1. The demo song playing (his ask, 2026-11-27: the pictures show the demo look, everything lit): the song view, the channel rack,
//    the bass in the piano roll, the mixer with its meters, and the browser with a loop's sampler, all while it plays.
const demo = async () => {
  const p = await open(DESK);
  await p.getByRole('complementary', { name: 'Browser' }).getByRole('button', { name: 'Demo beat' }).click();
  await p.getByRole('button', { name: /^Stop the tour/ }).click({ timeout: 30000 }).catch(() => {}); // the guided show's captions off: the music plays on
  await wait(p, 1500); await gotIt(p); await wait(p, 4000);
  return p;
};
const scrollSong = (p, f) => p.evaluate((f) => document.querySelectorAll('section[aria-label="Timeline"] *').forEach((e) => { if (e.scrollHeight > e.clientHeight + 40 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = (e.scrollHeight - e.clientHeight) * f; }), f);
{
  const p = await demo();
  await scrollSong(p, 0); await wait(p, 600);
  await shot(p, 'playlist'); // the top of the song: pattern lanes and the drums
  await scrollSong(p, 1); await wait(p, 600);
  await shot(p, 'hero'); // the bass, keys and guitar clips lit
  await scrollSong(p, 0);
  await p.getByRole('region', { name: /^Bass lane/ }).getByRole('button', { name: /^Region Verse/ }).first().dblclick(); await wait(p, 1500); // the bass's verse in the piano roll
  await shot(p, 'roll');
  await p.keyboard.press('Shift+2'); await wait(p, 2500);
  await shot(p, 'mixer');
  await p.close();
}
{
  const p = await demo();
  const loop = p.getByRole('complementary', { name: 'Browser' }).locator('[data-sound="starter:loop-perc-1.ogg"]').first();
  await loop.click(); await wait(p, 600);
  const rack = p.getByRole('region', { name: 'Channel rack' });
  if (!(await rack.isVisible())) await p.keyboard.press('F6');
  await loop.dragTo(rack.locator('.adds')); await wait(p, 900);
  await rack.getByRole('button', { name: 'Sampler settings of Perc loop 1' }).click(); await wait(p, 900);
  await p.getByRole('button', { name: '8 equal' }).click().catch(() => {}); await wait(p, 1200);
  await shot(p, 'browser');
  await p.close();
}
// The channel rack: the demo's drums are not patterns, so a fresh beat (its steps lighting as it plays).
{
  const p = await open(DESK);
  await p.getByRole('button', { name: /Make a beat/ }).first().click();
  await ready(p); await gotIt(p);
  const rack = p.getByRole('region', { name: 'Channel rack' });
  if (!(await rack.isVisible())) await p.keyboard.press('F6');
  await wait(p, 2000);
  await shot(p, 'rack', rack);
  await p.close();
}
// 4. The DJ view with the two practice tracks loaded, both decks playing in sync.
{
  const p = await open(DESK);
  await p.keyboard.press('Shift+3'); await wait(p, 1500);
  await p.getByRole('region', { name: 'DJ library' }).getByRole('button', { name: 'Add two practice tracks' }).click();
  const a = p.getByRole('region', { name: 'Deck A' });
  await a.getByText('Practice 88 BPM', { exact: true }).waitFor({ timeout: 20000 });
  await gotIt(p);
  await a.getByRole('button', { name: 'Play' }).click();
  const bd = p.getByRole('region', { name: 'Deck B' }); // both decks running, synced, as in a mix
  await bd.getByRole('button', { name: 'Sync' }).click().catch(() => {}); await bd.getByRole('button', { name: 'Play' }).click().catch(() => {});
  await wait(p, 3500);
  await shot(p, 'dj');
  await p.close();
}
// 5. A phone: the beat in the phone workspace.
{
  const p = await open({ width: 390, height: 844 }, 2, true);
  await p.getByRole('button', { name: /Make a beat/ }).first().tap();
  await p.getByText('Loading the sounds…').or(p.getByText('Loading the sounds...')).first().waitFor({ state: 'detached', timeout: 45000 }).catch(() => {}); await wait(p, 2500); await gotIt(p);
  await p.getByRole('tab', { name: 'Rack' }).tap(); // still playing: the steps light as they pass
  await p.getByRole('button', { name: 'Show the panel' }).tap({ timeout: 2000 }).catch(() => {});
  await wait(p, 900);
  await shot(p, 'phone');
  await p.close();
}
await b.close();

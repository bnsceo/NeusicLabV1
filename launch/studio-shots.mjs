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

async function open(viewport, scale = 1.5, touch = false) {
  const p = await b.newPage({ viewport, deviceScaleFactor: scale, hasTouch: touch, isMobile: touch });
  await p.addInitScript(() => { localStorage.setItem('ns_plan_override', 'full'); localStorage.setItem('neusic.tour.seen', '1'); }); // no first-visit tour over the pictures
  await p.goto(URL);
  await wait(p, 1200);
  return p;
}
const gotIt = (p) => p.getByRole('button', { name: 'Got it' }).first().click({ timeout: 2000 }).catch(() => {});
const shot = (p, name, el) => (el || p).screenshot({ path: `${out}/${name}.png` }).then(() => console.log(name));
const ready = (p) => p.getByRole('button', { name: /^Track Bass/ }).first().waitFor({ timeout: 45000 }).then(() => wait(p, 1500), () => {}); // the beat waits for its sounds (up to 20 s)
const DESK = { width: 1600, height: 1120 }; // tall enough for the full track cards (with their live graphs)

// 1. Make a beat: the playlist with its pattern lanes, the channel rack open on top (the hero), then the rack alone.
const { existsSync } = await import('node:fs');
if (!existsSync(`${out}/rack.png`)) {
  const p = await open(DESK);
  await p.getByRole('button', { name: /Make a beat/ }).first().click();
  await ready(p); await gotIt(p);
  await p.keyboard.press('Space'); await wait(p, 600); // stopped, so the picture is still
  await shot(p, 'hero');
  await shot(p, 'rack', p.getByRole('region', { name: 'Channel rack' }));
  await p.close();
}
// 2. The demo beat: playlist, piano roll (its bass verse), mixer while it plays.
if (!existsSync(`${out}/mixer.png`)) {
  const p = await open(DESK);
  await p.getByRole('complementary', { name: 'Browser' }).getByRole('button', { name: 'Demo beat' }).click();
  await p.getByRole('button', { name: /^Stop the tour/ }).click({ timeout: 30000 }).catch(() => {}); // the guided show's captions off: the music plays on
  await wait(p, 1500); await gotIt(p); await wait(p, 3000);
  await p.evaluate(() => document.querySelectorAll('section[aria-label="Timeline"] *').forEach((e) => e.scrollTop && (e.scrollTop = 0))); await wait(p, 400); // the top of the song
  await shot(p, 'playlist');
  await p.keyboard.press('Space'); await wait(p, 400);
  await p.getByRole('region', { name: /^Bass lane/ }).getByRole('button', { name: /^Region Verse/ }).first().dblclick(); await wait(p, 900); // the bass's verse in the piano roll
  await shot(p, 'roll');
  await p.keyboard.press('Space');
  await p.keyboard.press('Shift+2'); await wait(p, 2500);
  await shot(p, 'mixer');
  await p.close();
}
// 3. The sound browser (F8) with its waveforms, and the sampler window of a loop dropped on the rack.
{
  const p = await open(DESK);
  await p.getByRole('button', { name: /Make a beat/ }).first().click();
  await ready(p); await gotIt(p);
  await p.keyboard.press('Space');
  await wait(p, 800); // the browser at the left shows every sound with its waveform
  const loop = p.getByRole('complementary', { name: 'Browser' }).locator('[data-sound="starter:loop-perc-1.ogg"]').first();
  await loop.click(); await wait(p, 600);
  const rack = p.getByRole('region', { name: 'Channel rack' });
  if (!(await rack.isVisible())) await p.keyboard.press('F6');
  await loop.dragTo(rack.locator('.adds')); await wait(p, 900);
  await rack.getByRole('button', { name: 'Sampler settings of Perc loop 1' }).click(); await wait(p, 900);
  await p.getByRole('button', { name: '8 equal' }).click().catch(() => {}); await wait(p, 600);
  await shot(p, 'browser');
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
  await p.keyboard.press('Space');
  await p.getByRole('tab', { name: 'Rack' }).tap();
  await p.getByRole('button', { name: 'Show the panel' }).tap({ timeout: 2000 }).catch(() => {});
  await wait(p, 900);
  await shot(p, 'phone');
  await p.close();
}
await b.close();

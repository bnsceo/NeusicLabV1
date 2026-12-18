// The landing page's script: the parts of each section rise into place (motion.js); the hero's NW-16 drum machine (WebGL, three.js) is a
// separate chunk, started once the page has loaded and the browser is idle (the case picture paints first), so it cannot hold up the first paint.
import './motion.js';
import { on as onBeat } from './beat.js';

const chunk = (load) => { let tries = 0; const go = () => load().catch(() => { if (++tries < 4) setTimeout(go, 2500); }); return go; }; // a phone changing network can drop a fetch

if (document.querySelector('.nw16')) {
  const pads = chunk(() => import('./pads.js'));
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(pads, { timeout: 1500 }) : setTimeout(pads, 300));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
}

// the page's background surface (bg.js): after the page has loaded, when the browser is idle
{ const bg = chunk(() => import('./bg.js')); const later = () => ('requestIdleCallback' in window ? requestIdleCallback(bg, { timeout: 2500 }) : setTimeout(bg, 600));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); }

// the studio world you fly through as you scroll: fetched when it is about a screen away
const world = document.querySelector('.world');
if (world && 'IntersectionObserver' in window && !false /* the owner wants the page to move even with the phone's reduce-motion setting on */) {
  document.documentElement.classList.add('world-on'); // the section takes its height now; world.js takes it away again if WebGL fails
  const w = chunk(() => import('./world.js'));
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); w(); } }, { rootMargin: '150% 0px' });
  io.observe(world);
}

// the page's chrome underline pulses with the NW-16's kick and snare
let pulse = 0;
onBeat((row) => { if (row > 1) return; const r = document.documentElement.classList; r.add(row ? 'snare' : 'kick'); clearTimeout(pulse); pulse = setTimeout(() => r.remove('kick', 'snare'), 130); });

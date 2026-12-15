// The landing page's script: the parts of each section rise into place (motion.js); the hero's vinyl scene and the pad board (WebGL, three.js)
// are separate chunks. The scene starts once the page has loaded and the browser is idle (its poster image paints first); the pad board when
// its section is about a screen away. Neither can hold up the first paint.
import './motion.js';
import { on as onBeat } from './beat.js';

const chunk = (load) => { let tries = 0; const go = () => load().catch(() => { if (++tries < 4) setTimeout(go, 2500); }); return go; }; // a phone changing network can drop a fetch

if (document.querySelector('.disc canvas')) {
  const vinyl = chunk(() => import('./vinyl.js'));
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(vinyl, { timeout: 1500 }) : setTimeout(vinyl, 300));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
}

// the studio world you fly through as you scroll: fetched when it is about a screen away
const world = document.querySelector('.world');
if (world && 'IntersectionObserver' in window && !false /* the owner wants the page to move even with the phone's reduce-motion setting on */) {
  document.documentElement.classList.add('world-on'); // the section takes its height now; world.js takes it away again if WebGL fails
  const w = chunk(() => import('./world.js'));
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); w(); } }, { rootMargin: '150% 0px' });
  io.observe(world);
}

const well = document.querySelector('.well');
if (well) {
  const pads = chunk(() => import('./pads.js'));
  let started = false;
  const go = () => { if (!started) { started = true; pads(); } };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '100% 0px' });
    io.observe(well);
  } else go();
}

// The record plays a beat: tapping it starts the pad board's beat (the same one as below), and the record and the page pulse to it.
// On an iPhone the same tap asks once for the motion sensor, so tilting the phone moves the hero in depth.
const spin = document.querySelector('.disc .spin'), play = () => document.getElementById('play');
const label = () => { const p = play(), on = p && p.getAttribute('aria-pressed') === 'true'; spin.setAttribute('aria-pressed', String(!!on)); spin.querySelector('span').textContent = on ? spin.dataset.stop : spin.dataset.play; };
if (spin) {
  spin.addEventListener('click', () => {
    const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => {});
    import('./pads.js').then(() => { const p = play(); if (p) { p.click(); label(); } });
  });
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#play')) setTimeout(label); });
}
let pulse = 0;
onBeat((row) => { if (row > 1) return; const r = document.documentElement.classList; r.add(row ? 'snare' : 'kick'); clearTimeout(pulse); pulse = setTimeout(() => r.remove('kick', 'snare'), 130); });

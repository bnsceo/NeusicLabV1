// The landing page's script. Everything heavy is a separate chunk: the section reveals (motion.js, GSAP) right after the first paint,
// the hero's NW-16 drum machine (WebGL, three.js, GSAP) once the browser is idle (the case picture paints first), the background surface,
// and the fly-through world when it is about a screen away. None of them can hold up the first paint.

const chunk = (load) => { let tries = 0; const go = () => load().catch(() => { if (++tries < 4) setTimeout(go, 2500); }); return go; }; // a phone changing network can drop a fetch
const whenLoaded = (fn) => (document.readyState === 'complete' ? fn() : addEventListener('load', fn, { once: true }));
const idle = (fn, timeout) => () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, timeout / 5));

chunk(() => import('./motion.js'))();
if (document.querySelector('.nw16')) whenLoaded(idle(chunk(() => import('./pads.js')), 1500));
whenLoaded(idle(chunk(() => import('./bg.js')), 2500));

// the studio world you fly through as you scroll: fetched when it is about a screen away
const world = document.querySelector('.world');
if (world && 'IntersectionObserver' in window /* the owner wants the page to move even with the phone's reduce-motion setting on */) {
  document.documentElement.classList.add('world-on'); // the section takes its height now; world.js takes it away again if WebGL fails
  const w = chunk(() => import('./world.js'));
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); w(); } }, { rootMargin: '150% 0px' });
  io.observe(world);
}

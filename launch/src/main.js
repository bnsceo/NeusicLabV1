// The landing page's script: the parts of each section rise into place (motion.js); the hero's vinyl scene and the pad board (WebGL, three.js)
// are separate chunks. The scene starts once the page has loaded and the browser is idle (its poster image paints first); the pad board when
// its section is about a screen away. Neither can hold up the first paint.
import './motion.js';

const chunk = (load) => { let tries = 0; const go = () => load().catch(() => { if (++tries < 4) setTimeout(go, 2500); }); return go; }; // a phone changing network can drop a fetch

if (document.querySelector('.disc canvas')) {
  const vinyl = chunk(() => import('./vinyl.js'));
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(vinyl, { timeout: 1500 }) : setTimeout(vinyl, 300));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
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

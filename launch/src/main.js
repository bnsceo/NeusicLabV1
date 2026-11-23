// The landing page's script: the parts of each section rise into place (motion.js), and the pad board (WebGL, three.js) is a separate chunk,
// fetched when its section is about a screen away, so the first screen never waits for it.
import './motion.js';

const well = document.querySelector('.well');
if (well) {
  let tries = 0; // a phone changing network can drop the fetch: try again a few times
  const load = () => import('./pads.js').catch(() => { if (++tries < 4) setTimeout(load, 2500); });
  let started = false;
  const go = () => { if (!started) { started = true; load(); } };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '100% 0px' });
    io.observe(well);
  } else go();
}

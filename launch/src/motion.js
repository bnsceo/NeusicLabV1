// Below the hero: each part of a section rises into place once as it comes on screen, one after another (GSAP ScrollTrigger.batch).
// Loaded right after the first paint; nothing is hidden unless this script runs, and only parts still below the screen are hidden.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

// a section's heading, text, then its pictures and items: lists and groups hand over their own children so they come in one after another
const parts = (el) => (el.matches('.head, .say, .plans, .pair, .new ul, .shot, .qa') ? [...el.children].flatMap(parts) : [el]);
// headings, price cards, update items and questions already fly in through depth with the scroll (CSS animation-timeline in launch.css):
// GSAP leaves those alone where the browser does that, or the two would fight over the same element
const css = CSS.supports('animation-timeline: view()') ? 'h2, .plans > *, .new li, .faq .qa' : null;
const all = [...document.querySelectorAll('main > section:not(.hero):not(.world)')].flatMap((sec) => [...sec.children].flatMap(parts))
  .filter((el) => el.getBoundingClientRect().top > innerHeight && !(css && (el.matches(css) || el.closest(css)))); // already on screen: leave it be
gsap.set(all, { autoAlpha: 0, y: 28 });
ScrollTrigger.batch(all, {
  start: 'top 92%', once: true,
  onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.075, overwrite: true }),
});
// pictures and tall blocks change the page's height as they load: measure again
addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

// Depth: the hero's layers shift with the phone's tilt (CSS reads --mx and --my, -1..1).
const st = document.documentElement.style, c = (v) => Math.max(-1, Math.min(1, v));
const set = (x, y) => { st.setProperty('--mx', c(x).toFixed(3)); st.setProperty('--my', c(y).toFixed(3)); };
addEventListener('deviceorientation', (e) => { if (e.gamma != null) set(e.gamma / 25, (e.beta - 45) / 25); }, { passive: true });

// Below the hero: each part of a section rises into place once as it comes on screen, one after another.
// Nothing is hidden unless this script runs, and with "reduce motion" the parts only fade in.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  // a section's heading, text, then its pictures and items: lists and groups hand over their own children so they come in one after another
  const parts = (el) => (el.matches('.head, .say, .plans, .pair, .new ul, .shot, .qa') ? [...el.children].flatMap(parts) : [el]);
  document.querySelectorAll('main > section:not(.hero)').forEach((sec) => {
    [...sec.children].flatMap(parts).forEach((el, i) => {
      el.setAttribute('data-r', ''); el.style.setProperty('--d', Math.min(i % 6, 5) * 70 + 'ms'); io.observe(el);
    });
  });
  document.documentElement.classList.add('js-reveal'); if (still) document.documentElement.classList.add('fade');
}

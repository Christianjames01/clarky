/* Motion system: scroll reveals, card tilt, magnetic buttons, the sliding nav
   indicator, page transitions, scroll progress and hero scroll depth.
   Everything here is decoration on top of working markup: with reduced motion,
   or without IntersectionObserver / View Transitions, content simply appears. */
(function () {
const PJ = window.PJ = window.PJ || {};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const $ = (s, r = document) => r.querySelector(s);

/* Scroll reveals: [data-rv] fades and rises once it enters the viewport */
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 })
  : null;
function refresh(root = document) {
  root.querySelectorAll('[data-rv]:not(.in)').forEach(el => (io && !calm.matches ? io.observe(el) : el.classList.add('in')));
}

/* Nav indicator: a pill that slides to the active (or hovered) link */
function nav(target) {
  const n = $('.nav'), bar = $('#ind');
  if (!n || !bar) return;
  const a = target || n.querySelector('a[aria-current]');
  if (!a || !a.offsetWidth) { bar.style.opacity = 0; return; }
  bar.style.opacity = 1;
  bar.style.width = a.offsetWidth + 'px';
  bar.style.transform = `translate(${a.offsetLeft}px,-50%)`;
}
document.addEventListener('mouseover', e => { const a = e.target.closest && e.target.closest('.nav a'); if (a) nav(a); });
document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('.nav') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.nav'))) nav(); });
addEventListener('resize', () => nav());
if (document.fonts) document.fonts.ready.then(() => nav());

/* Page transitions: View Transitions where supported, a short fade otherwise */
function swap(render) {
  if (calm.matches || document.hidden) return render();
  if (document.startViewTransition) {
    // Never let navigation wait on the animation: if the browser hasn't run the update yet, run it ourselves.
    let done = false; const run = () => { if (!done) { done = true; render(); } };
    try { document.startViewTransition(run); } catch (e) { run(); }
    setTimeout(run, 350);
    return;
  }
  render();
  const app = $('#app'); app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
}

/* Pointer effects (fine pointers only): tilt, glare, magnetic buttons, hero spotlight */
let raf = 0, ev = null, tilted = null, magged = null;
function resetTilt(el) { if (!el) return; el.classList.remove('tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); }
function tick() {
  raf = 0; const e = ev; if (!e || !e.target.closest) return;
  const t = e.target.closest('.tilt');
  if (tilted && tilted !== t) resetTilt(tilted);
  tilted = t;
  if (t) {
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    t.classList.add('tilting');
    t.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
    t.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
    t.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
    t.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  }
  const m = e.target.closest('.mag');
  if (magged && magged !== m) magged.style.translate = '';
  magged = m;
  if (m) { const r = m.getBoundingClientRect(); m.style.translate = `${(((e.clientX - r.left) / r.width) - 0.5) * 8}px ${(((e.clientY - r.top) / r.height) - 0.5) * 6}px`; }
  const h = e.target.closest('.hero');
  if (h) { const r = h.getBoundingClientRect(); h.style.setProperty('--mx', (e.clientX - r.left) + 'px'); h.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
}
document.addEventListener('pointermove', e => { if (!fine.matches || calm.matches) return; ev = e; if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
document.addEventListener('pointerleave', () => { resetTilt(tilted); tilted = null; if (magged) magged.style.translate = ''; magged = null; });

/* Scroll: progress bar, header state, hero depth (--hs from 0 to 1 as the hero scrolls away) */
let sraf = 0;
function onScroll() {
  sraf = 0;
  const de = document.documentElement, max = de.scrollHeight - innerHeight;
  const bar = $('#progress'); if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  const hd = $('.hd'); if (hd) hd.classList.toggle('scrolled', scrollY > 8);
  const hero = $('.hero');
  if (hero && !calm.matches) hero.style.setProperty('--hs', Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 1))).toFixed(3));
}
addEventListener('scroll', () => { if (!sraf) sraf = requestAnimationFrame(onScroll); }, { passive: true });
addEventListener('resize', onScroll);

PJ.motion = { refresh, nav, swap, scroll: onScroll };
})();

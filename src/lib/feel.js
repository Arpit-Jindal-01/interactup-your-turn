import { calm } from './sfx.js';
/**
 * Two things that make a mouse feel physical, for the whole site:
 * [data-magnet] buttons lean towards the pointer, and [data-cursor="Play"]
 * elements hang a small speech bubble on it that says what a click will do.
 */
export function startFeel() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || calm()) return () => {};
  const tip = Object.assign(document.createElement('div'), { className: 'cursor' });
  tip.setAttribute('aria-hidden', 'true');
  document.body.append(tip);
  let raf = 0, e, label = null;
  const frame = () => {
    raf = 0;
    const next = e.target.closest?.('[data-cursor]')?.dataset.cursor || null;
    if (next !== label) { label = next; if (next) tip.textContent = next; tip.classList.toggle('on', !!next); }
    tip.style.translate = `${e.clientX}px ${e.clientY}px`;
    for (const el of document.querySelectorAll('[data-magnet]')) {
      const r = el.getBoundingClientRect(), [mx, my] = el.pull || [0, 0];
      const dx = e.clientX - (r.left - mx + r.width / 2), dy = e.clientY - (r.top - my + r.height / 2);
      const near = Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40;
      if (!near && !el.pull) continue;
      el.pull = near ? [dx * 0.22, dy * 0.32] : null;
      el.style.translate = near ? `${el.pull[0]}px ${el.pull[1]}px` : '';
    }
  };
  const move = (x) => { if (x.pointerType !== 'mouse') return; e = x; raf ||= requestAnimationFrame(frame); };
  const gone = () => { label = null; tip.classList.remove('on'); };
  addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', gone);
  return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', gone); cancelAnimationFrame(raf); tip.remove(); };
}

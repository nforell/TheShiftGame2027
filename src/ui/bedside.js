/* Optional direct manipulation. A drop invokes the same button as a tap or key.
   State belongs to this interaction only. A redraw invalidates a pending drop. */
import { R, rigV, sysL, esc, E } from './ctx.js';

const zones = [
  ['neuro', 'Neuro', 'left', 21],
  ['resp', 'Breathing', 'right', 50],
  ['cardiac', 'Heart', 'left', 61],
  ['gi', 'Abdomen', 'right', 81],
];

export function examMap(d, P, systems) {
  const points = zones.map(([id, short, side, row]) => {
    const [, name, cost] = systems.find(x => x[0] === id);
    const label = sysL(id, name);
    const last = P.assessAt[id];
    const text = last == null ? '' : ' · Last checked ' + E.clock(last);
    return `<button type="button" class="exam-point ${side}" style="--row:${row}%"
      data-act="examine" data-id="${id}" data-drop aria-pressed="false" aria-label="${esc(label)}, ${cost} min${text}">
      <b>${short}</b><small>${cost} min${last != null ? ' ✓' : ''}</small></button>`;
  }).join('');
  return `<section class="exam" aria-label="Focused assessment of ${esc(d.name)}" data-field>
    <div class="exam-head"><span class="handle" data-handle aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>
      </svg></span><span><b>Examine ${esc(d.short)}</b><small>Drag the lens or tap a label to preview.</small></span></div>
    <div class="exam-field">
      ${R.bust(d.id,rigV(d.id),'exam-body','-110 -112 220 340')}
      <svg class="exam-lines" viewBox="0 0 320 250" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 52H105L160 62 M320 125H220L181 153 M0 153H111L150 166 M320 203H203L162 197"/>
        <circle cx="160" cy="62" r="4"/><circle cx="181" cy="153" r="4"/><circle cx="150" cy="166" r="4"/><circle cx="162" cy="197" r="4"/>
      </svg>${points}
    </div>
    <div class="exam-choice" aria-live="polite"></div>
  </section>`;
}

export function previewExam(el, systems) {
  const area = el.closest('.exam');
  const [id, name, cost] = systems.find(x => x[0] === el.dataset.id);
  area.querySelectorAll('[data-drop]').forEach(b => b.setAttribute('aria-pressed', b === el ? 'true' : 'false'));
  const output = area.querySelector('.exam-choice');
  output.innerHTML = `<button type="button" class="btn btn-primary" data-act="assess" data-sys="${id}">Check ${esc(sysL(id,name))} · ${cost} min</button>`;
  output.querySelector('button').focus({preventScroll:true});
  if (output.getBoundingClientRect().bottom > innerHeight) output.scrollIntoView({block:'nearest'});
}

export function installDrag() {
  document.addEventListener('click', event => {
    const dot = event.target.closest('.exam-lines circle');
    if (!dot) return;
    const field = dot.closest('.exam');
    const index = [...field.querySelectorAll('.exam-lines circle')].indexOf(dot);
    field.querySelectorAll('[data-drop]')[index]?.click();
  });
  document.addEventListener('pointerdown', e => {
    const handle = e.target.closest('[data-handle]');
    if (!handle || !e.isPrimary || e.button !== 0) return;
    const field = handle.closest('[data-field]');
    let target = null;
    const controller = new AbortController(), opt = { signal:controller.signal };
    handle.setPointerCapture(e.pointerId);
    const move = event => {
      if (event.pointerId !== e.pointerId) return;
      if (!field.isConnected) return cancel();
      const x = event.clientX, y = event.clientY;
      handle.style.transform = `translate(${x-e.clientX}px,${y-e.clientY}px) scale(1.08)`;
      let hit = document.elementsFromPoint(x,y).find(n => n.matches('[data-drop]') && field.contains(n));
      // The leader dots and their labels both accept the lens.
      if (!hit && field.matches('.exam')) {
        const dots = [...field.querySelectorAll('.exam-lines circle')];
        const index = dots.findIndex(dot => {
          const r = dot.getBoundingClientRect();
          return Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2) <= 17;
        });
        if (index >= 0) hit = field.querySelectorAll('[data-drop]')[index];
      }
      if (target !== hit) {
        target?.classList.remove('aimed');
        target = hit;
        target?.classList.add('aimed');
      }
    };
    const cancel = () => {
      controller.abort();
      handle.style.transform = '';
      target?.classList.remove('aimed');
      if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
    };
    window.addEventListener('pointermove',move,opt);
    window.addEventListener('pointerup',event => {
      if (event.pointerId !== e.pointerId) return;
      move(event); cancel();
      if (target?.isConnected && field.isConnected && !field.closest('[inert]')) target.click();
    },opt);
    window.addEventListener('pointercancel',cancel,opt);
    window.addEventListener('blur',cancel,opt);
    handle.addEventListener('lostpointercapture',cancel,opt);
  });
}

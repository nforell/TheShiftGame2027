import { G, C, STY, esc, cna } from './ctx.js';

// Save only observed outcomes. Replays retain their original clinical state.
export function recordContinuity(debrief) {
  const history = G.prof.continuity || (G.prof.continuity = { shifts: 0, patients: {} });
  history.shifts++;
  history.team = history.team || {};
  const aide = cna();
  const teammate = history.team[C().cna] || { name: aide.name, shifts: 0, tasks: 0 };
  teammate.shifts++;
  teammate.tasks += G.s.deleg.filter(x => x.done && !x.dropped).length;
  history.team[C().cna] = teammate;
  history.lastCase = G.s.caseId;
  history.lastScore = debrief.overall;
  for (const outcome of debrief.outcomes) {
    const patient = C().patients.find(p => p.id === outcome.id);
    const state = G.s.p[outcome.id];
    const key = G.s.caseId + '/' + outcome.id;
    const prior = history.patients[key];
    const story = STY && STY.epilogue(G.s, C(), patient, state, outcome.tone);
    history.patients[key] = {
      name: patient.name, visits: (prior?.visits || 0) + 1,
      title: outcome.title, text: outcome.text, story: story?.text || '',
      at: Date.now(), tone: outcome.tone,
    };
  }
}
export function continuityHome() {
  const h = G.prof.continuity;
  if (!h?.shifts) return '';
  const patients = Object.entries(h.patients).map(([key,p]) => ({...p, caseId:key.split('/')[0]})).sort((a,b) => b.at-a.at);
  const chapter = h.shifts < 3 ? 'Finding your feet' : h.shifts < 7 ? 'Part of the team' : 'A familiar face';
  const next = h.shifts < 3 ? 3 : h.shifts < 7 ? 7 : Math.ceil((h.shifts+1)/5)*5;
  return `<section class="h2-sec continuity"><h2>Your life on the ward</h2>
    <p><strong>${chapter}</strong> · ${h.shifts} completed shifts</p>
    <progress value="${h.shifts}" max="${next}" aria-label="Completed shifts toward your next chapter"></progress>
    <p>${h.shifts < 3 ? 'Your first few shifts are about getting to know the unit.' : h.shifts < 7 ? 'The faces and routines are becoming familiar.' : 'You have a growing history of care to look back on.'}</p>
    <details><summary>Your team</summary>${Object.values(h.team || {}).map(t => `<article><b>${esc(t.name)}</b><p>${t.shifts} shifts together · ${t.tasks} delegated tasks completed</p><small>${t.tasks >= 5 ? 'An established working partnership' : 'Getting used to working together'}</small></article>`).join('')}</details>
    <details><summary>People you cared for</summary><p class="muted">From your latest completed attempts. Replaying a shift starts its original scenario.</p>
    ${patients.map(p => `<article><b>${esc(p.name)}</b><small>${p.visits} completed ${p.visits===1?'shift':'shifts'} together</small><p>${esc(p.title)}</p><p>${esc(p.story || p.text)}</p><button class="btn" data-act="pick-case" data-id="${esc(p.caseId)}">Revisit this shift</button></article>`).join('')}</details>
  </section>`;
}
export function continuityRoom(pid) {
  const p = G.prof.continuity?.patients?.[G.s.caseId+'/'+pid];
  if (!p) return '';
  return `<details class="continuity recall"><summary>You have cared for ${esc(p.name)} before</summary><p>In your previous attempt — ${esc(p.title)}</p><p>${esc(p.story || p.text)}</p><small>This shift begins with a fresh clinical scenario. Assess their current condition.</small></details>`;
}

// A single quiet social message per shift, held until urgent inbox work clears.
export function wardMoment(api) {
  if (G.s.ended || G.s.wardMoment || G.s.t < 40 || G.s.inbox.some(m => m.urgent && !m.read)) return;
  G.s.wardMoment = true;
  const team = G.prof.continuity?.team?.[C().cna];
  const lines = [
    'Someone brought oranges for the break room. I saved you one. Grab it when you have a minute.',
    'The coffee machine is working again. Small victories. I am heading back to the floor.',
    'There is a thank-you card on the staff noticeboard. They remembered the whole team.'
  ];
  const index = ((G.prof.continuity?.shifts || 0) + G.s.caseId.length) % lines.length;
  api.msg({ from: C().cna, text: (team?.shifts >= 2 ? 'Good to be working with you again. ' : '') + lines[index], urgent: false, social: true, replies: [{ label: 'Thanks for thinking of me.', act: 'ward-thanks' }, { label: 'Catch you when things settle down.', act: 'ward-later' }] });
}

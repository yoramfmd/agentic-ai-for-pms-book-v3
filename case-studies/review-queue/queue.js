/* Who reviews the queue? All numbers are invented. Everything runs in the browser. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const inputs = ['vol', 'rate', 'staff', 'mins'];
  const presets = [[80, 25, 2, 90], [160, 35, 3, 90], [80, 25, 1, 90]];
  const choices = [...document.querySelectorAll('[data-s]')];
  const put = (id, t) => el(id).textContent = t;
  const count = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  let memo = '';

  function refresh() {
    const vals = inputs.map(k => Number(el(k).value));
    const [n, p, r, m] = vals;
    const d = Math.round(n * p / 100), u = n - d, t = 6 * d + 2 * u, a = r * m;
    inputs.forEach((k, i) => put(k + 'N', vals[i] + (i === 1 ? '%' : '')));
    choices.forEach((b, j) => b.setAttribute('aria-pressed', presets[j].every((e, i) => vals[i] === e)));

    // Disputes are triaged first. Routine drafts are approved only once every dispute is triaged.
    const x = Math.min(d, Math.floor(a / 6));
    const y = x === d ? Math.min(u, Math.floor((a - x * 6) / 2)) : 0;
    const b = n - x - y, short = Math.max(0, t - a), need = Math.ceil(short / m), left = d - x;

    put('headline', b ? count(b, 'invoice') + (b === 1 ? ' still needs review.' : ' still need review.') : 'All ' + n + ' invoices fit this shift.');
    put('math', 'The team has ' + a + ' minutes for ' + t + ' minutes of work. ' + (short ? 'The gap is ' + count(short, 'minute') + '.' : count(a - t, 'minute') + ' of spare capacity.'));
    ['tri', 'app', 'wait'].forEach((s, i) => {
      const z = [x, y, b][i];
      el(s).style.width = (z / n * 100) + '%';
      put('n' + s, z);
    });
    el('chart').setAttribute('aria-label', x + ' disputes triaged, ' + y + ' drafts approved, ' + b + ' waiting');
    put('what', left
      ? count(left, 'dispute') + (left === 1 ? ' still needs' : ' still need') + ' triage. Keep all ' + u + ' routine drafts on hold until the disputes are triaged.'
      : (d ? 'All ' + d + ' disputes remain on hold for investigation. ' : 'No disputes this shift. ') + (b ? 'The remaining ' + count(b, 'draft') + (b === 1 ? ' needs' : ' need') + ' approval.' : 'All routine drafts have approval.'));
    put('recommend', short ? 'To finish today, add ' + count(need, 'reviewer') + ' for the same shift.' : 'Keep the current staffing for this volume.');
    put('advice', left
      ? 'Escalate the uncovered disputes to the collections lead now. Never send a reminder just because review time ran out.'
      : short
        ? 'If coverage is unavailable, tell the team which drafts will wait. Keep approval in place.'
        : 'Check whether the agent missed complaints. A cleared queue tells you how fast people worked.');
    const delta = Math.max(0, t + 4 * Math.min(10, u) - a);
    put('sensitivity', u >= 10
      ? 'If 10 routine invoices become disputes, the team will need ' + count(delta, 'extra minute') + ' beyond this shift.'
      : 'Each additional dispute in place of a routine invoice adds four minutes.');

    const pick = document.querySelector('input[name=call]:checked').value;
    let action = pick === 'cover'
      ? (need ? 'Request ' + count(need, 'extra reviewer') + ' for ' + m + ' minutes each. Hold unattended cases until coverage is confirmed.' : 'No extra shift required. Confirm that the queue cleared.')
      : pick === 'hold'
        ? (b ? 'Keep ' + b + ' items on hold. Assign an owner for ' + left + ' untriaged disputes and ' + (u - y) + ' pending approvals before handoff.' : 'Use existing coverage. Sample approved drafts for missed complaints.')
        : ('Trial a one-minute routine review on copies in a sandbox. With that timing, ' + Math.max(0, t - u - a) + ' minutes would still be uncovered. Compare missed complaints before changing the live process.');
    if (pick === 'hold' && b && !left) action = 'Hold the ' + count(b, 'unapproved draft') + '. Name the next reviewer and agree a follow-up time before handoff.';
    put('record', action);

    memo = [
      'Who reviews the queue?',
      'Fictional Ostermill exercise | Yoram Friedman, MD',
      '',
      n + ' invoices, ' + d + ' disputes, ' + r + ' reviewers with ' + m + ' minutes each.',
      el('math').textContent,
      el('chart').getAttribute('aria-label') + '.',
      el('what').textContent,
      '',
      'Decision',
      action,
      'The collections lead owns the decision. Every send still requires human approval.',
      'Revisit staffing after the next shift using observed review times, missed complaints and overdue cases.',
      '',
      'Assumptions: all requests arrive together, pooled minutes, perfect routing, 6 minutes for dispute triage and 2 minutes for routine approval. No real invoices or delivery.',
      'https://agenticaiproductmanagement.com/case-studies/review-queue/'
    ].join('\n');
  }

  function preset(i) {
    inputs.forEach((k, j) => el(k).value = presets[i][j]);
    refresh();
  }

  document.querySelectorAll('.q input').forEach(v => v.addEventListener('input', refresh));
  choices.forEach(b => b.onclick = () => preset(+b.dataset.s));
  el('reset').onclick = () => {
    document.querySelector('input[name=call][value=hold]').checked = true;
    preset(0);
  };
  el('save').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([memo], {type: 'text/plain'}));
    a.download = 'Review-decision.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  refresh();
})();

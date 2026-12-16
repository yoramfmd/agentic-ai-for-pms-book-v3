// Without JavaScript each scenario remains a readable exercise with a disclosure.
(() => {
  const scenarios = [...document.querySelectorAll('.scenario')];
  const variants = document.querySelector('.variants');
  const response = document.getElementById('response');
  const next = document.getElementById('next');
  const prompts = ['Ship once', 'Hold for review', 'Check the order'];
  const decisions = scenarios.map(s => s.querySelector('details p'));
  const feedback = [
    ['','Which part of the policy still needs a person?','The order record already shows no previous replacement.'],
    ['The loss report is no longer the only evidence.','','The conflict is between two carrier events. An order lookup alone cannot resolve it.'],
    ['The first request may have succeeded.','A hold prevents a duplicate. First see whether the warehouse has already accepted the order.','']
  ];
  const selected = new Map();
  let active = 0;
  function explain(i, action) {
    const text = feedback[i][action];
    response.replaceChildren();
    if (text) response.append(text + ' ');
    response.append(decisions[i].cloneNode(true));
    next.hidden = false;
    next.textContent = i === scenarios.length - 1 ? 'Start again ↺' : 'Next case →';
  }
  function show(i) {
    active = i;
    scenarios.forEach((s, n) => {
      s.hidden = n !== i;
      variants.children[n].setAttribute('aria-pressed', String(n === i));
    });
    response.replaceChildren();
    next.hidden = true;
    if (selected.has(i)) explain(i, selected.get(i));
  }
  scenarios.forEach((scenario, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = (i + 1) + '. ' + scenario.dataset.name;
    tab.addEventListener('click', () => show(i));
    variants.append(tab);
    const choices = scenario.querySelector('.choices');
    prompts.forEach((prompt, j) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = prompt;
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click', () => {
        const firstVisit = !selected.has(i);
        selected.set(i, j);
        for (const item of choices.children) item.setAttribute('aria-pressed', String(item === button));
        explain(i, j);
        if (firstVisit && window.umami?.track) window.umami.track('guide-case', {scenario:i+1});
      });
      choices.append(button);
    });
    choices.hidden = false;
    scenario.querySelector('h3').hidden = true;
    scenario.querySelector('details').hidden = true;
  });
  next.addEventListener('click', () => {
    const i = (active + 1) % scenarios.length;
    if (!i) {
      selected.clear();
      document.querySelectorAll('.choices button').forEach(b => b.setAttribute('aria-pressed','false'));
    }
    show(i);
    variants.children[i].focus();
  });
  document.getElementById('variants').hidden = false;
  show(0);
})();

// A visitor can read the case without calling a model or opening a workspace.
(() => {
  'use strict';
  const chapters = Array.from(document.querySelectorAll('[data-story]'));
  const combined = chapters.length > 1;
  const views = new Map();
  function scrollToChapter(section) {
    const top = section.getBoundingClientRect().top + window.scrollY;
    const header = document.querySelector('body > header');
    const inset = header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
    window.scrollTo({ top: top - inset, behavior: 'instant' });
  }
  function showChapter(section, end = false, focus = true) {
    if (combined) {
      for (const item of chapters) item.hidden = item !== section;
      document.body.dataset.product = section.dataset.story;
    }
    views.get(section).select(end ? Infinity : 0);
    if (focus) {
      section.querySelector('h2').focus({ preventScroll: true });
      scrollToChapter(section);
    }
  }

  for (const section of chapters) {
    const find = (selector) => section.querySelector(selector);
    const list = (selector) => Array.from(section.querySelectorAll(selector));
    const bars = list('[data-go]');
    const panels = list('[data-n]');
    const next = find('.ds-forward');
    const previous = find('.ds-back');
    let step = 0;
    function select(index) {
      step = Math.min(bars.length - 1, Math.max(0, index));
      // Hidden panels keep their grid cell, reserving the space of the longest passage.
      panels.forEach((panel) => {
        panel.inert = Number(panel.dataset.n) !== step;
        if (panel.inert) panel.setAttribute('aria-hidden', 'true');
        else panel.removeAttribute('aria-hidden');
      });
      bars.forEach((bar, i) => {
        bar.classList.toggle('ds-filled', i <= step);
        if (i === step) bar.setAttribute('aria-current', 'step');
        else bar.removeAttribute('aria-current');
      });
      find('.ds-count').textContent = step + 1 + ' of ' + bars.length;
      const label = bars[step].getAttribute('aria-label').replace(/^Step \d+\. /, '');
      find('.ds-section').textContent = label;
      const first = section.dataset.story === 'idea' && step === 0;
      if (first && document.activeElement === previous) next.focus({ preventScroll: true });
      previous.disabled = first;
      previous.setAttribute('aria-label', step === 0 && !first ? 'Previous chapter' : 'Previous step');
      find('.ds-sr[role="status"]').textContent =
        step + 1 + ' of ' + bars.length + '. ' + label + '. ' + find('.ds-copy:not([inert]) h3').textContent;
    }
    function move(index) {
      if (index < 0 || index >= bars.length) {
        if (index < 0 && previous.disabled) return;
        const target = find(index < 0 ? '[data-previous]' : '[data-next]');
        if (!target) return;
        if (!combined) {
          window.location.assign(target.href);
          return;
        }
        const chapter = chapters.find((item) => '#' + item.id === target.hash);
        if (chapter) {
          history.pushState(null, '', target.hash);
          showChapter(chapter, index < 0);
        }
        return;
      }
      select(index);
      if (matchMedia('(max-width:850px)').matches && find('.ds-stage').getBoundingClientRect().top < 0)
        scrollToChapter(find('.ds-work'));
    }
    views.set(section, { select });
    select(0);
    section.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button || button.disabled) return;
      if (button === next) return move(step + 1);
      if (button === previous) return move(step - 1);
      const { go, room, open, email, word } = button.dataset;
      if (go != null) return move(Number(go));
      if (room != null) {
        move(Number(room));
        find('.ds-panel:not([inert]) .ds-rtline .on').focus({ preventScroll: true });
        return;
      }
      if (open) {
        const dialog = find('[data-dialog="' + open + '"]');
        dialog.showModal();
        dialog.scrollTop = 0;
        return;
      }
      if (button.hasAttribute('data-dismiss')) return button.closest('dialog').close();
      if (email || word) {
        const choice = email ? 'email' : 'word';
        const result = email ? 'version' : 'variation';
        for (const option of list('button[data-' + choice + ']'))
          option.setAttribute('aria-pressed', String(button === option));
        for (const value of list('[data-' + result + ']'))
          value.setAttribute('aria-hidden', String(value.dataset[result] !== button.dataset[choice]));
      }
    });
    section.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || e.target.closest('dialog,.ds-testpick'))
        return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const inPanel = !!e.target.closest('.ds-panel');
        move(step + (e.key === 'ArrowLeft' ? -1 : 1));
        if (inPanel && !section.hidden) next.focus({ preventScroll: true });
      }
    });
    for (const dialog of list('dialog'))
      dialog.addEventListener('click', (e) => {
        const rect = dialog.getBoundingClientRect();
        if (
          e.target === dialog &&
          (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
        )
          dialog.close();
      });
  }
  function followFragment(focus) {
    const target = chapters.find((item) => '#' + item.id === location.hash);
    if (target) showChapter(target, false, focus);
    else if (combined) showChapter(chapters[0], false, false);
  }
  // Re-entering the same chapter from a header or a closing link restarts it.
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = chapters.find((item) => '#' + item.id === anchor.hash);
    if (!target) return;
    e.preventDefault();
    if (location.hash !== anchor.hash) history.pushState(null, '', anchor.hash);
    showChapter(target);
  });
  followFragment(false);
  window.addEventListener('hashchange', () => followFragment(true));
})();

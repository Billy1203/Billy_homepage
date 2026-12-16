(function () {
  'use strict';
  const root = document.documentElement;
  const panel = document.querySelector('.studio-clocks');
  const summary = panel.querySelector('summary');
  const time = summary.querySelector('time');
  const choices = Array.from(panel.querySelectorAll('button[data-city]'));
  const view = document.querySelector('.studio-window');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let revision = 0;

  // Keep the previous view until its replacement has decoded, even on rapid taps.
  async function paint(animate) {
    const request = ++revision;
    const city = root.dataset.city;
    const night = root.dataset.theme === 'dark';
    let next;
    if (city !== choices[0].dataset.city) {
      next = new Image();
      next.alt = '';
      next.dataset.view = city;
      next.src = view.dataset.base + city + (night ? '-night.webp' : '-day.webp');
      try {
        await next.decode();
      } catch {
        if (request === revision) select(choices[0], false);
        return;
      }
      if (request !== revision) return;
    }
    const previous = Array.from(view.children);
    if (next) view.append(next);
    if (animate && !reduced.matches && view.animate) {
      // Shenzhen is already in the base drawing. Fade out even a half-visible view
      // from its current opacity when the user changes their mind mid-transition.
      const targets = next ? [next] : previous;
      await Promise.all(targets.map(image => {
        const opacity = next ? [0, 1] : [Number(getComputedStyle(image).opacity), 0];
        return image.animate({ opacity }, { duration: 420, easing: 'ease-in-out' }).finished;
      }));
    }
    previous.forEach(image => image.remove());
  }

  function select(button, animate) {
    if (animate && button.dataset.city === root.dataset.city) return;
    const source = button.querySelector('time');
    summary.querySelector('.i18n-switch').replaceWith(button.querySelector('.i18n-switch').cloneNode(true));
    time.dataset.zone = source.dataset.zone;
    time.textContent = source.textContent;
    time.dateTime = source.dateTime;
    root.dataset.city = button.dataset.city;
    choices.forEach(choice => choice.setAttribute('aria-pressed', choice === button));
    paint(animate);
  }

  function restore() {
    let saved;
    try { saved = localStorage.getItem('studio-city'); } catch { saved = root.dataset.city; }
    select(choices.find(choice => choice.dataset.city === saved) || choices[0], false);
  }
  choices.forEach(button => button.addEventListener('click', () => {
    select(button, true);
    try { localStorage.setItem('studio-city', button.dataset.city); } catch { /* Session only. */ }
    panel.open = false;
    summary.focus({ preventScroll: true });
  }));
  panel.addEventListener('keydown', event => {
    const index = choices.indexOf(event.target);
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = choices.length - 1;
    else if (event.key === 'ArrowDown') next = (index + 1) % choices.length;
    else if (event.key === 'ArrowUp') next = (Math.max(index, 0) + choices.length - 1) % choices.length;
    else return;
    event.preventDefault();
    panel.open = true;
    choices[next].focus({ preventScroll: true });
  });
  restore();
  // The lamp, the header and system appearance all update the same theme.
  new MutationObserver(() => paint(false)).observe(root, {
    attributes: true, attributeFilter: ['data-theme']
  });
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  window.addEventListener('storage', event => {
    if (event.key === 'studio-city' || event.key === null) restore();
  });
})();

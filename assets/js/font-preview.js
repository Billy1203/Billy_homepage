(function () {
  'use strict';
  const panel = document.getElementById('reading-panel');
  if (!panel) return;
  const triggers = document.querySelectorAll('[data-reading-toggle]');
  const options = panel.querySelectorAll('input[type="radio"]');
  const root = document.documentElement;
  const attributes = {
    'font-preset': 'data-reading-font',
    'reading-size': 'data-reading-size',
    'reading-density': 'data-reading-leading'
  };
  let opener;

  // Keep the fixed panel outside the footer's animation and stacking context.
  document.body.appendChild(panel);
  function syncOptions() {
    options.forEach(option => {
      const value = root.getAttribute(attributes[option.name]);
      option.checked = value ? option.value === value : option.defaultChecked;
    });
  }
  function apply(option) {
    const { name, value, defaultChecked } = option;
    if (defaultChecked) root.removeAttribute(attributes[name]);
    else root.setAttribute(attributes[name], value);
    try {
      if (defaultChecked) localStorage.removeItem(name);
      else localStorage.setItem(name, value);
    } catch (error) { /* The current page still reflects the selection. */ }
  }
  panel.addEventListener('change', event => {
    if (event.target.type === 'radio') apply(event.target);
  });
  panel.querySelector('[data-reading-reset]').addEventListener('click', () => {
    options.forEach(option => { if (option.defaultChecked) apply(option); });
    syncOptions();
  });

  function close(restoreFocus) {
    panel.hidden = true;
    triggers.forEach(trigger => trigger.setAttribute('aria-expanded', 'false'));
    if (restoreFocus && opener) opener.focus({preventScroll: true});
  }
  triggers.forEach(trigger => trigger.addEventListener('click', () => {
    if (!panel.hidden && opener === trigger) return close(false);
    opener = trigger;
    panel.classList.toggle('from-footer', !!trigger.closest('footer'));
    panel.hidden = false;
    triggers.forEach(button => button.setAttribute('aria-expanded', 'true'));
    panel.querySelector('input:checked').focus({preventScroll: true});
  }));
  panel.querySelector('[data-reading-close]').addEventListener('click', () => close(true));
  function outside(event) {
    if (!panel.hidden && !panel.contains(event.target) && !event.target.closest('[data-reading-toggle]')) close(false);
  }
  document.addEventListener('click', outside, true);
  document.addEventListener('focusin', outside);
  document.addEventListener('keydown', event => {
    if (!panel.hidden && event.key === 'Escape') close(true);
  });
  window.addEventListener('pagehide', () => close(false));
  window.addEventListener('pageshow', syncOptions);
  syncOptions();
})();

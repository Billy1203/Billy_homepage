(function () {
  const archive = document.querySelector('[data-archive]');
  const back = document.querySelector('.article-back');
  // Preserve the source list without carrying search terms in shared article URLs.
  if (back && document.referrer) {
    const source = new URL(document.referrer);
    if (source.origin === location.origin && source.pathname === back.pathname) {
      back.search = source.search;
      back.hash = back.dataset.sourceId;
    }
  }
  if (!archive) return;
  const input = archive.querySelector('input[type="search"]');
  if (!input) return;

  const bar = archive.querySelector('[data-plog-filters]');
  const filters = Array.from(archive.querySelectorAll('[data-plog-filter]'));
  const groups = Array.from(archive.querySelectorAll('[data-result-group]'));
  const empty = archive.querySelector('[data-empty]');
  const live = archive.querySelector('[data-result-count]');
  const normalize = text => text.normalize('NFKC').toLowerCase().trim();
  const entries = Array.from(archive.querySelectorAll('[data-entry]'), row => ({
    row, type: row.dataset.plogType,
    text: normalize((row.dataset.year || '') + ' ' + row.textContent)
  }));
  const url = new URL(location.href);
  input.value = url.searchParams.get('q') || '';
  const chosen = new Set();
  for (const filter of filters) {
    const key = filter.dataset.plogFilter;
    const count = entries.filter(entry => entry.type === key).length;
    filter.hidden = !count;
    filter.querySelector('small').textContent = count;
    if (count && url.searchParams.getAll('type').includes(key)) chosen.add(key);
  }

  function showResults(updateUrl) {
    const words = normalize(input.value).split(/\s+/);
    let total = 0;
    for (const entry of entries) {
      entry.row.hidden = (chosen.size > 0 && !chosen.has(entry.type)) ||
        !words.every(word => entry.text.includes(word));
      if (!entry.row.hidden) total++;
    }
    for (const group of groups) {
      const count = group.querySelectorAll('[data-entry]:not([hidden])').length;
      group.hidden = !count;
      const badge = group.querySelector('[data-group-count]');
      if (badge) badge.textContent = count;
    }
    for (const jump of archive.querySelectorAll('[data-jump]')) {
      jump.hidden = document.getElementById(jump.hash.slice(1)).hidden;
    }
    if (bar) {
      bar.querySelector('[data-plog-all]').setAttribute('aria-pressed', chosen.size === 0);
      for (const button of filters) button.setAttribute('aria-pressed', chosen.has(button.dataset.plogFilter));
    }
    empty.hidden = total !== 0;
    live.textContent = document.documentElement.lang.startsWith('zh') ? '共 ' + total + ' 条' :
      total + (total === 1 ? ' result' : ' results');
    if (updateUrl) {
      url.hash = '';
      if (input.value.trim()) url.searchParams.set('q', input.value.trim());
      else url.searchParams.delete('q');
      url.searchParams.delete('type');
      for (const key of chosen) url.searchParams.append('type', key);
      history.replaceState(history.state, '', url);
    }
  }

  if (bar) {
    bar.hidden = false;
    bar.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const key = button.dataset.plogFilter;
      if (!key) chosen.clear();
      else if (chosen.has(key)) chosen.delete(key);
      else chosen.add(key);
      showResults(true);
    });
  }
  archive.querySelector('.archive-search').hidden = false;
  input.addEventListener('input', event => { if (!event.isComposing) showResults(true); });
  input.addEventListener('compositionend', () => showResults(true));
  archive.querySelector('[data-clear]').addEventListener('click', () => {
    input.value = '';
    chosen.clear();
    showResults(true);
    input.focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest('input, textarea, select, [contenteditable], .reading-panel')) return;
    event.preventDefault();
    input.focus();
  });
  window.addEventListener('site-language-change', () => showResults(false));
  showResults(false);
})();

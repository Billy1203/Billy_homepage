(function () {
  const nav = document.querySelector('.article-contents');
  if (!nav) return;

  const list = nav.querySelector('ol');
  const header = document.querySelector('.site-header');
  let sections = [];
  let current;

  function markSection() {
    if (nav.hidden) return;
    const marker = header.getBoundingClientRect().bottom + 50;
    let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      const target = sections.findIndex(section => section.matches(':target') && section.getBoundingClientRect().top > 0);
      index = target >= 0 ? target : sections.length - 1;
    }
    const link = list.children[index]?.firstElementChild;
    if (current === link) return;
    current?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'location');
    current = link;
  }

  function buildContents() {
    sections = Array.from(document.querySelectorAll('.article-body .page__content :is(h2, h3)'))
      .filter(section => section.getClientRects().length && section.innerText.trim());
    nav.hidden = sections.length < 3;
    if (nav.hidden) return;
    list.replaceChildren();
    sections.forEach((section, index) => {
      if (!section.id) section.id = 'section-' + (index + 1);
      const link = document.createElement('a');
      link.href = '#' + section.id;
      link.textContent = section.innerText.trim();
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    });
    markSection();
  }

  function init() {
    buildContents();
    // A shared fragment may point to a heading that had no ID during HTML parsing.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && sections.includes(target)) {
      if (document.readyState === 'complete') target.scrollIntoView();
      else window.addEventListener('load', () => target.scrollIntoView(), { once: true });
    }
  }

  init();
  window.addEventListener('site-language-change', buildContents);
  window.addEventListener('scroll', markSection, { passive: true });
  window.addEventListener('resize', markSection);
  window.addEventListener('hashchange', markSection);
})();

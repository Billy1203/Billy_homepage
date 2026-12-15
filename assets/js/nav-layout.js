(function () {
  const menu = document.querySelector('.site-menu');
  if (!menu) return;
  function closeOutside(event) {
    if (!menu.contains(event.target)) menu.open = false;
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  window.addEventListener('pagehide', function () { menu.open = false; });
})();

(function () {
  const links = Array.from(document.querySelectorAll('.cv-jump a'));
  if (!links.length) return;
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const nav = links[0].parentElement;
  function markSection() {
    const limit = nav.getBoundingClientRect().bottom + 24;
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= limit) current = index;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  markSection();
  window.addEventListener('scroll', markSection, {passive: true});
  window.addEventListener('resize', markSection);
  window.addEventListener('site-language-change', markSection);
})();

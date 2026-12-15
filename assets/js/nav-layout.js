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

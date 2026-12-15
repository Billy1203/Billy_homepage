(function () {
  async function copy(text) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    const focus = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(field);
    try {
      field.select();
      if (!document.execCommand('copy')) throw new Error('Copy unavailable');
    } finally {
      field.remove();
      focus?.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll('.js-copy-link').forEach(button => {
    const message = button.parentElement.querySelector('.page__share-status');
    const target = document.getElementById(button.dataset.copyTarget);
    const icon = button.querySelector('.js-copy-icon');
    const originalIcon = target ? 'fa-copy' : 'fa-link';
    let timer;

    function feedback(state) {
      const copied = state === 'success';
      const zh = document.documentElement.dataset.language === 'zh';
      button.querySelector('.js-copy-label').hidden = copied;
      button.querySelector('.copy-success').hidden = !copied;
      icon.classList.toggle(originalIcon, !copied);
      icon.classList.toggle('fa-check', copied);
      message.dataset.copyState = state;
      if (copied) message.textContent = zh ? '已复制到剪贴板' : 'Copied to clipboard';
      else if (state === 'error') message.textContent = zh ? '复制失败，请手动复制。' : 'Copy failed. Please copy manually.';
      else message.textContent = '';
    }

    button.addEventListener('click', async () => {
      window.clearTimeout(timer);
      try {
        await copy(target ? target.textContent.trim() : window.location.href);
        feedback('success');
      } catch {
        feedback('error');
      }
      timer = window.setTimeout(() => feedback(''), 2600);
    });

    window.addEventListener('site-language-change', () => feedback(message.dataset.copyState || ''));
  });
})();

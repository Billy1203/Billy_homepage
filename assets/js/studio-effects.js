(function () {
  'use strict';
  const desk = document.querySelector('.studio-map');
  const stage = document.querySelector('.studio-main');
  const exit = document.querySelector('.studio-exit');
  const prop = exit.querySelector('.studio-transition');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pending, zoom, lift;

  // Fetch the full paper figure only when the reader approaches the book.
  const book = desk.querySelector('.studio-link--publications');
  function prepareBook() {
    prop.querySelector('.studio-book img').loading = 'eager';
  }
  book.addEventListener('pointerenter', prepareBook, {once: true});
  book.addEventListener('focus', prepareBook, {once: true});

  function reset() {
    clearTimeout(pending);
    pending = null;
    zoom?.cancel();
    lift?.cancel();
    exit.hidden = true;
    prop.classList.remove('is-zooming');
    document.body.classList.remove('is-departing');
    desk.querySelector('.is-selected')?.classList.remove('is-selected');
  }

  function depart(link) {
    const name = link.dataset.object;
    const isScreen = name === 'cv' || name === 'projects';
    const duration = {footprint: 1370, publications: 1050, about: 840}[name] || 760;
    const target = link.querySelector('.studio-object').getBoundingClientRect();
    const frame = stage.getBoundingClientRect();
    const drawing = desk.getBoundingClientRect();
    const x = target.x + target.width / 2;
    const y = target.y + target.height / 2;
    // Zoom the original artwork around the object. Keep the edges outside the window.
    const scale = isScreen ? Math.min(frame.width * 1.12 / target.width, frame.height * 1.25 / target.height)
      : name === 'about' ? 2.25 : 1.24;
    const offset = (focus, start, size, center) =>
      Math.max(size * (1 - scale), Math.min(0, center - start - (focus - start) * scale));
    const moveX = offset(x, drawing.left, drawing.width, frame.left + frame.width / 2);
    const moveY = offset(y, drawing.top, drawing.height, frame.top + frame.height / 2);

    exit.hidden = false;
    prop.dataset.object = name;
    exit.style.setProperty('--exit-delay', (duration - 240) + 'ms');
    link.classList.add('is-selected');
    document.body.classList.add('is-departing');
    zoom = desk.animate([
      {transform: 'none'},
      {transform: `translate(${moveX}px, ${moveY}px) scale(${scale})`}
    ], {duration, easing: 'cubic-bezier(.42,0,.18,1)', fill: 'forwards'});

    if (!isScreen) {
      const start = Math.min(1, target.width / prop.offsetWidth);
      lift = prop.animate([
        {transform: `translate(${x - innerWidth/2}px, ${y - innerHeight/2}px) scale(${start})`, opacity: 0},
        {opacity: 1, offset: .14},
        {transform: 'none', opacity: 1}
      ], {duration: Math.min(720, duration * .66), easing: 'cubic-bezier(.25,.75,.24,1)', fill: 'forwards'});
      prop.classList.add('is-zooming');
    }
    pending = setTimeout(() => {
      try {
        sessionStorage.setItem('studio-arrival', JSON.stringify({path: link.pathname, time: Date.now()}));
      } catch (error) { /* Navigation works without browser storage. */ }
      location.assign(link.href);
      pending = setTimeout(reset, 4000);
    }, duration);
  }

  function primaryClick(event, link) {
    return link && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey &&
      !event.shiftKey && !event.altKey && !link.target && !link.hasAttribute('download') &&
      link.origin === location.origin;
  }

  function follow(event, link) {
    if (reduce.matches || !desk.animate) return;
    event.preventDefault();
    if (pending) return;
    try {
      depart(link);
    } catch (error) {
      reset();
      location.assign(link.href);
    }
  }

  // Preserve the direct Footprints link for new tabs and older browsers.
  const camera = desk.querySelector('.studio-link--footprint');
  const menu = document.getElementById('studio-camera-menu');
  const canChoose = camera && typeof menu?.showModal === 'function';
  if (canChoose) {
    camera.setAttribute('aria-haspopup', 'dialog');
    camera.setAttribute('aria-controls', menu.id);
    const title = menu.querySelector('#camera-title .i18n-switch');
    camera.querySelector('.studio-tag .i18n-switch').replaceWith(title.cloneNode(true));
    menu.addEventListener('keydown', event => {
      // Let Escape close just the dialog, leaving other desk controls alone.
      if (event.key === 'Escape') event.stopPropagation();
    });
    menu.addEventListener('click', event => {
      if (event.target === menu || event.target.closest('button')) {
        menu.close();
        return;
      }
      const choice = event.target.closest('a');
      if (!primaryClick(event, choice)) return;
      menu.close();
      if (choice.hasAttribute('data-camera-footprints')) follow(event, camera);
    });
  }
  desk.addEventListener('click', event => {
    const link = event.target.closest('.studio-link');
    if (!primaryClick(event, link)) return;
    if (canChoose && link === camera) {
      event.preventDefault();
      if (pending) return;
      camera.focus({preventScroll: true});
      menu.showModal();
    } else {
      follow(event, link);
    }
  });
  window.addEventListener('pagehide', () => {
    if (menu?.open) menu.close();
    reset();
  });

  const cup = document.querySelector('.desk-coffee');
  const splashes = document.querySelector('.coffee-splashes');
  const clean = document.querySelector('.coffee-clean');
  // An uneven arc of droplets on the glass. Only the wipe button captures clicks.
  const drops = [
    [9,52,2.1], [16,37,4.5], [19,34,1.2], [19,45,1.4], [29,56,2.6],
    [31,52,.9], [36,64,6.4], [32,67,1.3], [43,59,2.2], [46,64,.9],
    [57,42,2.7], [60,40,.8], [65,54,1.6], [72,67,3.7], [77,71,1.3],
    [82,48,1.1], [51,81,2], [25,72,1.5]
  ];
  function setSpilled(spilled) {
    cup.classList.toggle('is-spilled', spilled);
    cup.setAttribute('aria-pressed', String(spilled));
    splashes.hidden = clean.hidden = !spilled;
    if (!spilled) {
      splashes.replaceChildren();
      document.removeEventListener('pointermove', wipe);
      return;
    }
    const rect = cup.getBoundingClientRect();
    splashes.style.setProperty('--cup-x', rect.left + 'px');
    splashes.style.setProperty('--cup-y', rect.top + rect.height * .65 + 'px');
    drops.forEach(([left, top, size], i) => {
      const drop = document.createElement('i');
      drop.style.cssText = `--x:${left}vw;--y:${top}vh;--size:${size}vmin;--delay:${260 + i%5 * 32}ms`;
      splashes.appendChild(drop);
    });
    document.addEventListener('pointermove', wipe, {passive: true});
  }
  function wipe(event) {
    for (const drop of Array.from(splashes.children)) {
      const dx = event.clientX - drop.offsetLeft - drop.offsetWidth / 2;
      const dy = event.clientY - drop.offsetTop - drop.offsetHeight / 2;
      if (Math.hypot(dx, dy) < drop.offsetWidth / 2 + 24) {
        drop.remove();
      }
    }
    if (!splashes.childElementCount) setSpilled(false);
  }
  cup.addEventListener('click', () => setSpilled(splashes.hidden));
  clean.addEventListener('click', () => {
    if (clean.matches(':focus-visible')) cup.focus({preventScroll: true});
    setSpilled(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (pending) reset();
    else if (!splashes.hidden) setSpilled(false);
  });
})();

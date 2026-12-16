(function () {
  'use strict';
  const clocks = document.querySelector('.studio-clocks');
  const times = Array.from(clocks.querySelectorAll('time'));
  const formats = new Map();
  times.forEach(({dataset: {zone}}) => {
    if (!formats.has(zone)) formats.set(zone, new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }));
  });
  let minuteTimer;
  function updateTime() {
    clearTimeout(minuteTimer);
    if (document.hidden) return;
    const now = new Date();
    times.forEach(element => {
      element.textContent = formats.get(element.dataset.zone).format(now);
      element.dateTime = now.toISOString();
    });
    minuteTimer = setTimeout(updateTime, 60000 - now.getTime() % 60000);
  }
  updateTime();
  document.addEventListener('visibilitychange', updateTime);
  document.querySelector('.desk-lamp').addEventListener('click', () => window.SiteTheme.toggle());

  const cat = document.querySelector('.desk-cat');
  const reply = cat.querySelector('[role="status"]');
  const heart = cat.querySelector('.cat-heart');
  const intro = document.querySelector('.studio-intro');
  const lines = JSON.parse(document.getElementById('desk-cat-lines').textContent);
  let count = 0, napTimer;
  function translateReply() {
    if (count) reply.textContent = lines[(count - 1) % lines.length][document.documentElement.dataset.language];
  }
  function nap() {
    reply.hidden = true;
    cat.classList.remove('purring');
    intro.classList.remove('cat-takeover');
  }
  cat.addEventListener('click', () => {
    clearTimeout(napTimer);
    count++;
    reply.hidden = false;
    translateReply();
    cat.classList.add('purring');
    const secret = count % lines.length === 0;
    intro.classList.toggle('cat-takeover', secret);
    heart.getAnimations?.().forEach(animation => { animation.currentTime = 0; });
    napTimer = setTimeout(nap, secret ? 4500 : 2100);
  });
  window.addEventListener('site-language-change', translateReply);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    nap();
    if (clocks.open) {
      clocks.open = false;
      clocks.querySelector('summary').focus();
    }
  });
  function closeOutside(event) {
    if (!clocks.contains(event.target)) clocks.open = false;
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
})();

(function () {
  'use strict';
  var panel = document.getElementById('desk-player');
  var dataElement = document.getElementById('desk-music-data');
  if (!panel || !dataElement) return;
  var data = JSON.parse(dataElement.textContent);
  var audio = document.getElementById('desk-audio');
  var triggers = document.querySelectorAll('[data-desk-music]');
  var playButton = panel.querySelector('[data-music-play]');
  var seek = panel.querySelector('[data-music-seek]');
  var elapsed = panel.querySelector('[data-music-elapsed]');
  var duration = panel.querySelector('[data-music-duration]');
  var status = 'idle';
  var index = 0;
  var started = false;
  var request = 0;
  var lastTrigger = null;
  audio.volume = 0.3;

  function language() {
    return document.documentElement.getAttribute('data-language') === 'zh' ? 'zh' : 'en';
  }

  function clock(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }

  function updateTime() {
    var ready = Number.isFinite(audio.duration) && audio.duration > 0;
    var position = ready ? audio.currentTime : 0;
    seek.disabled = !ready;
    seek.max = ready ? audio.duration : 0;
    seek.value = position;
    elapsed.textContent = clock(position);
    duration.textContent = ready ? clock(audio.duration) : '–:––';
    seek.setAttribute('aria-valuetext', elapsed.textContent);
  }

  function render() {
    var lang = language();
    var copy = data.copy[lang];
    var track = data.tracks[index];
    panel.querySelectorAll('[data-music-label]').forEach(function (element) {
      element.textContent = copy[element.getAttribute('data-music-label')];
    });
    panel.querySelector('[data-music-close]').setAttribute('aria-label', copy.close);
    panel.querySelector('[data-music-previous]').setAttribute('aria-label', copy.previous);
    panel.querySelector('[data-music-next]').setAttribute('aria-label', copy.next);
    seek.setAttribute('aria-label', copy.seek);
    playButton.textContent = copy[audio.paused ? 'play' : 'pause'];
    playButton.setAttribute('aria-label', playButton.textContent);
    panel.querySelector('[data-music-status]').textContent = copy[track ? status : 'empty'];
    var playing = !audio.paused && status === 'playing';
    panel.setAttribute('data-playing', String(playing));
    triggers.forEach(function (trigger) {
      trigger.setAttribute('data-playing', String(playing));
    });
    [playButton, panel.querySelector('[data-music-previous]'), panel.querySelector('[data-music-next]')].forEach(function (button) {
      button.disabled = !track;
    });
    if (!track) return;
    panel.querySelector('[data-music-title]').textContent = lang === 'zh' ? track.title_zh : track.title;
    panel.querySelector('[data-music-artist]').textContent = lang === 'zh' ? track.artist_zh : track.artist;
    panel.querySelector('[data-music-number]').textContent = String(index + 1).padStart(2, '0') + ' / ' + String(data.tracks.length).padStart(2, '0');
    var cover = panel.querySelector('[data-music-cover]');
    cover.hidden = !track.cover;
    if (track.cover) cover.src = track.cover;
    panel.querySelector('[data-music-label="credits"]').href = track.source || panel.querySelector('[data-music-label="credits"]').href;
  }

  function setStatus(next) {
    status = next;
    render();
  }

  function play() {
    var current = ++request;
    setStatus('loading');
    var promise = audio.play();
    render();
    if (promise) promise.catch(function (error) {
      if (current !== request || error.name === 'AbortError') return;
      setStatus(error.name === 'NotAllowedError' ? 'blocked' : 'error');
    });
  }

  function select(next, shouldPlay) {
    if (!data.tracks.length) return;
    request++;
    audio.pause();
    index = (next + data.tracks.length) % data.tracks.length;
    audio.src = data.tracks[index].src;
    audio.load();
    updateTime();
    started = true;
    setStatus('paused');
    if (shouldPlay) play();
  }

  function openPanel(open) {
    panel.hidden = !open;
    triggers.forEach(function (trigger) {
      trigger.setAttribute('aria-expanded', String(open));
      trigger.setAttribute('aria-controls', 'desk-player');
    });
  }

  function toggle(trigger) {
    if (trigger) lastTrigger = trigger;
    openPanel(panel.hidden);
    if (!started && !panel.hidden) select(0, true);
    if (!panel.hidden) {
      (playButton.disabled ? panel.querySelector('[data-music-close]') : playButton).focus();
    }
  }

  triggers.forEach(function (trigger) {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'desk-player');
    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      toggle(trigger);
    });
  });
  function dismiss() {
    openPanel(false);
    if (lastTrigger) lastTrigger.focus();
  }
  panel.querySelector('[data-music-close]').addEventListener('click', dismiss);
  document.addEventListener('keydown', function (event) {
    if (!panel.hidden && event.key === 'Escape') dismiss();
  });
  document.addEventListener('click', function (event) {
    if (panel.hidden || panel.contains(event.target) || event.target.closest('[data-desk-music]')) return;
    openPanel(false);
  }, true);
  playButton.addEventListener('click', function () {
    if (!started) return select(index, true);
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      play();
    } else {
      request++;
      audio.pause();
    }
  });
  panel.querySelector('[data-music-previous]').addEventListener('click', function () {
    select(index - 1, !audio.paused);
  });
  panel.querySelector('[data-music-next]').addEventListener('click', function () {
    select(index + 1, !audio.paused);
  });
  panel.querySelector('[data-music-volume]').addEventListener('input', function (event) {
    audio.volume = Number(event.target.value);
  });
  seek.addEventListener('input', function () {
    if (seek.disabled) return;
    audio.currentTime = Number(seek.value);
    if (status === 'ended' && !audio.ended) setStatus('paused');
    updateTime();
  });
  audio.addEventListener('durationchange', updateTime);
  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('playing', function () { if (!audio.paused) setStatus('playing'); });
  audio.addEventListener('pause', function () {
    if (audio.paused && status !== 'error' && status !== 'blocked') setStatus(audio.ended ? 'ended' : 'paused');
  });
  audio.addEventListener('waiting', function () { if (!audio.paused) setStatus('loading'); });
  audio.addEventListener('ended', function () { setStatus('ended'); });
  audio.addEventListener('error', function () { setStatus('error'); });
  window.addEventListener('site-language-change', render);
  window.addEventListener('pagehide', function () {
    request++;
    audio.pause();
    openPanel(false);
  });
  window.DeskMusic = { toggle: toggle };
  render();
})();

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element {
  constructor() { this.listeners = {}; this.attrs = {}; this.hidden = false; this.textContent = ''; }
  addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); }
  fire(name, event = {}) {
    const dispatched = { target: this, preventDefault() { this.defaultPrevented = true; }, ...event };
    (this.listeners[name] || []).forEach(callback => callback(dispatched));
    return dispatched;
  }
  setAttribute(name, value) { this.attrs[name] = value; }
  getAttribute(name) { return this.attrs[name]; }
  contains(target) { return target === this; }
  closest() { return null; }
  focus() { this.focused = true; }
}
class Audio extends Element {
  constructor() { super(); this.paused = true; this.ended = false; this.plays = 0; }
  play() { this.plays++; this.paused = false; return this.nextPlay || Promise.resolve(); }
  pause() { if (!this.paused) { this.paused = true; this.fire('pause'); } }
  load() { this.ended = false; this.currentTime = 0; this.duration = NaN; }
}

function setup(tracks = [0, 1, 2].map(n => ({ title: 'Track ' + n, title_zh: '曲目 ' + n, src: '/' + n + '.mp3' }))) {
  const root = new Element();
  root.attrs['data-language'] = 'en';
  const panel = new Element();
  panel.hidden = true;
  const elements = {};
  ['play', 'status', 'title', 'artist', 'number', 'cover', 'close', 'previous', 'next', 'volume', 'elapsed', 'duration', 'seek'].forEach(name => {
    elements['[data-music-' + name + ']'] = new Element();
  });
  const credits = new Element();
  credits.attrs['data-music-label'] = 'credits';
  elements['[data-music-label="credits"]'] = credits;
  panel.querySelector = selector => elements[selector];
  panel.querySelectorAll = () => [credits];
  const audio = new Audio();
  const trigger = new Element();
  const copy = Object.fromEntries(['idle', 'loading', 'playing', 'paused', 'ended', 'blocked', 'error', 'empty', 'play', 'pause', 'credits', 'seek'].map(s => [s, s]));
  const data = { textContent: JSON.stringify({ tracks, copy: { en: copy, zh: { ...copy, playing: '播放中', seek: '播放进度' } } }) };
  const document = Object.assign(new Element(), {
    documentElement: root,
    getElementById: id => ({ 'desk-player': panel, 'desk-music-data': data, 'desk-audio': audio })[id],
    querySelectorAll: () => [trigger]
  });
  const window = new Element();
  vm.runInNewContext(fs.readFileSync('assets/js/desk-player.js', 'utf8'), { document, window });
  return { root, panel, elements, audio, trigger, document, window, click: name => elements['[data-music-' + name + ']'].fire('click'), status: () => elements['[data-music-status]'].textContent };
}

(async () => {
  const p = setup();
  assert.equal(p.audio.plays, 0, 'page load must remain silent');
  assert.equal(p.audio.src, undefined, 'audio must not load until an interaction');
  const speakerClick = p.trigger.fire('click');
  assert.equal(speakerClick.defaultPrevented, true, 'speaker links must not change hash or history');
  assert.equal(p.panel.hidden, false);
  assert.equal(p.elements['[data-music-play]'].focused, true, 'opening the player makes its controls immediately keyboard accessible');
  assert.equal(p.audio.src, '/0.mp3');
  assert.equal(p.status(), 'loading', 'a resolved play promise is not proof of audible playback');
  assert.equal(p.elements['[data-music-play]'].textContent, 'pause', 'a pending play can be cancelled with the accurately labelled control');
  p.audio.fire('playing');
  assert.equal(p.status(), 'playing');
  const seek = p.elements['[data-music-seek]'];
  assert(seek.disabled);
  p.audio.duration = 65.1;
  p.audio.fire('durationchange');
  assert.equal(p.elements['[data-music-duration]'].textContent, '1:05');
  assert.equal(seek.disabled, false);
  seek.value = '15';
  seek.fire('input');
  assert.equal(p.audio.currentTime, 15);
  assert.equal(seek.getAttribute('aria-valuetext'), '0:15');
  p.audio.currentTime = 31;
  p.audio.fire('timeupdate');
  assert.equal(seek.value, 31);
  p.document.fire('click', { target: p.panel });
  assert.equal(p.panel.hidden, false);
  p.document.fire('click');
  assert.equal(p.trigger.getAttribute('aria-expanded'), 'false');
  assert.equal(p.trigger.getAttribute('data-playing'), 'true');
  p.trigger.fire('click');
  p.trigger.fire('click');
  assert.equal(p.panel.hidden, true);
  assert.equal(p.audio.paused, false, 'closing the panel must not pause music');
  assert.equal(p.audio.plays, 1, 'later speaker clicks must not restart the track');
  p.trigger.fire('click');
  p.click('close');
  assert.equal(p.trigger.focused, true, 'closing restores focus to the speaker');
  p.trigger.focused = false;
  p.trigger.fire('click');
  p.document.fire('keydown', { key: 'Escape' });
  assert.equal(p.trigger.focused, true, 'Escape restores focus to the speaker');
  assert.equal(p.panel.hidden, true);
  p.click('next');
  assert.equal(p.audio.src, '/1.mp3');
  assert(seek.disabled);
  assert.equal(p.audio.plays, 2);
  p.audio.fire('pause');
  assert.equal(p.status(), 'loading', 'a queued old pause event cannot overwrite current playback');
  p.click('play');
  assert.equal(p.audio.paused, true);
  p.click('next');
  assert.equal(p.audio.src, '/2.mp3');
  assert.equal(p.audio.paused, true, 'changing a paused track must not autoplay');
  p.click('next');
  assert.equal(p.audio.src, '/0.mp3', 'next wraps correctly');
  p.click('previous');
  assert.equal(p.audio.src, '/2.mp3', 'previous wraps correctly');
  p.audio.nextPlay = Promise.reject(Object.assign(new Error(), { name: 'NotAllowedError' }));
  p.click('play');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(p.status(), 'blocked', 'autoplay rejection must be reported honestly');
  p.audio.nextPlay = undefined;
  p.audio.paused = true;
  p.click('play');
  p.audio.fire('playing');
  p.root.attrs['data-language'] = 'zh';
  p.window.fire('site-language-change');
  assert.equal(seek.getAttribute('aria-label'), '播放进度');
  assert.equal(p.status(), '播放中');
  assert.equal(p.elements['[data-music-title]'].textContent, '曲目 2');
  p.audio.fire('error');
  assert.equal(p.status(), 'error');
  p.window.fire('pagehide');
  assert.equal(p.audio.paused, true);
  assert.equal(p.panel.hidden, true);
  const rapid = setup();
  let rejectOld;
  rapid.audio.nextPlay = new Promise((resolve, reject) => { rejectOld = reject; });
  rapid.trigger.fire('click');
  rapid.audio.nextPlay = undefined;
  rapid.click('next');
  rapid.audio.fire('playing');
  rejectOld(Object.assign(new Error(), { name: 'NotAllowedError' }));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(rapid.status(), 'playing', 'an obsolete play rejection must not change the new track');
  const empty = setup([]);
  empty.trigger.fire('click');
  assert.equal(empty.status(), 'empty');
  assert.equal(empty.elements['[data-music-play]'].disabled, true);
  console.log('Music player: silent initialization, real playback states, controls, errors, language, and cleanup passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });

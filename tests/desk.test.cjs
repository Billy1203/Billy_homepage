// Run after a Jekyll build with: node tests/desk.test.cjs [build directory]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(process.argv[2] || '_site', 'index.html'), 'utf8');
const lines = html.match(/<script id="desk-cat-lines"[^>]*>(.*?)<\/script>/s)[1];
let now = '2026-07-15T12:34:56Z';
class ClockDate extends Date {
  constructor() { super(now); }
}

function element() {
  const listeners = {};
  const classes = new Set();
  return {
    dataset: {}, classList: {
      add: name => classes.add(name), remove: name => classes.delete(name),
      toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
      contains: name => classes.has(name)
    },
    addEventListener: (event, handler) => { listeners[event] = handler; },
    fire: (event, args = {}) => listeners[event](args)
  };
}

const document = element(), window = element(), clocks = element(), lamp = element();
const cat = element(), heart = element(), reply = element(), intro = element();
const times = [...html.matchAll(/<time data-zone="([^"]+)"/g)].map(m => ({dataset: {zone: m[1]}}));
const controls = {'.studio-clocks': clocks, '.desk-lamp': lamp, '.desk-cat': cat, '.studio-intro': intro};
document.documentElement = {dataset: {language: 'en'}};
document.querySelector = selector => controls[selector];
document.getElementById = id => id === 'desk-cat-lines' && {textContent: lines};
cat.querySelector = selector => selector === '.cat-heart' ? heart : reply;
clocks.querySelectorAll = () => times;
clocks.contains = target => target === clocks;
let focused = false, toggles = 0;
clocks.querySelector = () => ({focus() { focused = true; }});
window.SiteTheme = { toggle() { toggles++; } };
const timers = new Map();
vm.runInNewContext(fs.readFileSync('assets/js/desk.js', 'utf8'), {
  document, window, Date: ClockDate, setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
  clearTimeout: id => timers.delete(id)
});
function checkClocks(london, newYork) {
  const readings = Object.fromEntries(times.map(time => [time.dataset.zone, time.textContent]));
  assert.deepEqual(readings, {'Asia/Shanghai': '20:34', 'Europe/London': london, 'America/New_York': newYork});
  assert.equal([...timers.values()][0], 4000, 'Update on the next minute boundary');
}
checkClocks('13:34', '08:34');
document.hidden = true;
document.fire('visibilitychange');
assert.equal(timers.size, 0);
now = '2026-12-15T12:34:56Z';
// Change the displayed city before the clocks resume on the next visit.
times[0].dataset.zone = 'America/New_York';
document.hidden = false;
document.fire('visibilitychange');
assert.equal(timers.size, 1);
checkClocks('12:34', '07:34');
assert.equal(times[0].textContent, '07:34', 'The summary must keep the selected time zone after a clock tick');
clocks.open = true;
document.fire('keydown', {key: 'Escape'});
assert(!clocks.open && focused);
clocks.open = true;
document.fire('click', {target: lamp});
assert(!clocks.open);
lamp.fire('click');
assert.equal(toggles, 1);

cat.fire('click');
const replies = JSON.parse(lines);
assert.equal(reply.textContent, replies[0].en);
document.documentElement.dataset.language = 'zh';
window.fire('site-language-change');
assert.equal(reply.textContent, replies[0].zh);
for (let i = 1; i < replies.length; i++) cat.fire('click');
assert(intro.classList.contains('cat-takeover'));
assert.equal(timers.size, 2, 'Repeated taps should replace the existing nap timer');
[...timers.keys()].at(-1)();
assert(reply.hidden && !intro.classList.contains('cat-takeover'));
cat.fire('click');
assert.equal(reply.textContent, replies[0].zh);
document.fire('keydown', {key: 'Escape'});
assert(reply.hidden && !cat.classList.contains('purring'));
console.log('PASS: studio clocks, visibility, keyboard, lamp, cat replies, language switch and hidden title.');

// Run from the repository root with node tests/darkroom-optics.test.cjs.
'use strict';
const assert = require('node:assert/strict');
require('../assets/darkroom/optics.js');
const {depthLayout, render} = globalThis.DarkroomOptics;

function rgba(w, h, color) {
  const pixels = new Uint8ClampedArray(4 * w * h);
  for (let i = 0; i < w * h; i++) {
    pixels.set(color(i % w, Math.floor(i / w)), 4 * i);
  }
  return pixels;
}
const checker = (x, y) => (x + y) % 2 ? [240, 70, 180, 255] : [0, 210, 12, 255];
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' != ' + b);
const sample = (pixels, w, x, y) => pixels.slice(4 * (y * w + x), 4 * (y * w + x + 1));

{
  // A 2:1 display must not scale angles or turn a circular spot into an ellipse.
  const opts = {w: 241, h: 121, fx: 0.5, fy: 0.5};
  const at = (d, dx, dy) => d[(60 + dy) * opts.w + 120 + dx];
  const circle = depthLayout({...opts, mode: 'spot'});
  close(at(circle, 24, 0), at(circle, 0, 24));
  const horizontal = depthLayout({...opts, mode: 'spot', aspect: 2, angle: 0});
  const vertical = depthLayout({...opts, mode: 'spot', aspect: 2, angle: 90});
  close(at(horizontal, 48, 0), at(horizontal, 0, 24));
  close(at(vertical, 0, 48), at(vertical, 24, 0));
  const tilt = depthLayout({...opts, mode: 'spot', aspect: 3, angle: 45});
  close(at(tilt, 42, 42), at(tilt, -14, 14));

  const band = angle => depthLayout({...opts, mode: 'band', angle});
  close(at(band(0), 100, 0), 0.5);
  close(at(band(90), 0, 50), 0.5);
  close(at(band(45), 40, 40), 0.5);
  close(at(band(-45), 40, -40), 0.5);
  close(at(band(0), 0, 24), at(band(90), -24, 0));
  const reverse = depthLayout({...opts, mode: 'band', angle: 0, invert: true});
  close(at(reverse, 0, 24), at(band(0), 0, -24));
  // Off-center focus must not get clamped to a plateau in a rotated band.
  const corner = depthLayout({...opts, mode: 'band', angle: 45, fx: 0.99, fy: 0.03});
  assert.ok(Math.abs(corner[3 * opts.w + 238] - 0.5) < 0.01);
  assert.ok(Math.abs(corner[3 * opts.w + 140] - 0.5) > 0.4);
  const endpoint = depthLayout({...opts, mode: 'spot', fx: 1, fy: 1});
  close(endpoint[endpoint.length - 1], 1);
}

{
  const w = 257, h = 155;
  const src = rgba(w, h, checker), original = src.slice();
  const base = {w, h, fx: 0.5, fy: 0.5, mode: 'band', src,
                amount: 39, near: 1, zone: 0.08, swirl: 0.9, high: 0.8};
  function apply(extra) {
    const p = {...base, ...extra};
    return render({...p, dep: depthLayout(p)});
  }
  const flat = apply({amount: 0});
  assert.deepEqual(flat, src);
  assert.notEqual(flat, src);
  const horizontal = apply({angle: 0}), vertical = apply({angle: 90});
  assert.deepEqual(horizontal, apply({angle: 0}));
  assert.deepEqual(src, original);
  assert.deepEqual(sample(horizontal, w, 12, 77), sample(src, w, 12, 77));
  assert.notDeepEqual(sample(vertical, w, 12, 77), sample(src, w, 12, 77));
  assert.deepEqual(sample(vertical, w, 128, 15), sample(src, w, 128, 15));
  assert.notDeepEqual(sample(horizontal, w, 128, 15), sample(src, w, 128, 15));
  const foreground = apply({angle: 0, near: 0});
  assert.deepEqual(sample(foreground, w, 12, 144), sample(src, w, 12, 144));
  assert.notDeepEqual(sample(foreground, w, 12, 8), sample(src, w, 12, 8));
  const protect = new Uint8Array(w * h);
  protect.fill(255, 8 * w, 9 * w);
  const painted = apply({angle: 0, protect});
  assert.deepEqual(sample(painted, w, 12, 8), sample(src, w, 12, 8));
  assert.notDeepEqual(sample(painted, w, 12, 9), sample(src, w, 12, 9));
  assert.deepEqual(apply({protect: protect.fill(255)}), src);

  const map = rgba(w, h, x => x < 125 ? [0, 0, 0, 255] : [255, 255, 255, 255]);
  const options = {mode: 'map', external: map};
  const depth = depthLayout({...base, ...options});
  const inverse = depthLayout({...base, ...options, invert: true});
  assert.equal(depth[0], 0);
  assert.equal(inverse[0], 1);
  assert.equal(depth[150], 1);
  const mapped = apply(options);
  assert.deepEqual(sample(mapped, w, 125, 72), sample(src, w, 125, 72));
  assert.notDeepEqual(sample(mapped, w, 25, 72), sample(src, w, 25, 72));
  assert.deepEqual(apply({...options, invert: true, near: 0}), src);
  assert.deepEqual(apply({...options, external: map.fill(255)}), src);
  assert.throws(() => depthLayout({...base, mode: 'map', external: new Uint8Array(12)}), RangeError);
  assert.throws(() => render({...base, dep: depth, protect: new Uint8Array(12)}), RangeError);
}

{
  // The rolling accumulation window must not wrap into another row or darken a border.
  for (const [w, h] of [[1, 1], [1, 4096], [4096, 1], [3, 1024], [177, 303], [450, 51]]) {
    const src = rgba(w, h, () => [52, 150, 228, 255]);
    for (const mode of ['spot', 'band', 'map']) {
      const p = {w, h, src, mode, fx: 0, fy: 1, angle: 31, aspect: 3,
                 high: 1.5, swirl: 1, amount: 46, zone: 0.01};
      if (mode === 'map') p.external = rgba(w, h, (x, y) => [(x + y) % 255, 0, 0, 255]);
      assert.deepEqual(render({...p, dep: depthLayout(p)}), src);
    }
  }
  const w = 180, h = 900;
  const src = rgba(w, h, (x, y) => {
    const v = y > h / 2 ? 255 : 0;
    return [v, v, v, 255];
  });
  const p = {w, h, mode: 'spot', fx: 0.5, fy: 0, src, amount: 46, swirl: 1, zone: 0.01};
  const result = render({...p, dep: depthLayout(p)});
  assert.deepEqual(sample(result, w, 30, 140), sample(src, w, 30, 140));
  assert.deepEqual(sample(result, w, 30, 740), sample(src, w, 30, 740));
  assert.ok(sample(result, w, 30, 450)[0] > 0);
}
{
  // A single glint should expand into an aperture-shaped highlight. Test its
  // support independently of texture and verify that it never touches focus.
  const w = 258, h = 210;
  const src = rgba(w, h, (x, y) =>
    x === 28 && y === 104 ? [255, 255, 255, 255] : [8, 8, 8, 255]);
  const p = {w, h, mode: 'spot', fx: 0.5, fy: 0.5, amount: 46, zone: 0.05, src};
  const dep = depthLayout(p);
  const plain = render({...p, dep, swirl: 0, high: 0});
  const boosted = render({...p, dep, swirl: 0, high: 1});
  const swirl = render({...p, dep, swirl: 1, high: 1});
  assert.ok(sample(boosted, w, 31, 104)[0] > sample(plain, w, 31, 104)[0]);
  assert.ok(sample(swirl, w, 28, 114)[0] > sample(boosted, w, 28, 114)[0]);
  assert.deepEqual(sample(swirl, w, 129, 105), sample(src, w, 129, 105));
}
console.log('Darkroom optics checks passed.');

'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
require('../assets/darkroom/export.js');
const {fit, encode, compare} = globalThis.DarkroomExport;

test('fit respects both upper bounds, original size and orientation', () => {
  assert.deepEqual(fit(4032, 3024, 2048), [2048, 1536]);
  assert.deepEqual(fit(3024, 4032, 2048), [1536, 2048]);
  assert.deepEqual(fit(800, 640, 2048), [800, 640]);
  assert.deepEqual(fit(65535, 1, 0, 50), [50, 1]);
  assert.deepEqual(fit(3, 4, 0, 0), [3, 4]);
  assert.deepEqual(fit(301, 301, 0, 9999), [99, 99]);
  assert.throws(() => fit(0, 30, 10), RangeError);
  for (let w = 1; w <= 45; w++) for (let h = 1; h <= 45; h++) {
    for (const cap of [1, 2, 5, 6, 13, 43, 120, 256, 407]) {
      const [x, y] = fit(w, h, 31, cap);
      assert(x >= 1 && x <= w && y >= 1 && y <= h);
      assert(x * y <= cap && Math.max(x, y) <= 31);
    }
  }
});

function mockCanvas(width, height, size = (w, h, q) => Math.ceil(w * h * q)) {
  const calls = [], draws = [];
  const source = {
    width, height, calls, draws,
    toBlob(callback, type, q) {
      calls.push({width: this.width, height: this.height, quality: q});
      callback({type, size: size(this.width, this.height, q)});
    },
    ownerDocument: {
      createElement(tag) {
        assert.equal(tag, 'canvas');
        return {
          toBlob: source.toBlob,
          getContext() {
            return {drawImage(from, x, y, w, h) {
              assert.equal(from, source);
              draws.push([w, h]);
            }};
          }
        };
      }
    }
  };
  return source;
}

test('no cap or ample budget needs one encode and leaves source untouched', async () => {
  for (const maxKB of [0, 100]) {
    const source = mockCanvas(100, 100);
    const result = await encode(source, {quality: 0.967, maxKB});
    assert.equal(result.quality, 0.967);
    assert.equal(result.met, true);
    assert.equal(source.calls.length, 1);
    assert.equal(source.draws.length, 0);
  }
});

test('binary search returns the best fitting quality step at original dimensions', async () => {
  const source = mockCanvas(100, 100);
  const result = await encode(source, {quality: 0.95, maxKB: 8});
  assert.equal(result.quality, 0.81);
  assert.equal(result.met, true);
  assert(result.blob.size <= 8192 && source.calls.length <= 8);
  assert.equal(source.draws.length, 0);
});

test('resize from the original source only, then retry the requested quality', async () => {
  const source = mockCanvas(800, 600);
  const result = await encode(source, {quality: 0.93, maxKB: 25});
  assert(result.met && result.blob.size <= 25 * 1024);
  assert(result.quality >= 0.5 && result.quality <= 0.93);
  assert(result.width < 800 && result.height < 600);
  assert(Math.abs(result.width * 0.75 - result.height) <= 0.5);
  assert.deepEqual([source.width, source.height], [800, 600]);
  assert(source.draws.length > 1);
});

test('an impossible target remains explicitly unmet', async () => {
  const source = mockCanvas(400, 300, (w, h) => w * h + 1025);
  const result = await encode(source, {quality: 0.5, maxKB: 1});
  assert.equal(result.met, false);
  assert(result.blob.size > 1024 && source.calls.length <= 19);
});

test('accepts offscreen canvases, rejects failed and non-JPEG encodes', async () => {
  const source = {width: 10, height: 2, async convertToBlob({type}) { return {type, size: 430}; }};
  assert.equal((await encode(source)).blob.type, 'image/jpeg');
  for (const output of [null, {type: 'image/png', size: 10}]) {
    source.convertToBlob = async () => output;
    await assert.rejects(encode(source), /JPEG/);
  }
});

test('comparison reports decoded RGB error per channel and changes per pixel', () => {
  const a = Uint8Array.of(0, 0, 0, 255, 0, 0, 0, 255);
  const b = Uint8ClampedArray.of(0, 0, 0, 0, 0, 0, 0, 255);
  assert.deepEqual(compare(a, b), {mae: 0, psnr: Infinity, identical: true, changedPercent: 0});
  b[4] = 255;
  const stats = compare(a, b);
  assert.equal(stats.mae, 255 / 6);
  assert.equal(stats.changedPercent, 50);
  assert.equal(stats.identical, false);
  assert(Math.abs(stats.psnr - 10 * Math.log10(6)) < 1e-9);
  assert.throws(() => compare(a, b.slice(4)), RangeError);
  assert.throws(() => compare([], []), RangeError);
});

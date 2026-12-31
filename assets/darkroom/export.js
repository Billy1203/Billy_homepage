// The file budget applies to the encoded JPEG, before any platform processing.
(function () {
  'use strict';

  function limit(value) {
    if (value == null || Number(value) === 0) return Infinity;
    if (!(Number(value) > 0)) throw new RangeError('Expected a positive limit or zero');
    return Number(value);
  }

  // Keep both caps strict even after rounding or clamping a thin panorama to 1px.
  function fit(w, h, maxEdge = 0, maxPixels = Infinity) {
    if (![w, h].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw new RangeError('Invalid image dimensions');
    }
    const edge = Math.floor(limit(maxEdge)), area = Math.floor(limit(maxPixels));
    if (edge < 1 || area < 1) throw new RangeError('Image must contain at least one pixel');
    const scale = Math.min(1, edge / Math.max(w, h), Math.sqrt(area / (w * h)));
    const dimension = (n, round) => Math.max(1, Math.min(edge, area, round(n * scale)));
    const width = dimension(w, Math.round), height = dimension(h, Math.round);
    if (width * height <= area) return [width, height];
    return [dimension(w, Math.floor), dimension(h, Math.floor)];
  }

  async function jpeg(canvas, quality) {
    const type = 'image/jpeg';
    const blob = typeof canvas.toBlob === 'function'
      ? await new Promise(resolve => canvas.toBlob(resolve, type, quality))
      : await canvas.convertToBlob({type, quality});
    if (!blob || !(blob.size > 0) || blob.type !== type) throw new Error('JPEG encoding failed');
    return blob;
  }

  function resize(source, temp, width, height) {
    if (!temp) {
      const doc = source.ownerDocument || globalThis.document;
      temp = doc ? doc.createElement('canvas') : new OffscreenCanvas(width, height);
    }
    temp.width = width;
    temp.height = height;
    const ctx = temp.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Read the original raster on every pass to avoid cumulative resampling.
    ctx.drawImage(source, 0, 0, width, height);
    return temp;
  }

  async function encode(canvas, {quality = 0.92, maxKB = 0} = {}) {
    const {width, height} = canvas;
    fit(width, height);
    if (!Number.isFinite(quality)) throw new RangeError('Invalid JPEG quality');
    const ceiling = Math.min(1, Math.max(0.5, quality));
    const budget = Math.floor(limit(maxKB) * 1024);
    let temp = null, current = canvas, smallest = null;
    async function attempt(q) {
      const blob = await jpeg(current, q);
      const result = {
        blob, quality: q, width: current.width, height: current.height, met: blob.size <= budget
      };
      if (!smallest || blob.size < smallest.blob.size) smallest = result;
      return result;
    }
    try {
      const first = await attempt(ceiling);
      if (first.met) return first;
      let candidate = ceiling === 0.5 ? first : await attempt(0.5);
      // Only reduce dimensions if even the lowest quality misses the budget.
      // Bound the work for impossible budgets, such as a cap below JPEG header size.
      for (let i = 0; !candidate.met && i < 18; i++) {
        const edge = Math.max(current.width, current.height);
        if (edge === 1) break;
        const factor = Math.min(0.91, Math.max(0.74, 0.98 * Math.sqrt(budget / candidate.blob.size)));
        const [w, h] = fit(width, height, Math.max(1, Math.floor(edge * factor)));
        temp = resize(canvas, temp, w, h);
        current = temp;
        candidate = await attempt(0.5);
      }
      if (!candidate.met) return smallest;
      if (ceiling === 0.5) return candidate;
      if (current !== canvas) {
        const top = await attempt(ceiling);
        if (top.met) return top;
      }
      // Search integer quality steps. Keep the last verified blob, since native
      // encoder quality curves and the resulting file sizes vary by browser.
      let lo = 50, hi = Math.ceil(ceiling * 100);
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        const tested = await attempt(mid / 100);
        if (tested.met) {
          candidate = tested;
          lo = mid;
        } else hi = mid;
      }
      return candidate;
    } finally {
      if (temp) temp.width = temp.height = 1;
    }
  }

  // Compare equally sized, spatially aligned, 8-bit RGBA buffers in RGB space.
  function compare(a, b) {
    if (!a || !b || !a.length || a.length !== b.length || a.length % 4 !== 0) {
      throw new RangeError('Expected two aligned RGBA images');
    }
    let abs = 0, squared = 0, changes = 0;
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i] - b[i], g = a[i+1] - b[i+1], bl = a[i+2] - b[i+2];
      abs += Math.abs(r) + Math.abs(g) + Math.abs(bl);
      squared += r*r + g*g + bl*bl;
      if (r || g || bl) changes++;
    }
    const pixels = a.length / 4, channels = 3 * pixels;
    return {
      mae: abs / channels,
      psnr: squared === 0 ? Infinity : 10 * Math.log10(255 * 255 * channels / squared),
      identical: changes === 0,
      changedPercent: 100 * changes / pixels
    };
  }

  globalThis.DarkroomExport = {fit, encode, compare};
})();

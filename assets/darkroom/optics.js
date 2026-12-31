// Standalone image kernel for a classic worker or a browser without Worker support.
(function (root) {
  'use strict';

  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const fade = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const linear = Float32Array.from({length: 256}, (_, i) => {
    const t = i / 255;
    return t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4;
  });
  const srgb = Uint8ClampedArray.from({length: 8193}, (_, i) => {
    const t = i / 8192;
    return 255 * (t <= 0.0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - 0.055);
  });

  function dimensions(w, h) {
    if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1) {
      throw new RangeError('Invalid image dimensions');
    }
    return w * h;
  }

  // Coordinates are measured in pixels before rotation, so a circle stays circular
  // on a portrait or landscape canvas. Positive angles rotate clockwise.
  function depthLayout({w, h, mode = 'spot', fx = 0.5, fy = 0.5,
                        angle = 0, aspect = 1, external, invert = false}) {
    const n = dimensions(w, h);
    const depth = new Float32Array(n);
    if (mode === 'map') {
      if (!external || external.length !== 4 * n) throw new RangeError('Expected a full RGBA depth map');
      for (let i = 0; i < n; i++) {
        const gray = external[4 * i];
        depth[i] = (invert ? 255 - gray : gray) / 255;
      }
      return depth;
    }
    const theta = angle * Math.PI / 180;
    const scale = 1 / Math.min(w, h);
    const c = Math.cos(theta) * scale;
    const s = Math.sin(theta) * scale;
    const cx = clamp(fx * w - 0.5, 0, w - 1);
    const cy = clamp(fy * h - 0.5, 0, h - 1);
    const stretch = 1 / clamp(aspect, 1, 3);
    const direction = invert ? -1 : 1;
    if (mode === 'band') {
      // Focus always has depth 0.5. Clamp only the tails, never the focus point.
      for (let y = 0, i = 0; y < h; y++) {
        const row = (y - cy) * c;
        for (let x = 0; x < w; x++, i++) {
          depth[i] = clamp(0.5 + direction * (row - (x - cx) * s));
        }
      }
    } else if (mode === 'spot') {
      for (let y = 0, i = 0; y < h; y++) {
        const dy = y - cy;
        for (let x = 0; x < w; x++, i++) {
          const dx = x - cx;
          const major = (dx * c + dy * s) * stretch;
          const minor = dy * c - dx * s;
          depth[i] = Math.max(0, 1 - Math.sqrt(major * major + minor * minor));
        }
      }
    } else {
      throw new RangeError('Unknown focus mode');
    }
    return depth;
  }

  // Feather only out-of-focus pixels on a depth discontinuity. A focused subject
  // must stay sharp all the way to its edge, even with a low-resolution depth map.
  function softenEdges(radii, temp, w, h, span) {
    const scale = 1 / (2 * span + 1);
    for (let y = 0; y < h; y++) {
      const base = y * w;
      let sum = radii[base] * (span + 1);
      for (let t = 1; t <= span; t++) sum += radii[base + Math.min(w - 1, t)];
      for (let x = 0; x < w; x++) {
        temp[base + x] = scale * sum;
        sum += radii[base + Math.min(w - 1, x + span + 1)] - radii[base + Math.max(x - span, 0)];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = temp[x] * (span + 1);
      for (let t = 1; t <= span; t++) sum += temp[x + Math.min(h - 1, t) * w];
      for (let y = 0; y < h; y++) {
        const i = y * w + x;
        radii[i] = Math.max(0, Math.min(radii[i], scale * sum));
        sum += temp[x + Math.min(h - 1, y + span + 1) * w] - temp[x + Math.max(y - span, 0) * w];
      }
    }
  }

  function background(lum, i, k, dy) {
    return (lum[i - k] + lum[i + k] + lum[i - dy] + lum[i + dy] +
            lum[i - dy - k] + lum[i - dy + k] + lum[i + dy - k] + lum[i + dy + k]) / 8;
  }

  // Select only localized highlights. A bright sky should not turn into spots.
  function highlights(src, radii, w, h, size, k, scratch) {
    const n = w * h;
    const lum = new Uint8Array(scratch, 0, n);
    const lights = new Uint8Array(scratch, n, n);
    const taken = new Uint8Array(scratch, n * 2, n);
    lights.fill(0);
    taken.fill(0);
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      lum[i] = (54 * src[j] + 183 * src[j + 1] + 19 * src[j + 2] + 128) >> 8;
    }
    const step = Math.max(5, Math.floor(size / 80));
    const peaks = [];
    for (let top = k; top < h - k; top += step) {
      for (let left = k; left < w - k; left += step) {
        let best = 0.52, at = -1;
        const bottom = Math.min(top + step, h - k), right = Math.min(left + step, w - k);
        for (let y = top; y < bottom; y++) {
          for (let x = left; x < right; x++) {
            const i = y * w + x, p = 4 * i;
            if (radii[i] < 2.3 || lum[i] < 65 || !src[p + 3]) continue;
            const mx = Math.max(src[p], src[p + 1], src[p + 2]);
            if (mx < 205) continue;
            const local = background(lum, i, k, k * w);
            const score = Math.max(
              fade((lum[i] - 180) / 68) * fade((lum[i] - local - 31) / 133),
              0.8 * fade((mx - 228) / 27) * fade((mx - local - 97) / 119)
            );
            if (score > best) { best = score; at = i; }
          }
        }
        if (at >= 0) peaks.push([best, at]);
      }
    }
    peaks.sort((a, b) => b[0] - a[0]);
    for (const [score, i] of peaks) {
      if (taken[i]) continue;
      lights[i] = Math.round(255 * score * score);
      const x = i % w, y = Math.floor(i / w);
      const sep = Math.max(step, Math.round(radii[i] * 2.1));
      for (let j = Math.max(0, y - sep); j <= Math.min(h - 1, y + sep); j++) {
        taken.fill(1, j * w + Math.max(0, x - sep), j * w + Math.min(w, x + sep + 1));
      }
    }
    return {lum, lights};
  }

  // src is straight-alpha RGBA, dep is relative inverse depth (white = near).
  // zone is the half-width or minor radius as a fraction of the shorter side.
  function render({w, h, src, dep, mode = 'spot', fx = 0.5, fy = 0.5, amount = 0,
                   swirl = 0, high = 0, near = 1, zone = 0.1, protect = null}) {
    const n = dimensions(w, h);
    if (!src || src.length !== n * 4) throw new RangeError('Expected RGBA pixels');
    const out = new Uint8ClampedArray(src);
    if (!(amount > 0)) return out;
    if (!dep || dep.length !== n) throw new RangeError('Expected one depth value per pixel');
    if (protect && protect.length !== n) throw new RangeError('Expected one brush value per pixel');
    fx = clamp(fx); fy = clamp(fy);
    swirl = clamp(swirl); high = clamp(high, 0, 1.5);
    near = clamp(near); zone = clamp(zone, 0, 0.46);
    const index = Math.min(h - 1, Math.floor(fy * h)) * w + Math.min(w - 1, Math.floor(fx * w));
    const ref = mode === 'map' ? dep[index] : mode === 'band' ? 0.5 : 1;
    const size = Math.max(w, h);
    // Cap the blur diameter on extremely long panoramas.
    const radius = clamp(amount, 0, 46) * Math.min(size, Math.max(320, 2.5 * Math.min(w, h))) / 1536;
    if (radius * 1.16 < 0.64) return out;
    const falloff = mode === 'band' ? Math.min(0.425, 0.5 - zone) : 0.425;
    const radii = new Float32Array(n);
    let anyBlur = false;
    for (let i = 0; i < n; i++) {
      const delta = dep[i] - ref;
      const gap = Math.max(0, Math.abs(delta) - zone);
      radii[i] = radius * Math.min(1.16, gap / falloff) * (delta > 0 ? near : 1);
      if (radii[i] > 0.64) anyBlur = true;
    }
    if (!anyBlur) return out;
    // Depth feathering and highlight selection never need their scratch space together.
    const scratch = new ArrayBuffer(n * (mode === 'map' ? 4 : high ? 3 : 0));
    if (mode === 'map') {
      const temp = new Float32Array(scratch);
      const span = Math.max(1, Math.round(size * 0.001));
      softenEdges(radii, temp, w, h, span);
      softenEdges(radii, temp, w, h, span);
    }
    let maxRadius = 0;
    for (let i = 0; i < n; i++) {
      if (protect) radii[i] *= 1 - protect[i] / 255;
      if (radii[i] > maxRadius) maxRadius = radii[i];
    }
    if (maxRadius <= 0.64) return out;

    const k = Math.max(2, Math.round(size / 166));
    const {lum, lights} = high ? highlights(src, radii, w, h, size, k, scratch) : {};
    const cx = w * (0.5 + (fx - 0.5) * 0.79) - 0.5;
    const cy = h * (0.5 + (fy - 0.5) * 0.79) - 0.5;
    // Only the rows touched by the current aperture are live. Emit the oldest row
    // once no later source can reach it, instead of allocating four full float planes.
    const reach = Math.min(h - 1, Math.ceil(maxRadius * (1 + 0.49 * swirl)));
    const rows = Math.min(h, 2 * reach + 1), stride = (w + 2) * 4;
    const acc = new Float32Array(rows * stride);

    // Difference scanlines integrate each filled ellipse in O(radius) work.
    // Fractional x coverage avoids staircase artifacts on tilted cat's-eye edges.
    function chord(row, left, right, rw, gw, bw, wt) {
      const l = Math.floor(left), r = Math.floor(right);
      const a = row + 4 * l, b = row + 4 * r;
      const u = left - l, v = right - r;
      acc[a] += rw * (1 - u); acc[a + 1] += gw * (1 - u);
      acc[a + 2] += bw * (1 - u); acc[a + 3] += wt * (1 - u);
      acc[a + 4] += rw * u; acc[a + 5] += gw * u;
      acc[a + 6] += bw * u; acc[a + 7] += wt * u;
      acc[b] -= rw * (1 - v); acc[b + 1] -= gw * (1 - v);
      acc[b + 2] -= bw * (1 - v); acc[b + 3] -= wt * (1 - v);
      acc[b + 4] -= rw * v; acc[b + 5] -= gw * v;
      acc[b + 6] -= bw * v; acc[b + 7] -= wt * v;
    }

    function finish(y) {
      const row = (y % rows) * stride;
      let red = 0, green = 0, blue = 0, weight = 0;
      for (let x = 0, i = y * w, j = row; x < w; x++, i++, j += 4) {
        red += acc[j]; green += acc[j + 1]; blue += acc[j + 2]; weight += acc[j + 3];
        if (radii[i] <= 0.64 || weight < 0.001) continue;
        const f = fade((radii[i] - 0.64) / 1.55);
        const m = 8192 * f / weight, u = 8192 * (1 - f), p = i * 4;
        out[p] = srgb[clamp(Math.round(red * m + linear[src[p]] * u), 0, 8192)];
        out[p + 1] = srgb[clamp(Math.round(green * m + linear[src[p + 1]] * u), 0, 8192)];
        out[p + 2] = srgb[clamp(Math.round(blue * m + linear[src[p + 2]] * u), 0, 8192)];
      }
      if (y + rows < h) acc.fill(0, row, row + stride);
    }

    for (let y = 0, i = 0; y < h; y++) {
      const dy = y - cy;
      for (let x = 0; x < w; x++, i++) {
        const r = radii[i], j = i * 4;
        if (r <= 0.64 || !src[j + 3]) continue;
        const dx = x - cx, dd = dx * dx + dy * dy + 0.0001;
        const twist = swirl * fade(2 * Math.sqrt(dd) / size);
        const a = r * (1 + 0.49 * twist), b = r * (1 - 0.61 * twist);
        // Major axis follows (-dy, dx). Complete the square at each scanline.
        const yy = (a * a * dx * dx + b * b * (dy * dy + 0.0001)) / dd;
        const ry = Math.sqrt(yy), skew = (b * b - a * a) * dx * dy / (dd * yy), half = a * b / ry;
        let peak = 0;
        if (high && r > 1.3 && x >= k && x < w - k && y >= k && y < h - k) {
          const local = background(lum, i, k, k * w);
          const white = fade((lum[i] - 209) / 43) * fade((lum[i] - local - 16) / 83);
          const mx = Math.max(src[j], src[j + 1], src[j + 2]);
          const light = fade((mx - 224) / 31) * fade((mx - local - 64) / 121);
          peak = high * fade((r - 1.3) / 2.1) * Math.max(white, light * 0.58);
        }
        const boost = high ? lights[i] * high / 255 : 0;
        const wt = ((1 + peak * 3.5) / (Math.PI * a * b) + boost * 0.315) * (src[j + 3] / 255);
        const gain = wt * (1 + 0.28 * peak + 0.25 * boost);
        const rw = linear[src[j]] * gain, gw = linear[src[j + 1]] * gain, bw = linear[src[j + 2]] * gain;
        const top = Math.max(-y, -Math.floor(ry)), bottom = Math.min(h - y - 1, Math.floor(ry));
        // Large discs overlap densely. Retain fractional edges for small kernels
        // and isolated lights, but use two integer endpoints for the rest.
        const fast = r > 5 && !boost;
        let row = ((y + top) % rows) * stride;
        for (let t = top; t <= bottom; t++, row += stride) {
          if (row === acc.length) row = 0;
          const mid = x + 0.5 + t * skew;
          const length = half * Math.sqrt(Math.max(0, 1 - t * t / yy));
          if (mid + length <= 0 || mid - length >= w) continue;
          if (fast) {
            const left = row + 4 * Math.max(0, Math.floor(mid - length + 0.5));
            const right = row + 4 * Math.min(w, Math.floor(mid + length + 0.5));
            acc[left] += rw; acc[left + 1] += gw; acc[left + 2] += bw; acc[left + 3] += wt;
            acc[right] -= rw; acc[right + 1] -= gw; acc[right + 2] -= bw; acc[right + 3] -= wt;
            continue;
          }
          chord(row, Math.max(0, mid - length), Math.min(w, mid + length), rw, gw, bw, wt);
          if (boost > 0.01 && r > 3 && t * t < 0.68 * yy) {
            const inner = half * Math.sqrt(0.68 - t * t / yy);
            if (mid + inner > 0 && mid - inner < w) {
              chord(row, Math.max(0, mid - inner), Math.min(w, mid + inner),
                    -0.34 * rw, -0.34 * gw, -0.34 * bw, -0.34 * wt);
            }
          }
        }
      }
      if (y >= reach) finish(y - reach);
    }
    for (let y = h - reach; y < h; y++) finish(y);
    return out;
  }

  root.DarkroomOptics = {depthLayout, render};
})(globalThis);

// Native screen rasters: support.apple.com/en-us/121031 and /121032.
// Frame dimensions in mm: developer.apple.com/accessories/dimensional-drawings/,
// iPhone 16 Pro and Pro Max, sheet 1. The materials and optics are illustrated.
(function () {
  'use strict';
  const mm = n => n * 460 / 25.4;
  const models = Object.freeze({
    pro: Object.freeze({name: 'iPhone 16 Pro', width: 1206, height: 2622, bezel: Math.round(mm(2.44))}),
    max: Object.freeze({name: 'iPhone 16 Pro Max', width: 1320, height: 2868, bezel: Math.round(mm(2.36))})
  });
  const finishes = {
    natural: ['#36332e', '#756f68', '#a9a297', '#d6cfc4', '#fffaf3'],
    black:   ['#111113', '#272829', '#444446', '#737476', '#c1c1c3'],
    white:   ['#49494b', '#8b8d91', '#cacbd0', '#eeeef0', '#ffffff'],
    desert:  ['#452c21', '#875b45', '#c59a7d', '#edcdb1', '#fff6e7']
  };

  function recommend(width, height) {
    if (![width, height].every(n => Number.isSafeInteger(n) && n > 0))
      throw new RangeError('Invalid screenshot dimensions');
    const w = Math.min(width, height), h = Math.max(width, height);
    // Native, half-size and point-size screenshots have matching proportions.
    // For ambiguous resizes, favor the closest native raster. Never assert a device ID.
    function score({width, height}) {
      const aspect = Math.abs(Math.log(w * height / (h * width)));
      const size = Math.abs(Math.log(w * h / (width * height))) / 2;
      if (aspect === 0) return -1;
      // Long-edge resizes round the shorter dimension to the nearest pixel.
      const rounding = Math.abs(h * width / height - w);
      return size + 8 * aspect + (rounding <= 0.5 ? 0 : 0.11);
    }
    const model = score(models.max) < score(models.pro) ? 'max' : 'pro';
    return {model, exact: models[model].width === w && models[model].height === h};
  }

  function layout(width, height, options = {}) {
    const recommended = recommend(width, height);
    const model = options.model || recommended.model;
    if (model !== 'pro' && model !== 'max') throw new RangeError('Unknown device');
    const phone = models[model], rim = phone.bezel;
    const landscape = width > height;
    const side = landscape ? (options.side === 'right' ? 'right' : 'left') : 'top';
    const shadow = Math.max(0, Math.min(100, Number(options.shadow ?? 55)));
    if (!Number.isFinite(shadow)) throw new RangeError('Invalid shadow strength');
    const pad = shadow ? 168 : 10;
    const sw = landscape ? phone.height : phone.width;
    const sh = landscape ? phone.width : phone.height;
    const screen = {x: pad + rim, y: pad + rim, width: sw, height: sh};
    const body = {x: pad, y: pad, width: sw + 2 * rim, height: sh + 2 * rim};
    const scale = (options.fit === 'cover' ? Math.max : Math.min)(sw / width, sh / height);
    const iw = width * scale, ih = height * scale;
    const image = {x: screen.x + (sw - iw) / 2, y: screen.y + (sh - ih) / 2, width: iw, height: ih};
    const fullWidth = body.width + 2 * pad, fullHeight = body.height + 2 * pad;
    const gap = pad + Math.round(mm(7.71)) - 55;
    const island = options.island === false ? null : landscape
      ? {x: side === 'left' ? gap : fullWidth - gap - 110, y: fullHeight / 2 - 188, width: 110, height: 376}
      : {x: fullWidth / 2 - 188, y: gap, width: 376, height: 110};
    return {width: fullWidth, height: fullHeight, body, screen, image, island, model, side,
      shadow, landscape, exact: width === sw && height === sh};
  }

  // Continuous corners, tangent to the straight edge with zero curvature at the join.
  // Offset the cubic profile inwards so the glass and titanium remain concentric.
  function contour(ctx, width, height, inset) {
    const x = 151.4 - .693 * inset, y = 16.1 - .048 * inset;
    const a = 32.4 - .18 * inset, b = 67.73 - .293 * inset, c = 24.5 - .117 * inset;
    const r = 348 - inset, s = 225 - inset, t = 201.4 - .9 * inset;
    const w = width - 2 * inset, h = height - 2 * inset;
    const corners = [
      (u, v) => [w - u, v], (u, v) => [w - v, h - u],
      (u, v) => [u, h - v], (u, v) => [v, u]
    ];
    ctx.save();
    ctx.translate(inset, inset);
    ctx.beginPath();
    ctx.moveTo(r, 0);
    for (const p of corners) {
      ctx.lineTo(...p(r, 0));
      ctx.bezierCurveTo(...p(s, 0), ...p(t, 0), ...p(x, y));
      ctx.bezierCurveTo(...p(x - a, y + .322 * a), ...p(b + c, b - c), ...p(b, b));
      ctx.bezierCurveTo(...p(b - c, b + c), ...p(y + .322 * a, x - a), ...p(y, x));
      ctx.bezierCurveTo(...p(0, t), ...p(0, s), ...p(0, r));
    }
    ctx.closePath();
    ctx.restore();
  }

  function gradient(g, stops) {
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }

  function pill(ctx, x, y, w, h, radius, fill) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function shadow(ctx, {body, shadow}, scale) {
    if (!shadow) return;
    ctx.save();
    ctx.translate(body.x, body.y);
    contour(ctx, body.width, body.height, 0);
    // Canvas blur and offset are in backing pixels, independent of the transform.
    // Room for a broad ambient penumbra and a tighter contact shadow.
    for (const [blur, drop, opacity] of [[70, 36, .43], [21, 9, .36]]) {
      ctx.shadowBlur = blur * scale;
      ctx.shadowOffsetY = drop * scale;
      ctx.shadowColor = 'rgba(6,9,15,' + (shadow * opacity / 100) + ')';
      ctx.fill();
    }
    ctx.restore();
  }

  function housing(ctx, w, h, palette) {
    const [edge, dark, mid, light, gleam] = palette;
    // Only the four mechanical buttons protrude. Camera Control sits flush.
    function button(left, center, length) {
      const y = mm(center - length / 2), height = mm(length);
      const x = left ? -8 : w - 5;
      const metal = gradient(ctx.createLinearGradient(0, y, 0, y + height), [
        [0, edge], [.01, light], [.036, gleam], [.062, mid], [.55, dark],
        [.92, mid], [.969, light], [.99, dark], [1, edge]
      ]);
      pill(ctx, x, y, 13, height, 5, edge);
      pill(ctx, x + 1, y + 1, 11, height - 2, 4, metal);
      pill(ctx, left ? x + 1.5 : x + 9, y + 4, 1.6, height - 8, 1, light);
    }
    button(true, 34.08, 6.9);
    button(true, 48.23, 11.2);
    button(true, 62.43, 11.2);
    button(false, 55.33, 17.7);

    // Nested polished bevels. Two oblique reflections break up the straight rails.
    function band(inset, paint) {
      contour(ctx, w, h, inset);
      ctx.fillStyle = paint;
      ctx.fill();
    }
    const metal = gradient(ctx.createLinearGradient(w, 0, 0, h), [
      [0, light], [.035, dark], [.07, gleam], [.15, mid], [.21, light], [.3, mid],
      [.48, dark], [.64, mid], [.8, light], [.87, mid], [.95, dark], [1, light]
    ]);
    const rim = gradient(ctx.createLinearGradient(0, 0, w, h), [
      [0, mid], [.043, gleam], [.1, light], [.18, dark], [.21, gleam], [.4, light],
      [.62, mid], [.79, gleam], [.85, dark], [.95, light], [1, mid]
    ]);
    band(0, edge);
    band(1.6, mid);
    band(3, rim);
    band(5, metal);
    band(12.5, rim);
    band(14, mid);
    band(16.5, dark);
    ctx.fillStyle = dark;
    for (const y of [347, h - 366]) {
      ctx.fillRect(1, y, 17, 19);
      ctx.fillRect(w - 18, y, 17, 19);
    }
    for (const x of [367, w - 386]) ctx.fillRect(x, 1, 19, 17);
    band(18, '#141416');
    band(20, gradient(ctx.createLinearGradient(0, 0, w, h), [
      [0, '#66666a'], [.18, '#292a2f'], [.4, '#49484c'], [.66, '#121315'], [1, '#39393b']
    ]));
    band(22.5, '#030305');
    // Top earpiece slit with a recessed grille.
    pill(ctx, w / 2 - 127, 9, 254, 13, 7, dark);
    pill(ctx, w / 2 - 125, 10, 250, 11, 6, '#101013');
    ctx.fillStyle = '#3a3a3d';
    for (let x = w / 2 - 120; x <= w / 2 + 120; x += 4) ctx.fillRect(x, 13, 1.6, 4.5);
  }

  function drawIsland(ctx, island, side) {
    const {x, y, width, height} = island;
    pill(ctx, x, y, width, height, 55, '#000');
    const cx = x + width / 2 + (side === 'top' ? 129 : 0);
    const cy = y + height / 2 + (side === 'left' ? -129 : side === 'right' ? 129 : 0);
    const glass = gradient(ctx.createRadialGradient(cx - 4, cy - 4, 0, cx, cy, 27), [
      [0, '#121628'], [.25, '#161b2e'], [.5, '#070911'], [.61, '#13142a'],
      [.77, '#0c101b'], [.86, '#08090d'], [.93, '#24252b'], [1, '#050509']
    ]);
    pill(ctx, cx - 27, cy - 27, 54, 54, 27, glass);
    pill(ctx, cx - 12, cy - 12, 10, 8, 4, '#37395c');
    pill(ctx, cx + 5, cy + 6, 6, 4, 2, '#202749');
  }

  function draw(canvas, source, options = {}, maxEdge = Infinity) {
    if (source === canvas) throw new Error('Use a separate output canvas');
    if (!(maxEdge >= 1)) throw new RangeError('Invalid preview size');
    const spec = layout(source.naturalWidth || source.width, source.naturalHeight || source.height, options);
    const {body, screen, image, model, side} = spec;
    const scale = Math.min(1, Math.floor(maxEdge) / Math.max(spec.width, spec.height));
    canvas.width = Math.max(1, Math.round(spec.width * scale));
    canvas.height = Math.max(1, Math.round(spec.height * scale));
    const ctx = canvas.getContext('2d', {alpha: true});
    if (!ctx || ctx.getContextAttributes?.()?.alpha === false) throw new Error('Transparent canvas required');
    ctx.save();
    ctx.scale(scale, scale);
    shadow(ctx, spec, scale);
    ctx.save();
    ctx.translate(body.x, body.y);
    // Rotate only the hardware. Landscape screenshot pixels stay in their native order.
    if (side === 'left') ctx.transform(0, -1, 1, 0, 0, body.height);
    if (side === 'right') ctx.transform(0, 1, -1, 0, body.width, 0);
    const phone = models[model];
    const colors = Object.prototype.hasOwnProperty.call(finishes, options.color)
      ? finishes[options.color] : finishes.natural;
    housing(ctx, phone.width + 2 * phone.bezel, phone.height + 2 * phone.bezel, colors);
    ctx.restore();

    ctx.save();
    ctx.translate(body.x, body.y);
    contour(ctx, body.width, body.height, phone.bezel);
    ctx.clip();
    // Native alignment bypasses the resampler entirely. Cover crops the source so
    // very long scrolling screenshots never create huge destination rectangles.
    ctx.imageSmoothingEnabled = !spec.exact || scale !== 1;
    ctx.imageSmoothingQuality = 'high';
    const ox = screen.x - body.x, oy = screen.y - body.y;
    if (spec.exact) {
      ctx.drawImage(source, ox, oy);
    } else if (options.fit === 'cover') {
      const ratio = image.width / (source.naturalWidth || source.width);
      ctx.drawImage(source, (screen.x - image.x) / ratio, (screen.y - image.y) / ratio,
        screen.width / ratio, screen.height / ratio, ox, oy, screen.width, screen.height);
    } else {
      ctx.drawImage(source, image.x - body.x, image.y - body.y, image.width, image.height);
    }
    ctx.restore();
    if (spec.island) drawIsland(ctx, spec.island, side);
    ctx.restore();
    return spec;
  }

  const api = Object.freeze({models, recommend, layout, draw});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.DarkroomDevice = api;
})();

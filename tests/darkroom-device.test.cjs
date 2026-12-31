'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {models, recommend, layout, draw} = require('../assets/darkroom/device.js');

const screens = [
  [1179, 2556, ['base16']], [1290, 2796, ['plus16']], [1170, 2532, ['e16','e17']],
  [1206, 2622, ['pro','base17','pro17','pro18']], [1320, 2868, ['max','max17','max18']],
  [1260, 2736, ['air']], [1398, 2034, ['duoOuter']], [2007, 2853, ['duoInner']]
];

test('native screen sizes return every matching device in either orientation', () => {
  assert.equal(Object.keys(models).length, 14);
  for (const [w,h,matches] of screens) {
    for (const [x,y] of [[w,h],[h,w]]) {
      const auto = recommend(x,y);
      assert.deepEqual(auto.matches, matches);
      assert(auto.exact && !auto.byName);
      for (const id of matches) {
        const {name} = models[id];
        const named = recommend(x,y,'Screenshot - '+name+'.png');
        assert.equal(named.model,id);
        assert(named.byName);
        assert.equal(recommend(Math.round(x/2),Math.round(y/2),name).exact,false);
      }
    }
  }
  assert.equal(recommend(1206,2622,'iPhone-18-Pro-Max.png').byName,false);
  assert.equal(recommend(2556,1179,'iPhone 17.png').model,'base16');
  assert.equal(recommend(2868,1320,'iPhone_17_Pro_Max.png').model,'max17');
  assert.equal(recommend(603,1311,'iPhone17Pro.png').model,'pro17');
  assert.equal(recommend(942,2048).model,'pro');
  assert.equal(recommend(2048,943,'iPhone 18 Pro Max.jpg').model,'max18');
  for (const value of [0,-1,.5,NaN,Infinity]) {
    assert.throws(()=>recommend(value,10),RangeError);
    assert.throws(()=>layout(10,value),RangeError);
  }
  for (const model of ['other','toString','__proto__']) {
    assert.throws(()=>layout(240,320,{model}),RangeError);
  }
});

test('each native capture has integer screen coordinates and bypasses resampling', () => {
  for (const [model,phone] of Object.entries(models)) {
    for (const shadow of [0,20,100]) {
      for (const [width,height] of [[phone.width,phone.height],[phone.height,phone.width]]) {
        const canvas=recordingCanvas();
        const spec=draw(canvas,{width,height},{model,shadow});
        assert.equal(spec.model,model);
        assert.equal(spec.exact,true);
        const {screen,body,image}=spec;
        assert.deepEqual(image,screen);
        assert.deepEqual([screen.width,screen.height],[width,height]);
        assert(Object.values(screen).every(Number.isInteger));
        assert.deepEqual(canvas.calls[0].args,[screen.x,screen.y]);
        assert.equal(canvas.calls[0].rotated,false);
        assert.equal(canvas.stack.length,0);
        assert(screen.x>body.x && screen.y>body.y);
        assert(screen.x+width<body.x+body.width && screen.y+height<body.y+body.height);
        if (model!=='duoOuter') {
          assert.equal(body.width,width+2*phone.bezel);
          assert.equal(body.height,height+2*phone.bezel);
        }
        assert(body.x>8 && body.y>8);
        if (shadow) assert(body.x>=150 && body.y>=150);
      }
    }
  }
});

test('manual selection fills all four edges, including after an earlier fit-inside choice', () => {
  const eps=1e-6;
  for (const model of Object.keys(models)) {
    for (const [width,height] of [[20,20],[720,850],[980,470],[1179,2556],[1170,25000],[65535,1]]) {
      for (const position of [0,50,100]) {
        const {image,screen,cover}=layout(width,height,{model,manual:true,fit:'contain',position});
        assert(cover);
        assert(image.x<=screen.x+eps && image.y<=screen.y+eps);
        assert(image.x+image.width>=screen.x+screen.width-eps);
        assert(image.y+image.height>=screen.y+screen.height-eps);
        assert(Math.abs(image.width/image.height-width/height)<eps);
        const canvas=recordingCanvas();
        draw(canvas,{width,height},{model,manual:true,position});
        const args=canvas.calls[0].args;
        if(args.length===8) {
          const [sx,sy,sw,sh,dx,dy,dw,dh]=args;
          assert(sx>=0 && sy>=0 && sx+sw<=width+eps && sy+sh<=height+eps);
          assert.deepEqual([dx,dy,dw,dh],[screen.x,screen.y,screen.width,screen.height]);
        }
      }
    }
  }
});

test('cutout and enclosure depend on the device, even for equal-size screenshots', () => {
  const standard=layout(1206,2622,{model:'pro17'});
  const compact=layout(1206,2622,{model:'pro18'});
  assert.equal(standard.island.width,376);
  assert.equal(compact.island.width,284);
  assert.equal(compact.island.height,110);
  for(const model of ['e16','e17']) {
    const {island,screen}=layout(1170,2532,{model});
    assert.equal(island.width,485);
    assert(island.y<=screen.y);
  }
  const outer=layout(1398,2034);
  assert.equal(outer.island.width,outer.island.height);
  assert(outer.island.x>outer.width*.7);
  assert.equal(layout(2853,2007).side,'top');
  assert.equal(layout(2007,2853,{side:'right'}).side,'right');
});

test('auto mode allows either fit without stretching', () => {
  const eps = 1e-7;
  for (const [w, h, model] of [[1206, 2622, 'max'], [2868, 1320, 'pro'], [750, 1334, 'max'],
    [1, 10000, 'pro'], [1170, 24000, 'max'], [400, 400, 'pro'], [1200, 800, 'max']]) {
    for (const fit of ['cover', 'contain']) {
      const spec = layout(w, h, {model, fit});
      const {screen, image} = spec;
      assert.equal(spec.model, model);
      assert.equal(spec.exact, false);
      assert(Math.abs(image.width / image.height - w / h) < eps);
      for (const [axis, dim] of [['x','width'], ['y','height']]) {
        assert(Math.abs(2 * image[axis] + image[dim] - spec[dim]) < eps);
        assert(fit === 'cover' ? image[dim] >= screen[dim] - eps : image[dim] <= screen[dim] + eps);
      }
      assert(Math.abs(image.width - screen.width) < eps || Math.abs(image.height - screen.height) < eps);
    }
  }
});

test('landscape selector rotates the shell and island, never the source pixels', () => {
  const left = layout(2868, 1320, {side: 'left'});
  const right = layout(2868, 1320, {side: 'right'});
  assert.deepEqual(left.image, right.image);
  assert(left.island.x > left.screen.x && left.island.x < left.width / 4);
  assert.equal(left.island.x + right.island.x + right.island.width, left.width);
  assert.equal(2 * left.island.y + left.island.height, left.height);
  const top = layout(1320, 2868, {side: 'right'});
  assert.equal(top.side, 'top');
  assert.equal(top.island.y, left.island.x);
  assert.equal(top.island.width, left.island.height);
  assert.equal(layout(1206, 2622, {island: false}).island, null);
});

// Run without a native library or browser. Record the final screenshot transform.
function recordingCanvas() {
  const calls = [], stack = [];
  let tx = 0, ty = 0, rotated = false;
  const ctx = new Proxy({
    save() { stack.push([tx, ty, rotated]); },
    restore() { [tx, ty, rotated] = stack.pop(); },
    translate(x, y) { tx += x; ty += y; },
    transform() { rotated = true; },
    createLinearGradient: () => ({addColorStop() {}}),
    createRadialGradient: () => ({addColorStop() {}}),
    drawImage(source, ...args) { calls.push({source, args, tx, ty, rotated}); }
  }, {get: (target, key) => target[key] || (() => {})});
  return {calls, stack, getContext: () => ctx};
}

test('native exports skip resampling, non-native cover uses a bounded crop', () => {
  for (const side of ['left', 'right']) {
    const canvas = recordingCanvas();
    const source = {width: 2622, height: 1206};
    const {screen} = draw(canvas, source, {side});
    const {tx, ty, args, rotated} = canvas.calls[0];
    assert.equal(canvas.calls.length, 1);
    assert.equal(rotated, false);
    assert.deepEqual(args, [screen.x - tx, screen.y - ty]);
    assert.equal(canvas.stack.length, 0);
  }
  const canvas = recordingCanvas();
  const spec = draw(canvas, {width: 1170, height: 20000}, {fit: 'cover', island: false}, 900);
  const [sx, sy, sw, sh, dx, dy, dw, dh] = canvas.calls[0].args;
  assert(sx >= 0 && sy >= 0 && sx + sw <= 1170 && sy + sh <= 20000);
  assert(Math.abs(sw / sh - dw / dh) < 1e-8);
  assert.deepEqual([dx, dy, dw, dh], [spec.screen.x, spec.screen.y,
    spec.screen.width, spec.screen.height]);
  assert.equal(canvas.height, 900);
  assert.equal(canvas.width, Math.round(spec.width * 900 / spec.height));
});

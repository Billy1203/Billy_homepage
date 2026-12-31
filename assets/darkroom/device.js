// Screenshot rasters: developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/
// Enclosure, button and camera geometry (mm): developer.apple.com/accessories/dimensional-drawings/
// Artwork is drawn locally. Colors, rounding, highlights and front optics are illustrative.
(function () {
  'use strict';
  const mm = n => n * 460 / 25.4;
  const series16 = ['black','white','pink','teal','ultramarine'];
  const titanium = ['natural','blackTi','whiteTi','desert'];
  const series17 = ['mist','sage','lavender','black','white'];
  const pro17 = ['orange','navy','silver'];
  const pro18 = ['burgundy','glacier','black','silver'];
  const duo = ['night','star'];
  // Short and long edges, regardless of screenshot orientation. For the Duo
  // inner display use the 3x screenshot grid, not the 1878 x 2670 panel grid.
  function phone(label, family, width, height, colors, rim, center, islandWidth) {
    const name='iPhone '+label;
    return Object.freeze({name, family, width, height, colors:Object.freeze(colors),
      slug:name.toLowerCase().replaceAll(' ','-'), bezel:Math.round(mm(rim)),
      center:Math.round(mm(center)), islandWidth:Math.round(mm(islandWidth)),
      cutout:family==='duo'?'camera':islandWidth?'island':'notch'});
  }
  const models = Object.freeze({
    base16: phone('16','16',1179,2556,series16,3.27,8.18,20.69),
    plus16: phone('16 Plus','16',1290,2796,series16,3.27,8.19,20.76),
    pro:    phone('16 Pro','16',1206,2622,titanium,2.44,7.71,20.73),
    max:    phone('16 Pro Max','16',1320,2868,titanium,2.36,7.71,20.76),
    e16:    phone('16e','16',1170,2532,['black','white'],3.47,0,0),
    base17: phone('17','17',1206,2622,series17,2.44,7.79,20.74),
    air:    phone('Air','17',1260,2736,['sky','gold','cloud','space'],2.58,8.92,20.76),
    pro17:  phone('17 Pro','17',1206,2622,pro17,2.64,7.99,20.76),
    max17:  phone('17 Pro Max','17',1320,2868,pro17,2.56,7.91,20.76),
    e17:    phone('17e','17',1170,2532,['softPink','black','white'],3.47,0,0),
    pro18:  phone('18 Pro','18',1206,2622,pro18,2.64,7.99,15.66),
    max18:  phone('18 Pro Max','18',1320,2868,pro18,2.56,7.91,15.68),
    duoOuter: phone('Duo Outer','duo',1398,2034,duo,2.76,0,0),
    duoInner: phone('Duo Inner','duo',2007,2853,duo,3.45,0,0)
  });
  const finishes = Object.freeze({
    natural:'#b9b1a5', blackTi:'#414144', whiteTi:'#ecebe8', desert:'#dbaf91',
    black:'#39393d', white:'#e9e9e8', pink:'#ec94bd', teal:'#529b95', ultramarine:'#687bdf',
    mist:'#a6bbd4', sage:'#a4b099', lavender:'#bdb3d2', softPink:'#f4cfce',
    orange:'#e47536', navy:'#344461', silver:'#d5d7db',
    space:'#27272b', cloud:'#f6f5f1', gold:'#eadabd', sky:'#c2d7ed',
    glacier:'#87b9cc', burgundy:'#863343', night:'#292d39', star:'#efece5'
  });
  function palette(hex) {
    const rgb = hex.slice(1).match(/../g).map(v=>parseInt(v,16));
    return [-.70,-.38,0,.36,.78].map(k=>'rgb('+rgb.map(v=>
      Math.round(k<0?v*(1+k):v+(255-v)*k)).join(',')+')');
  }
  const ids=Object.keys(models);
  function dimensions(width,height) {
    if (![width,height].every(n=>Number.isSafeInteger(n)&&n>0))
      throw new RangeError('Invalid screenshot dimensions');
  }

  function recommend(width,height,filename='') {
    dimensions(width,height);
    const w=Math.min(width,height), h=Math.max(width,height);
    // Never let a filename override conflicting dimensions. Match a full device
    // token, so "iPhone 17 Pro Max" cannot also vote for 17 Pro or 17.
    const token=String(filename).toLowerCase().replace(/[_ .-]+/g,' ')
      .match(/\biphone *(?:1[678] *(?:pro *max|pro|plus|e)?|air|duo *(?:inner|outer))\b/);
    const named=token && ids.find(id=>models[id].name.toLowerCase().replaceAll(' ','')===token[0].replaceAll(' ',''));
    const matches=ids.filter(id=>models[id].width===w&&models[id].height===h);
    if (matches.length) {
      const byName=matches.includes(named);
      return {model:byName?named:matches[0],exact:true,matches,byName};
    }
    // Compare both axes at a common scale. Allow normal rounding at either
    // edge. Use size to break close ties between very similar aspect ratios.
    const ranked=ids.map(id=>{
      const {width:x,height:y}=models[id];
      const error=Math.abs(h*x/y-w);
      const size=Math.abs(Math.log(w*h/(x*y)))/2;
      const aspect=Math.abs(Math.log(w*y/(h*x)));
      const score=error<1e-7?-1:size+8*aspect+(error<=.500001?0:.11);
      return {id,score,error};
    }).sort((a,b)=>a.score-b.score);
    const hint=ranked.find(item=>item.id===named&&item.error<=.500001);
    return {model:hint?hint.id:ranked[0].id,exact:false,matches,byName:!!hint};
  }

  // All hardware is specified in its normal viewing orientation. Rotate the
  // housing and cutout rectangles together while keeping the source upright.
  function hardware(id) {
    const phone=models[id], rim=phone.bezel;
    const inner=id==='duoInner', outer=id==='duoOuter';
    const sw=inner?phone.height:phone.width, sh=inner?phone.width:phone.height;
    const left=outer?75:rim, right=outer?49:rim;
    const width=sw+left+right, height=sh+2*rim;
    const screen={x:left,y:rim,width:sw,height:sh};
    let cut;
    if (inner) cut={x:Math.round(mm(115.8))-39,y:Math.round(mm(10.55))-39,width:78,height:78};
    else if (outer) cut={x:Math.round(mm(73.39))-55,y:Math.round(mm(10.62))-55,width:110,height:110};
    else if (phone.cutout==='notch') cut={x:(width-485)/2,y:rim-1,width:485,height:102};
    else cut={x:(width-phone.islandWidth)/2,y:phone.center-55,width:phone.islandWidth,height:110};
    return {width,height,screen,cut};
  }
  function layout(width,height,options={}) {
    dimensions(width,height);
    const model=options.model??recommend(width,height).model;
    if (!ids.includes(model)) throw new RangeError('Unknown device');
    const landscape=width>height, rotated=landscape!==(model==='duoInner');
    const side=rotated?(options.side==='right'?'right':'left'):'top';
    const shadow=Math.max(0,Math.min(100,Number(options.shadow??55)));
    const position=Math.max(0,Math.min(1,Number(options.position??50)/100));
    if (!Number.isFinite(shadow)||!Number.isFinite(position)) throw new RangeError('Invalid frame settings');
    const pad=shadow?168:10, hw=hardware(model);
    const body={x:pad,y:pad,width:rotated?hw.height:hw.width,height:rotated?hw.width:hw.height};
    function orient({x,y,width:w,height:h}) {
      if (side==='left') return {x:pad+y,y:pad+hw.width-x-w,width:h,height:w};
      if (side==='right') return {x:pad+hw.height-y-h,y:pad+x,width:h,height:w};
      return {x:pad+x,y:pad+y,width:w,height:h};
    }
    const screen=orient(hw.screen), island=options.island===false?null:orient(hw.cut);
    const {width:sw,height:sh}=screen;
    const cover=options.manual===true || options.fit!=='contain';
    const scale=(cover?Math.max:Math.min)(sw/width,sh/height);
    const iw=width*scale, ih=height*scale, anchor=cover?position:.5;
    const image={x:screen.x+(sw-iw)*anchor,y:screen.y+(sh-ih)*anchor,width:iw,height:ih};
    const crop=cover&&width*sh!==height*sw?(iw-sw>ih-sh?'x':'y'):null;
    return {width:body.width+2*pad,height:body.height+2*pad,body,screen,image,hw,
      island,model,side,shadow,landscape,rotated,cover,crop,exact:width===sw&&height===sh};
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

  // The outer Duo screen meets the hinge on the left. Its inside and outside
  // corners have different radii. The open display has four equal corners.
  function outline(ctx, spec, inset, screen=false) {
    const hw=spec.hw;
    if (models[spec.model].family!=='duo') {
      contour(ctx, hw.width, hw.height, inset);
      return;
    }
    const rect=screen?hw.screen:{x:inset,y:inset,width:hw.width-2*inset,height:hw.height-2*inset};
    const {x,y,width:w,height:h}=rect;
    const r=238-inset, l=spec.model==='duoOuter'?Math.max(9,57-inset):r;
    ctx.beginPath();
    ctx.moveTo(x+l,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,l);ctx.arcTo(x,y,x+w,y,l);ctx.closePath();
  }

  function pose(ctx, {body,side}) {
    ctx.translate(body.x,body.y);
    if (side==='left') ctx.transform(0,-1,1,0,0,body.height);
    if (side==='right') ctx.transform(0,1,-1,0,body.width,0);
  }

  function shadow(ctx, spec, scale) {
    if (!spec.shadow) return;
    ctx.save();
    ctx.save();pose(ctx,spec);outline(ctx,spec,0);ctx.restore();
    // Blur and offset use backing pixels, independent of transforms.
    for (const [blur,drop,opacity] of [[70,36,.43],[21,9,.36]]) {
      ctx.shadowBlur=blur*scale;
      ctx.shadowOffsetY=drop*scale;
      ctx.shadowColor='rgba(6,9,15,'+(spec.shadow*opacity/100)+')';
      ctx.fill()
    }
    ctx.restore();
  }

  function housing(ctx, spec, colors) {
    const {width:w,height:h}=spec.hw;
    const [edge,dark,mid,light,gleam]=colors;
    const profile=models[spec.model];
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
    if (profile.family==='duo') {
      const origin=spec.model==='duoInner'?80.5:0;
      for (const pos of [44.35,57.73]) {
        const x=mm(origin+pos-5.44), length=mm(10.88);
        pill(ctx,x,-8,length,13,5,edge);
        pill(ctx,x+2,-7,length-4,6,3,light)
      }
      button(false,42.87,18.68);
    } else if (profile.cutout==='notch') {
      button(true,31.28,7.54);
      button(true,45.43,11.84);
      button(true,59.63,11.84);
      button(false,52.53,18.34);
    } else {
      const offset=profile.family!=='16' && profile.name.includes('Pro') ? .2 : 0;
      button(true,34.08+offset,6.9);
      button(true,48.23+offset,11.2);
      button(true,62.43+offset,11.2);
      button(false,(spec.model==='base17'?55.32:55.33)+offset,spec.model==='air'?17.8:17.7);
    }

    // Nested polished bevels. Two oblique reflections break up the straight rails.
    function band(inset, paint) {
      outline(ctx, spec, inset);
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
    if (profile.family==='duo') {
      if (spec.model==='duoOuter') {
        const hinge=gradient(ctx.createLinearGradient(0,0,31,0),[[0,dark],[.17,light],[.48,mid],[.92,edge],[1,dark]]);
        pill(ctx,1,48,31,h-96,10,hinge);
      } else {
        for (const y of [1,h-21]) {
          pill(ctx,w/2-90,y,180,20,6,edge);
          pill(ctx,w/2-84,y+4,168,12,4,mid);
        }
      }
      return;
    }
    // Top earpiece slit with a recessed grille.
    pill(ctx, w/2-127,9,254,13,7,dark);
    pill(ctx, w/2-125,10,250,11,6,'#101013');
    ctx.fillStyle='#3a3a3d';
    for (let x=w/2-120;x<=w/2+120;x+=4) ctx.fillRect(x,13,1.6,4.5);
  }

  function drawCutout(ctx, spec) {
    const {x,y,width:w,height:h}=spec.hw.cut;
    const kind=models[spec.model].cutout;
    let cx=x+w/2, cy=y+h/2;
    if (kind==='notch') {
      ctx.beginPath();
      ctx.moveTo(x-15,y-1);
      ctx.quadraticCurveTo(x,y-1,x,y+15);
      ctx.arcTo(x,y+h,x+w,y+h,67);
      ctx.arcTo(x+w,y+h,x+w,y,67);
      ctx.lineTo(x+w,y+15);
      ctx.quadraticCurveTo(x+w,y-1,x+w+15,y-1);
      ctx.closePath();ctx.fillStyle='#030305';ctx.fill();
      cx=x+76;
    } else {
      pill(ctx,x,y,w,h,h/2,'#000');
      if (kind==='island') cx=x+w-59;
    }
    const glass=gradient(ctx.createRadialGradient(cx-4,cy-4,0,cx,cy,27),[
      [0,'#121628'],[.25,'#161b2e'],[.5,'#070911'],[.61,'#13142a'],
      [.77,'#0c101b'],[.86,'#08090d'],[.93,'#24252b'],[1,'#050509']
    ]);
    pill(ctx,cx-27,cy-27,54,54,27,glass);
    pill(ctx,cx-12,cy-12,10,8,4,'#37395c');
    pill(ctx,cx+5,cy+6,6,4,2,'#202749');
  }

  function draw(canvas, source, options={}, maxEdge=Infinity) {
    if (source===canvas) throw new Error('Use a separate output canvas');
    if (!(maxEdge>=1)) throw new RangeError('Invalid preview size');
    const w=source.naturalWidth||source.width, h=source.naturalHeight||source.height;
    const spec=layout(w,h,options);
    const {screen,image,model}=spec, phone=models[model];
    const scale=Math.min(1,Math.floor(maxEdge)/Math.max(spec.width,spec.height));
    canvas.width=Math.max(1,Math.round(spec.width*scale));
    canvas.height=Math.max(1,Math.round(spec.height*scale));
    const ctx=canvas.getContext('2d',{alpha:true});
    if (!ctx||ctx.getContextAttributes?.()?.alpha===false) throw new Error('Transparent canvas required');
    const color=phone.colors.includes(options.color)?options.color:phone.colors[0];
    ctx.save();
    ctx.scale(scale,scale);
    shadow(ctx,spec,scale);
    ctx.save();
    pose(ctx,spec);
    housing(ctx,spec,palette(finishes[color]));
    // Current paths retain their coordinates after restore(). Rotate only the
    // hardware path, then clip the unrotated screenshot with that same path.
    outline(ctx,spec,phone.bezel,true);
    ctx.restore();
    ctx.save();
    ctx.clip();
    ctx.imageSmoothingEnabled=!spec.exact||scale!==1;
    ctx.imageSmoothingQuality='high';
    if (spec.exact) {
      ctx.drawImage(source,screen.x,screen.y);
    } else if (spec.cover) {
      // Bound the source rectangle even for very long scrolling screenshots.
      const sw=Math.min(w,screen.width*w/image.width);
      const sh=Math.min(h,screen.height*h/image.height);
      const sx=Math.max(0,Math.min(w-sw,(screen.x-image.x)*w/image.width));
      const sy=Math.max(0,Math.min(h-sh,(screen.y-image.y)*h/image.height));
      ctx.drawImage(source,sx,sy,sw,sh,screen.x,screen.y,screen.width,screen.height);
    } else {
      ctx.drawImage(source,image.x,image.y,image.width,image.height);
    }
    ctx.restore();
    if (spec.island) {
      pose(ctx,spec);
      drawCutout(ctx,spec)
    }
    ctx.restore();
    return spec;
  }

  const api=Object.freeze({models,finishes,recommend,layout,draw});
  if (typeof module!=='undefined'&&module.exports) module.exports=api;
  if (typeof globalThis!=='undefined') globalThis.DarkroomDevice=api;
})();

// Billy Classic • original sRGB rendering. The same transform runs in the
// preview, in the export worker and in the downloadable, red-fastest .cube.
(function () {
  'use strict';
  const curve = [
    [0,5], [16,12], [32,23], [56,51], [80,83], [112,122],
    [144,158], [176,191], [208,220], [232,239], [255,252]
  ];
  const clamp = x => Math.max(0, Math.min(x, 1));
  const linear = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const srgb = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1/2.4) - .055;
  // Monotone cubic Hermite spline on the neutral axis. Use the harmonic mean
  // of adjacent positive slopes so the toe and shoulder never overshoot.
  const slopes = curve.slice(1).map(([x,y],i) => (y-curve[i][1])/(x-curve[i][0]));
  const tangent = curve.map((_,i) => {
    const a = slopes[i-1], b = slopes[i];
    return !i ? b : i === slopes.length ? a : 2*a*b/(a+b);
  });
  function tone(x) {
    let i = 0;
    while (i < curve.length-2 && x > curve[i+1][0]) ++i;
    const [x0,y0] = curve[i], [x1,y1] = curve[i+1];
    const h = x1-x0, t = clamp((x-x0)/h), s = 1-t;
    return y0 + (y1-y0)*t*t*(3-2*t) + h*t*s*(s*tangent[i]-t*tangent[i+1]);
  }

  // OKLab hue sectors. Smoothly blend the chroma gains across the red seam.
  const sectors = [[0,.94],[30,1],[60,.96],[95,.87],[140,.80],[205,.79],[255,.82],[310,.87],[360,.94]];
  function gain(h) {
    let i = 1;
    while (h > sectors[i][0]) ++i;
    const [a,x] = sectors[i-1], [b,y] = sectors[i], t = (h-a)/(b-a);
    return x+(y-x)*t*t*(3-2*t);
  }
  function rgb(L,a,b) {
    const l = (L+.3963377774*a+.2158037573*b)**3;
    const m = (L-.1055613458*a-.0638541728*b)**3;
    const s = (L-.0894841775*a-1.291485548*b)**3;
    return [4.0767416621*l-3.3077115913*m+.2309699292*s,
      -1.2684380046*l+2.6097574011*m-.3413193965*s,
      -.0041960863*l-.7034186147*m+1.707614701*s];
  }
  function transform(r,g,b) {
    const l = Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
    const m = Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
    const s = Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    const L = .2104542553*l+.793617785*m-.0040720468*s;
    const A = 1.9779984951*l-2.428592205*m+.4505937099*s;
    const B = .0259040371*l+.7827717662*m-.808675766*s;
    const gray = clamp(srgb(L*L*L));
    const light = Math.cbrt(linear(tone(gray*255)/255));
    const scale = gain((Math.atan2(B,A)*180/Math.PI+360)%360);
    // Warm midtones, neutral endpoints. Ease the tint on saturated colors.
    const warm = Math.sin(Math.PI*gray)**2 / (1+5*Math.hypot(A,B));
    const a = A*scale+.004*warm, b2 = B*scale+.013*warm;
    let out = rgb(light,a,b2);
    // Fit back into sRGB by reducing chroma at fixed hue and lightness.
    const fits = c => c.every(x => x>=0 && x<=1);
    if (!fits(out)) {
      let lo=0, hi=1;
      for (let n=0;n<12;n++) {
        const mid=(lo+hi)/2;
        if (fits(rgb(light,a*mid,b2*mid))) lo=mid;
        else hi=mid;
      }
      out=rgb(light,a*lo,b2*lo);
    }
    return out.map(v => clamp(srgb(v))*255);
  }

  const N=33, R=3, G=R*N, B=G*N;
  let table;
  function lut() {
    if (table) return table;
    const axis=Array.from({length:N},(_,i)=>linear(i/(N-1)));
    table=new Float32Array(N**3*3);
    let p=0;
    for (const b of axis) for (const g of axis) for (const r of axis) {
      table.set(transform(r,g,b),p); p+=3;
    }
    return table;
  }
  function apply(data,{strength=100,ev=0}={}) {
    if (data.length%4 || !Number.isFinite(strength) || !Number.isFinite(ev)) throw new RangeError('Invalid filter parameters');
    const mix=clamp(strength/100);
    if (mix===0 && ev===0) return data;
    const table=lut(), exposure=2**Math.max(-2,Math.min(2,ev));
    const axis=Float64Array.from({length:256},(_,i)=>
      (ev ? clamp(srgb(linear(i/255)*exposure)) : i/255)*(N-1));
    const k=(1-mix)*255/(N-1);
    for (let i=0;i<data.length;i+=4) {
      const r=axis[data[i]], g=axis[data[i+1]], b=axis[data[i+2]];
      const x=Math.min(r|0,N-2), y=Math.min(g|0,N-2), z=Math.min(b|0,N-2);
      const p=x*R+y*G+z*B;
      // Tetrahedral interpolation keeps neutral pixels on the LUT diagonal.
      let a=r-x, c=g-y, d=b-z, u=R, v=G, w=B, t;
      if (a<c) {t=a;a=c;c=t;u=G;v=R}
      if (c<d) {t=c;c=d;d=t;t=v;v=w;w=t}
      if (a<c) {t=a;a=c;c=t;t=u;u=v;v=t}
      const q=p+u, j=q+v, end=j+w;
      for (let ch=0;ch<3;ch++) {
        const val=table[p+ch]*(1-a)+table[q+ch]*(a-c)+table[j+ch]*(c-d)+table[end+ch]*d;
        data[i+ch]=Math.round(k*(ch===0?r:ch===1?g:b)+mix*val);
      }
    }
    return data;
  }
  function cube() {
    const values=lut();
    const lines=['TITLE "Billy Classic"', '# sRGB in / sRGB out, 100%, 0 EV', 'LUT_3D_SIZE '+N,
      'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'];
    const f=v=>(v/255).toFixed(7);
    for (let i=0;i<values.length;i+=3) lines.push(f(values[i])+' '+f(values[i+1])+' '+f(values[i+2]));
    return lines.join('\n')+'\n';
  }
  const api={apply,cube,curve};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else globalThis.DarkroomClassic=api;
})();

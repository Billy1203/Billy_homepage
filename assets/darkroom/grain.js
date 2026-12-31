// Monochrome film grain. Generate the same exposure field in photo coordinates
// for the preview, the before/after view and each export of the same edit.
(function () {
  'use strict';
  // Radius in reference pixels, average number of overlapping grains, peak
  // luminance delta. Overlap sets coverage independently of the particle size.
  const presets = [
    null,
    {radius:1.25, coverage:2.2, light:8},
    {radius:1.70, coverage:3.2, light:12},
    {radius:2.38, coverage:4.4, light:17}
  ];

  function apply(data,w,h,level,sourceW=w,sourceH=h) {
    if (level===0) return data;
    if (!Number.isInteger(level) || !presets[level] ||
        ![w,h,sourceW,sourceH].every(n=>Number.isSafeInteger(n) && n>0) ||
        data.length!==4*w*h) throw new RangeError('Invalid grain settings');
    const {radius,coverage,light}=presets[level];
    // A common reference size keeps the texture proportional to the photograph.
    // Limit oversampling on tiny JPEGs and transient low-resolution previews.
    const edge=Math.max(w,h), ref=Math.min(1800,Math.max(sourceW,sourceH),4*edge);
    const scale=edge/ref, refScale=ref/Math.max(sourceW,sourceH);
    const width=Math.round(sourceW*refScale), height=Math.round(sourceH*refScale);
    const count=(width+10)*coverage/(Math.PI*radius*radius);
    const margin=Math.ceil(5+1/scale);
    // Only keep one strip of floating-point deltas on large phone photos.
    const rows=Math.min(h,Math.max(1,Math.floor(1048576/w)));
    const field=new Float32Array(w*rows);
    for (let top=0;top<h;top+=rows) {
      const end=Math.min(top+rows,h);
      field.fill(0);
      // Seed by reference row. Replaying the overlapping margins avoids seams
      // at strip boundaries and keeps grain stationary when zooming.
      const first=Math.max(-margin,Math.floor(top/scale)-margin);
      const last=Math.min(height+margin,Math.ceil(end/scale)+margin);
      for(let row=first;row<last;row++) {
        let state=Math.imul(row+3019,0x9e3779b1) ^ 0x5738c453;
        const random=()=>{
          state^=state<<13; state^=state>>>17; state^=state<<5;
          return (state>>>0)/4294967296;
        };
        const n=Math.floor(count+random());
        for(let j=0;j<n;j++) {
          const cx=(random()*(width+10)-5)*scale-.5, cy=(row+random())*scale-.5;
          const radiusPx=radius*scale*(.7+.6*random());
          // Smooth, irregular spots with a one-pixel sampling footprint.
          const r2=radiusPx*radiusPx+.55, r=Math.sqrt(r2), inv=1/r2;
          const gain=(random()<.5?-light:light)*radiusPx*radiusPx*inv;
          const x0=Math.max(0,Math.ceil(cx-r)), x1=Math.min(w-1,Math.floor(cx+r));
          const y0=Math.max(top,Math.ceil(cy-r)), y1=Math.min(end-1,Math.floor(cy+r));
          for(let y=y0;y<=y1;y++) {
            const base=(y-top)*w, a=1-(y-cy)*(y-cy)*inv;
            for(let x=x0;x<=x1;x++) {
              const f=a-(x-cx)*(x-cx)*inv;
              if(f>0)field[base+x]+=gain*f*f;
            }
          }
        }
      }
      for(let p=0,i=top*w*4;p<(end-top)*w;p++,i+=4) {
        if (!data[i+3]) continue;
        const r=data[i],g=data[i+1],b=data[i+2];
        const luma=(.2126*r+.7152*g+.0722*b)/255;
        // Peak in midtones. A common signed offset avoids colored speckles.
        const d=Math.round(field[p]*4*luma*(1-luma));
        data[i]=Math.min(255,Math.max(0,r+d));
        data[i+1]=Math.min(255,Math.max(0,g+d));
        data[i+2]=Math.min(255,Math.max(0,b+d));
      }
    }
    return data;
  }
  if(typeof module!=='undefined' && module.exports)module.exports={apply};
  else globalThis.DarkroomGrain={apply};
})();

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {apply,cube}=require('../assets/darkroom/classic.js');

function render(pixels,settings) {
  const data=Uint8ClampedArray.from(pixels.flat());
  assert.equal(apply(data,settings),data);
  return Array.from({length:pixels.length},(_,i)=>Array.from(data.subarray(4*i,4*i+4)));
}
const ramp=Array.from({length:256},(_,i)=>[i,i,i,i]);

test('warm midtones, monotone toe and shoulder, neutral endpoints',()=>{
  const out=render(ramp);
  assert.deepEqual(out[0],[5,5,5,0]);
  assert.deepEqual(out[255],[252,252,252,255]);
  assert.deepEqual(out[128],[146,139,132,128]);
  for(let i=1;i<256;i++) {
    assert.equal(out[i][3],i);
    for(let c=0;c<3;c++) {
      const step=out[i][c]-out[i-1][c];
      assert(step>=0 && step<=2,'Unexpected tone jump at '+i);
    }
  }
  assert(out[32][1]<32 && out[176][1]>176);
});

test('same sRGB value produces identical results across dark and bright scenes',()=>{
  const sample=[[210,30,13,200],[152,204,241,255],[111,127,76,255],[177,110,86,255]];
  const expected=[[225,44,18,200],[177,216,244,255],[128,136,88,255],[193,122,92,255]];
  assert.deepEqual(render(sample),expected);
  for(const fill of [0,12,60,198,255]) {
    const surround=Array(250).fill([fill,fill,fill,255]);
    assert.deepEqual(render([...surround,...sample,...surround]).slice(250,254),expected);
  }
});

test('strength mixes the look after linear exposure and never touches alpha',()=>{
  const pixels=Array.from({length:256},(_,n)=>[n,(37*n)%256,255-n,n]);
  assert.deepEqual(render(pixels,{strength:0}),pixels);
  const full=render(pixels), half=render(pixels,{strength:50});
  half.forEach((p,i)=>p.forEach((v,j)=>assert(Math.abs(v-(pixels[i][j]+full[i][j])/2)<=1)));
  assert.deepEqual(render([[128,128,128,40]],{strength:0,ev:1})[0],[176,176,176,40]);
  for(const ev of [-2,-.5,0,.5,2]){
    const out=render(ramp,{ev});
    for(let i=1;i<256;i++)for(let c=0;c<3;c++)assert(out[i][c]>=out[i-1][c]);
  }
  assert.throws(()=>apply(new Uint8Array(3)),RangeError);
  assert.throws(()=>render(pixels,{ev:NaN}),RangeError);
});

test('downloaded .cube uses the runtime table in red-fastest order',()=>{
  const rows=cube().trim().split('\n');
  assert.equal(rows[2],'LUT_3D_SIZE 33');
  const nodes=rows.slice(5).map(s=>s.split(' ').map(Number));
  assert.equal(nodes.length,33**3);
  for (const rgb of nodes) assert(rgb.length===3 && rgb.every(v=>v>=0 && v<=1));
  const corners=[];
  for(const b of [0,255])for(const g of [0,255])for(const r of [0,255])corners.push([r,g,b,255]);
  render(corners).forEach((pixel,i)=>{
    const index=32*((i&1)+33*((i>>1)&1)+1089*(i>>2));
    assert.deepEqual(pixel.slice(0,3),nodes[index].map(v=>Math.round(255*v)));
  });
  // Independent tetrahedron evaluation, including all six orderings.
  for (const rgb of [[20,53,119],[20,119,53],[53,20,119],[119,20,53],[119,53,20],[53,119,20]]){
    const coord=rgb.map(v=>v*32/255),fraction=coord.map(v=>v-Math.floor(v));
    const order=[0,1,2].sort((a,b)=>fraction[b]-fraction[a]);
    let index=coord.reduce((n,x,c)=>n+Math.floor(x)*33**c,0);
    const out=nodes[index].slice();
    for(const channel of order){
      const next=index+33**channel;
      for(let c=0;c<3;c++)out[c]+=fraction[channel]*(nodes[next][c]-nodes[index][c]);
      index=next;
    }
    assert.deepEqual(render([[...rgb,255]])[0].slice(0,3),out.map(v=>Math.round(v*255)));
  }
});

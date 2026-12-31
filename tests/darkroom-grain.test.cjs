'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {apply}=require('../assets/darkroom/grain.js');

function flat(w,h,level,gray=128,sourceW=w,sourceH=h){
  const data=new Uint8ClampedArray(4*w*h).fill(gray);
  for(let i=3;i<data.length;i+=4)data[i]=255;
  return apply(data,w,h,level,sourceW,sourceH);
}
function stats(level,gray=128){
  const w=480,h=320,pixels=flat(w,h,level,gray);
  let sum=0,energy=0,touched=0,adjacent=0;
  for(let i=0;i<pixels.length;i+=4){
    const d=pixels[i]-gray;
    sum+=d;energy+=d*d;
    if(d)touched++;
    if((i/4)%w)adjacent+=d*(pixels[i-4]-gray);
  }
  return {mean:sum/(w*h),rms:Math.sqrt(energy/(w*h)),touched,correlation:adjacent/energy};
}

test('off preserves bytes, and all three presets are repeatable',()=>{
  const raw=Uint8ClampedArray.of(255,0,1,42,97,124,212,227);
  const copy=raw.slice();
  assert.equal(apply(raw,2,1,0),raw);
  assert.deepEqual(raw,copy);
  for(const n of [1,2,3])assert.deepEqual(flat(193,271,n),flat(193,271,n));
  for(const n of [4,-1,1.5,NaN])assert.throws(()=>apply(raw,2,1,n),RangeError);
  assert.throws(()=>apply(raw,3,1,1),RangeError);
});

test('each successive preset increases coverage, grain size and contrast',()=>{
  const levels=[1,2,3].map(n=>stats(n));
  for (const level of levels)assert(Math.abs(level.mean)<.5);
  assert(levels[0].rms>3 && levels[2].rms<20);
  for(const [a,b] of [[levels[0],levels[1]],[levels[1],levels[2]]]){
    assert(b.touched>a.touched);
    assert(b.correlation>a.correlation+.08);
    assert(b.rms>a.rms*1.4);
  }
});

test('grain follows luminance, protects endpoints and keeps alpha and chroma intact in gamut',()=>{
  const mid=stats(3).rms;
  for(const gray of [0,255])assert.equal(stats(3,gray).touched,0);
  for(const gray of [16,239])assert(stats(3,gray).rms<mid/3);
  const data=new Uint8ClampedArray(4*256*64);
  for(let i=0;i<data.length;i+=4)data.set([100,128,156,(i/4)%256],i);
  apply(data,256,64,3);
  for(let i=0;i<data.length;i+=4){
    assert.equal(data[i+3],(i/4)%256);
    if(!data[i+3])assert.equal(data[i],100);
    assert.equal(data[i+1]-data[i],28);
    assert.equal(data[i+2]-data[i],56);
  }
});

test('preview and full-size image share a grain pattern across strip boundaries',()=>{
  const w=600,h=510;
  const large=flat(w*2,h*2,2),small=flat(w,h,2,128,w*2,h*2);
  // Compare the preview with a 2x2 box average of the rendered export.
  const seam=Math.floor(Math.floor(1048576/(w*2))/2);
  for(const [start,end] of [[0,h],[seam-2,seam+3]]){
    let cross=0,aa=0,bb=0;
    for(let y=start;y<end;y++)for(let x=0;x<w;x++){
      const i=4*(x+y*w), j=4*(2*x+4*y*w), k=j+8*w;
      const a=small[i]-128, b=(large[j]+large[j+4]+large[k]+large[k+4])/4-128;
      cross+=a*b;aa+=a*a;bb+=b*b;
    }
    assert(cross/Math.sqrt(aa*bb)>.96);
  }
});

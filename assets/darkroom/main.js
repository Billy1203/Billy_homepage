/* Darkroom · Original pixels only. No runtime dependencies or remote inference. */
(() => {
'use strict';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const icons={
  look:'M12 3a5 5 0 1 0 .01 0M7.5 11a5 5 0 1 0 .01 0M16.5 11a5 5 0 1 0 .01 0',
  device:'M9 2h6q3 0 3 3v14q0 3-3 3H9q-3 0-3-3V5q0-3 3-3ZM11 5h2m-3 14h4',
  back:'M15 5l-7 7 7 7',
  tune:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8 M9 4a2 2 0 1 0 .1 0M16 10a2 2 0 1 0 .1 0M11 16a2 2 0 1 0 .1 0',
  shrink:'M3 9h6V3M9 9L3 3m18 12h-6v6m0-6 6 6M14 4h6v6M4 14v6h6',
  split:'M12 2v20M8 5H4q-1 0-1 1v12q0 1 1 1h4M16 5h4q1 0 1 1v12q0 1-1 1h-4',
  open:'M3 9V5a1 1 0 0 1 1-1h6l3 3h7a1 1 0 0 1 1 1v2M2 10h20l-3 10H4Z',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  reset:'M3 4v6h6M4 9a9 9 0 1 1 0 7',
  original:'M2 12Q12-3 22 12 12 27 2 12ZM12 9a3 3 0 1 0 .01 0',
  focus:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M12 7a5 5 0 1 0 .01 0',
  brush:'M14 14 21 5a2 2 0 0 0-3-3L9 10m5 4-5-4M3 21c8 0 11-3 8-7-2-2-6-2-6 2s-2 5-2 5Z',
  erase:'M3 14 14 3a1 1 0 0 1 2 0l6 6-12 12H8l-5-5a1.5 1.5 0 0 1 0-2ZM8 9l7 7m-5 5h11',
  hand:'M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7-4 0-7-6l-2-4q1-3 4 0l1 2',
  diff:'M12 3a9 9 0 1 0 .01 0M12 3v18M12 8l4-4m-4 9 7-7m-7 12 8-8m-5 10 5-5',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',
  guides:'M2 6h20M2 18h20M6 2v20M18 2v20',
  ellipse:'M2 12a10 6.3 0 1 0 20 0 10 6.3 0 1 0-20 0M11 12h2',
  horizontal:'M3 7h18M3 17h18M11 12h2',vertical:'M7 3v18M17 3v18M12 11v2',
  depth:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  next:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19 19 5'
};
for(const i of all('i[data-icon]'))i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i.dataset.icon]+'"/></svg>';
const {fit,encode,compare}=DarkroomExport;
const sampleURL='../../assets/darkroom/Harbour.jpg';
const standalone=sampleURL.startsWith('data:');
$('home').hidden=standalone||location.protocol==='file:';
let english=false;
try{english=localStorage.getItem('site-language')==='en'||(!standalone&&!localStorage.getItem('site-language'))}catch{}
const t=(cn,en)=>english?en:cn;
const text=(el,str)=>{if(el.textContent!==str)el.textContent=str};
const buttonState=(name,val)=>all('[data-'+name+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[name]===String(val))));
const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const read=c=>c.getContext('2d',{willReadFrequently:true});
const dropCanvas=c=>{if(c)c.width=c.height=1};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const fmt=(w,h)=>w+' × '+h, kb=b=>b<1024?b+' B':b<1048576?Math.round(b/1024)+' KB':(b/1048576).toFixed(2)+' MB';
const segment=s=>{const a=document.createElement('span');a.textContent=s;return a};
function pair(node,a,b){node.replaceChildren(segment(a),segment(b))}
const stage=$('viewport'),frame=$('frame'),main=$('processed'),orig=$('original'),guide=$('marks'),mask=$('overlay');
let photo=null,depth=null,mode='spot',page='lens',tool='focus',fx=.5,fy=.5,enabled=true,style=1,
  guides=false,showOrig=false,showDepth=false,strokes=[],pointer=null,srcMode='original',
  zoom=1,panX=0,panY=0,overlayTimer,statusTimer,toastTimer,
  recipe=0,revision=0,loading=false,saving=false,viewId=0,timer=0,queued=null,working=false,
  result=null,last=null,dialogURL=null,dialogFile=null,
  ref=null,returned=null,report=null,wipe=.5,pairView='split',pairBusy=false,
  compareMode='edit',editPage='lens',editReady=false;
const styles=[[18,0,65],[26,83,90],[36,100,126]];
const formats=[
  ['朋友圈 · 高清','Moments · HD','2560 px',2560,93,1800,'moments-hd'],
  ['朋友圈 · 兼容','Moments · Compact','1080 px',1920,91,900,'moments-small'],
  ['小红书','REDnote','1440 px',1440,93,1200,'rednote'],
  ['微博','Weibo','2048 px',2048,94,2500,'weibo'],
  ['自定义','Custom','',2560,92,0,'custom']
];
const fields=[
  ['amount','虚化强度','Blur',0,46,26,'lensFields'],['twist','旋焦程度','Swirl',0,100,83,'lensFields'],
  ['light','光斑亮度','Highlights',0,150,90,'lensFields'],['zone','清晰范围','Focus width',0,46,16,'focusFields'],
  ['angle','旋转角度','Angle',0,180,0,'focusFields'],['ratio','焦区长宽比','Aspect ratio',10,30,25,'focusFields'],
  ['strength','滤镜强度','Intensity',0,100,100,'lookFields'],['ev','曝光补偿','Exposure',-20,20,0,'lookFields'],
  ['position','取景位置','Crop position',0,100,50,'cropFields'],
  ['shadow','投影浓度','Shadow',0,100,55,'deviceFields'],
  ['near','前景虚化','Foreground',0,100,85,'focusFields'],['quality','JPEG 质量','JPEG quality',50,100,93,'qualityFields']
];
for(const [id,cn,en,min,max,value,parent] of fields){
  const block=document.createElement('div');block.id=id+'Row';
  block.innerHTML='<div class="rangeLabel"><label for="'+id+'" data-en="'+en+'">'+cn+'</label><output id="'+id+'Val" for="'+id+'"></output></div><input type="range" min="'+min+'" max="'+max+'" id="'+id+'" value="'+value+'">';
  $(parent).append(block);
}
formats.forEach((_,index)=>{
  const b=document.createElement('button');b.dataset.format=index;
  b.onclick=()=>{applyFormat(index);request(false,40)};$('formats').append(b)
});
function track(id){
  const el=$(id),v=+el.value;
  el.style.setProperty('--p',(v-el.min)/(el.max-el.min)*100+'%');
  text($(id+'Val'),id==='ev'?(v>0?'+':'')+(v/10).toFixed(1)+' EV':id==='angle'?v+'°':id==='ratio'?(v/10).toFixed(1)+'∶1':id==='quality'?String(v):(id==='amount'?Math.round(v*100/46):v)+'%');
}
const axisFlip=document.createElement('button');axisFlip.id='axisFlip';axisFlip.className='bare';
axisFlip.dataset.en='Rotate 90°';axisFlip.textContent='旋转 90°';
$('angleRow').querySelector('.rangeLabel').append(axisFlip);
axisFlip.onclick=()=>{
  $('angle').value=(+$('angle').value+90)%180;changed();drawGuide(true)
};
// Each workspace owns its output recipe. The frame always uses the original
// screenshot, even when a lens, mask or color profile was previously active.
const finishNames={
  natural:['原色钛金属','Natural Titanium'],blackTi:['黑色钛金属','Black Titanium'],
  whiteTi:['白色钛金属','White Titanium'],desert:['沙漠色钛金属','Desert Titanium'],
  black:['黑色','Black'],white:['白色','White'],pink:['粉色','Pink'],teal:['深青色','Teal'],
  ultramarine:['群青色','Ultramarine'],mist:['青雾蓝色','Mist Blue'],sage:['鼠尾草绿色','Sage'],
  lavender:['薰衣草紫色','Lavender'],softPink:['浅粉色','Soft Pink'],orange:['星宇橙色','Cosmic Orange'],
  navy:['深蓝色','Deep Blue'],silver:['银色','Silver'],space:['深空黑色','Space Black'],
  cloud:['云白色','Cloud White'],gold:['浅金色','Light Gold'],sky:['天蓝色','Sky Blue'],
  glacier:['冰川蓝色','Glacier'],burgundy:['勃艮第酒红色','Burgundy'],night:['夜空色','Night Sky'],star:['星光白色','Star White']
};
const phones=DarkroomDevice.models;
let device,wallpaper=null,useLens=false,lookMime='jpg',curveKey='';
let classicOn=true,grainOn=false,grainLevel=2;
const grainNames=[null,['细腻','Fine'],['适中','Medium'],['粗犷','Coarse']];
const suggestDevice=()=>!photo||photo.sample?{model:'pro',matches:[]}:DarkroomDevice.recommend(photo.w,photo.h,photo.name);
function resetDevice(keepManual=false){
  $('position').value=50;
  if(keepManual&&device?.manual)return;
  const model=suggestDevice().model;
  device={model,manual:false,color:phones[model].colors[0],fit:'cover',island:true,side:'left'};
  $('shadow').value=55;
}
function chooseDevice(model,manual=true){
  const profile=phones[model];
  device.model=model;device.manual=manual;device.fit='cover';
  if(!profile.colors.includes(device.color))device.color=profile.colors[0];
  $('position').value=50;editChanged()
}
function deviceName(id){
  if(id==='duoOuter')return t('iPhone Duo 外屏','iPhone Duo Outer');
  if(id==='duoInner')return t('iPhone Duo 内屏','iPhone Duo Inner');
  return phones[id].name
}
function resetLook(){
  $('strength').value=100;$('ev').value=0;useLens=false;lookMime='jpg';
  classicOn=true;grainOn=false;grainLevel=2;
}
function lookSettings(){
  return {strength:classicOn?+$('strength').value:0,ev:classicOn?+$('ev').value/10:0,
    grain:grainOn?grainLevel:0}
}
function lookName(short=false){
  const parts=[];
  if(classicOn)parts.push(short?t('滤镜','Filter'):'Billy Classic');
  if(useLens)parts.push(t('旋焦','Swirl'));
  if(grainOn){
    const name=t(...grainNames[grainLevel]);
    parts.push(short?t('颗粒','Grain'):t(name+'颗粒',name+' grain'));
  }
  return parts.join(' + ')||(short?t('滤镜','Filter'):t('原图','Original'))
}
function lookSuffix(){
  const parts=[];
  if(classicOn)parts.push('billy-classic');
  if(grainOn)parts.push('grain-'+grainNames[grainLevel][1].toLowerCase());
  return parts.join('-')
}
function deviceSettings(){return {...device,position:+$('position').value,shadow:+$('shadow').value}}
function lookDimensions(){return fit(photo.c.width,photo.c.height,useLens?2560:4096,useLens?5200000:12000000)}
function screenSource(){
  if(!photo.sample)return photo.c;
  // Only the built-in demo gets a clock. Nothing is drawn over user photos.
  const {width:short,height:long}=phones[device.model];
  const [w,h]=device.model==='duoInner'?[long,short]:[short,long];
  if(wallpaper?.width===w&&wallpaper.height===h)return wallpaper;
  dropCanvas(wallpaper);wallpaper=canvas(w,h);
  const g=wallpaper.getContext('2d'),src=photo.c,sw=src.height*w/h;
  g.drawImage(src,(src.width-sw)*.52,0,sw,src.height,0,0,w,h);
  const fade=g.createLinearGradient(0,0,0,h);
  fade.addColorStop(0,'#071123b8');fade.addColorStop(.42,'#10142300');fade.addColorStop(.77,'#0000');fade.addColorStop(1,'#0508159e');
  g.fillStyle=fade;g.fillRect(0,0,w,h);
  g.fillStyle='#fffcf2';g.textAlign='center';
  const unit=Math.min(w,h*.46);
  g.font='500 '+Math.round(unit*.051)+'px system-ui, sans-serif';
  g.fillText('Tuesday, September 9',w/2,h*.164);
  g.font='600 '+Math.round(unit*.325)+'px system-ui, sans-serif';
  g.fillText('9:41',w/2,h*.289);
  g.lineCap='round';g.lineWidth=unit*.012;g.strokeStyle='#fffcf2';g.beginPath();
  g.moveTo(w/2-unit*.17,h-unit*.03);g.lineTo(w/2+unit*.17,h-unit*.03);g.stroke();
  return wallpaper;
}
function deviceUI(){
  if(!photo)return;
  const source=screenSource(),profile=phones[device.model];
  const plan=DarkroomDevice.layout(source.width,source.height,deviceSettings());
  const suggestion=suggestDevice();
  buttonState('family',profile.family);
  for(const key of ['model','color','fit','side'])buttonState(key,device[key]);
  for(const b of all('[data-model]')){
    const id=b.dataset.model;
    b.hidden=phones[id].family!==profile.family;
    const name=deviceName(id);
    text(b.querySelector('span'),name.slice(7));
    b.setAttribute('aria-label',name+' · '+fmt(phones[id].width,phones[id].height));
  }
  for(const b of all('[data-color]')){
    b.hidden=!profile.colors.includes(b.dataset.color);
    b.style.order=profile.colors.indexOf(b.dataset.color);
    b.title=t(...finishNames[b.dataset.color]);b.setAttribute('aria-label',b.title)
  }
  const auto=$('autoModel');
  auto.setAttribute('aria-pressed',String(!device.manual));
  text(auto,device.manual?t('恢复自动匹配','Use auto match'):t('自动匹配','Auto match'));
  const hint=$('modelHint'),matches=suggestion.matches;
  hint.hidden=photo.sample;
  if(!photo.sample){
    const candidates=matches.map(id=>deviceName(id).slice(7)).join(' · ');
    const confirmed=suggestion.byName&&suggestion.exact;
    const sourceLabel=confirmed?t('尺寸与文件名匹配','Size + filename'):matches.length>1?t('同分辨率','Same size'):
      suggestion.exact?t('尺寸匹配','Size match'):t('按比例推荐','Suggested');
    text(hint,sourceLabel+'  '+(matches.length>1&&!confirmed?candidates:deviceName(suggestion.model)))
  }
  text($('colorName'),t(...finishNames[device.color]));
  text($('deviceSize'),fmt(plan.width,plan.height)+' px');
  text($('deviceScale'),plan.exact?t('原像素 1:1','Native 1:1'):plan.crop?t('裁切铺满','Cropped to fill'):t('等比缩放','Scaled'));
  $('fitOptions').hidden=device.manual||plan.exact||source.width*plan.screen.height===source.height*plan.screen.width;
  $('sideOptions').hidden=!plan.rotated;
  $('positionRow').hidden=!plan.crop;
  text($('positionRow').querySelector('label'),plan.crop==='x'?t('横向取景','Horizontal crop'):t('纵向取景','Vertical crop'));
  const cutout=profile.cutout==='notch'?t('刘海','Notch'):profile.cutout==='camera'?t('前摄开孔','Camera cutout'):t('灵动岛','Dynamic Island');
  text($('cutoutLabel'),cutout);
  $('island').setAttribute('aria-checked',String(device.island));
  $('island').setAttribute('aria-label',cutout);
  text($('editInfo'),deviceName(device.model));
  caption();
}
function toneChart(){
  const params=lookSettings(),key=[params.strength,params.ev].join('/');
  if(curveKey===key)return;
  curveKey=key;
  const data=Uint8ClampedArray.from({length:1024},(_,i)=>i%4===3?255:i>>2);
  DarkroomClassic.apply(data,params);
  const c=$('toneChart'),g=c.getContext('2d'),w=c.width-4,h=c.height-4;
  g.clearRect(0,0,c.width,c.height);g.save();g.translate(2,2);
  g.lineWidth=2;g.strokeStyle='#303235';g.beginPath();
  for(let i=1;i<=3;i++){
    g.moveTo(w*i/4,0);g.lineTo(w*i/4,h);g.moveTo(0,h*i/4);g.lineTo(w,h*i/4)
  }
  g.stroke();g.beginPath();g.setLineDash([7,8]);g.strokeStyle='#85868a';g.moveTo(0,h);g.lineTo(w,0);g.stroke();
  g.setLineDash([]);g.lineWidth=3;g.globalCompositeOperation='screen';
  ['#eb7366','#67b588','#619ddc'].forEach((color,ch)=>{
    g.beginPath();g.strokeStyle=color;
    for(let i=0;i<=255;i++)g.lineTo(i*w/255,h-data[4*i+ch]*h/255);
    g.stroke()
  });
  g.restore()
}
function editUI(){
  const shot=page==='device',look=page==='look';
  stage.dataset.device=String(shot);
  $('editInfo').hidden=!shot&&!look;
  const moments=page==='compare'&&compareMode==='moments';
  const label=shot?t('打开截图','Open screenshot'):moments&&ref?t('选择回传图','Open saved copy'):t('打开照片','Open');
  const open=$('open');text(open.querySelector('span'),label);open.title=label;open.setAttribute('aria-label',label);
  text($('export').querySelector('span'),shot?t('导出 PNG','Export PNG'):t('导出','Export'));
  if(shot)deviceUI();
  frame.setAttribute('aria-label',page==='lens'?t('对焦','Focus'):t('预览','Preview'));
  if(look){
    buttonState('mime',lookMime);
    buttonState('grain',grainOn?grainLevel:0);
    $('grainEnabled').setAttribute('aria-checked',String(grainOn));
    $('classicEnabled').setAttribute('aria-checked',String(classicOn));
    $('classicControls').hidden=$('curvePanel').hidden=!classicOn;
    $('withLens').setAttribute('aria-checked',String(useLens));
    $('withLens').setAttribute('aria-label',t('叠加旋焦效果','Include swirl'));
    text($('editInfo'),showOrig?t('原图','Original'):lookName());
    if(photo)text($('lookSize'),fmt(...lookDimensions())+' px');
    if(classicOn)toneChart()
  }
  $('filterSource').hidden=!classicOn&&!grainOn;
  text($('filterSource'),lookName(true));
}
function editChanged(fast=false){
  revision++;result=null;showOrig=false;sync();updateLayers();request(fast,fast?24:0)
}
function releaseWallpaper(){dropCanvas(wallpaper);wallpaper=null}
// Keep the standard and e models together in the first row.
for(const id of ['base16','plus16','e16','pro','max','base17','air','e17','pro17','max17','pro18','max18','duoOuter','duoInner']){
  const profile=phones[id];
  const b=document.createElement('button');b.dataset.model=id;
  const size=document.createElement('small');text(size,fmt(profile.width,profile.height));
  b.append(segment(''),size);b.onclick=()=>chooseDevice(id);$('modelGrid').append(b)
}
for(const [color,hex] of Object.entries(DarkroomDevice.finishes)){
  const b=document.createElement('button');b.dataset.color=color;
  b.style.setProperty('--metal',hex);$('colors').append(b)
}
for(const b of all('[data-family]'))b.onclick=()=>{
  const family=b.dataset.family;
  if(family===phones[device.model].family)return;
  const ids=Object.keys(phones).filter(id=>phones[id].family===family);
  const current=phones[device.model],matches=suggestDevice().matches;
  const corresponding=ids.find(id=>phones[id].width===current.width&&phones[id].height===current.height&&
    phones[id].name.includes('Pro')===current.name.includes('Pro'));
  chooseDevice(corresponding||ids.find(id=>matches.includes(id))||ids[0])
};
$('autoModel').onclick=()=>chooseDevice(suggestDevice().model,false);
for(const key of ['color','fit','side']){
  for(const b of all('[data-'+key+']'))b.onclick=()=>{device[key]=b.dataset[key];editChanged()}
}
for(const b of all('[data-mime]'))b.onclick=()=>{lookMime=b.dataset.mime;sync()};
$('classicEnabled').onclick=()=>{classicOn=!classicOn;editChanged()};
$('grainEnabled').onclick=()=>{grainOn=!grainOn;editChanged()};
for(const b of all('[data-grain]')){
  const level=+b.dataset.grain;
  b.onclick=()=>{grainOn=true;grainLevel=level;editChanged()};
  // Use the same tonal ramp on all three chips so only the texture changes.
  const chip=b.querySelector('canvas'),w=chip.width,h=chip.height,g=read(chip);
  const ramp=g.createLinearGradient(0,h,w*.86,0);
  ramp.addColorStop(0,'#50433a');ramp.addColorStop(.52,'#a38b77');ramp.addColorStop(1,'#e0cbb0');
  g.fillStyle=ramp;g.fillRect(0,0,w,h);
  drawData(chip,w,h,DarkroomGrain.apply(rgba(chip),w,h,level));
}
$('withLens').onclick=()=>{useLens=!useLens;editChanged()};
$('island').onclick=()=>{device.island=!device.island;editChanged()};
$('lookCompress').onclick=()=>switchPage('compress');
$('openShot').onclick=()=>pick('file');
text($('anchors'),DarkroomClassic.curve.map(([x,y])=>x+'→'+y).join(' '));
$('cube').onclick=()=>{
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([DarkroomClassic.cube()],{type:'application/octet-stream'}));
  link.href=url;link.download='Billy-Classic-sRGB.cube';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000)
};
resetDevice();resetLook();

function translate(){
  document.documentElement.lang=english?'en':'zh-CN';
  all('[data-en]').forEach(el=>{if(!el.dataset.zh)el.dataset.zh=el.textContent;text(el,t(el.dataset.zh,el.dataset.en))});
  for(const b of all('[data-tool],#open,#before')){b.title=b.querySelector('span').textContent;b.setAttribute('aria-label',b.title)}
  $('enabled').setAttribute('aria-label',t('启用旋焦','Enable swirl'));
  text($('lang'),t('EN','中'));
  all('[data-format]').forEach((b,i)=>{
    const row=formats[i],label=document.createElement('small');
    label.textContent=i===1?t('短边 ≤1080','Short ≤1080'):row[2];b.replaceChildren(segment(t(...row)),label)
  });
  sync();outputUI();pairUI();
}
function sync(){
  buttonState('page',page);buttonState('tool',tool);buttonState('view',pairView);buttonState('lens',style);
  buttonState('mode',mode==='band'?(+$('angle').value>45&&+$('angle').value<=135?'vertical':'horizontal'):mode);
  buttonState('source',srcMode);buttonState('format',recipe);
  for(const p of ['lens','look','device','compress','compare'])$(p+'Panel').hidden=p!==page;
  $('tools').hidden=page!=='lens';$('compressInfo').hidden=page!=='compress';$('wipeBar').hidden=true;
  $('before').style.visibility=page==='compare'||page==='device'?'hidden':'visible';
  $('before').setAttribute('aria-pressed',String(showOrig));
  $('export').disabled=!photo||loading||saving||page==='compare';
  $('open').disabled=saving||loading;$('reset').disabled=saving||loading;
  $('enabled').setAttribute('aria-checked',String(enabled));
  $('guide').setAttribute('aria-pressed',String(guides));
  $('seeDepth').setAttribute('aria-pressed',String(showDepth));
  $('ratioRow').hidden=mode!=='spot';$('angleRow').hidden=mode==='map';
  $('nearRow').hidden=$('reverseRow').hidden=mode==='spot';$('mapEdit').hidden=mode!=='map';
  $('passRow').hidden=srcMode!=='original'||recipe===4||!photo?.jpeg;
  $('axisFlip').hidden=mode!=='spot';
  $('brushOptions').hidden=page!=='lens'||!['protect','erase'].includes(tool);
  mask.hidden=$('brushOptions').hidden||showOrig||showDepth;
  $('clear').disabled=$('undo').disabled=!strokes.length;
  for(const [id] of fields)track(id);track('size');
  editUI();
  text($('quickName'),t('导出预设','Export')+'  ·  '+t(...formats[recipe]));
  if(page==='compare')comparisonUI();
  frame.style.cursor=splitActive()?'ew-resize':tool==='hand'||page!=='lens'?'grab':'crosshair';
  $('pairLabels').hidden=!splitActive();
  $('divider').hidden=$('pairLabels').hidden;
  $('plus').disabled=zoom>=5;$('minus').disabled=zoom<=1;
  text($('zoom'),zoom===1?t('适应','Fit'):Math.round(zoom*100)+'%');
  fitStage();
}
function announce(msg){
  text($('toast'),msg);$('toast').hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').hidden=true,3900)
}
function busy(msg){
  clearTimeout(statusTimer);
  if(!msg){$('status').hidden=true;return}
  text($('status'),msg);statusTimer=setTimeout(()=>$('status').hidden=false,190)
}
function showError(e){busy('');announce(e.message||t('处理失败，请尝试较小图片','Could not process the image. Try a smaller file.'))}
function decode(url){
  return new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);
    img.onerror=()=>reject(Error(t('无法解码，请换用 JPG 或 PNG','Could not decode. Try JPEG or PNG.')));img.src=url
  });
}
async function openImage(file,limit=4096,area=12000000){
  const sample=!file,dng=/\.dng$/i.test(file?.name||'');
  let preview=null;
  if(dng)try{preview=await readDngPreview(file)}catch{throw Error(t('DNG 没有可用的 JPEG 预览，请先显影','No JPEG preview. Develop the DNG first.'))}
  const url=sample?sampleURL:URL.createObjectURL(preview?.blob||file);
  try{
    const img=await decode(url),o=preview?.orientation||1,turn=o>=5;
    const w=turn?img.naturalHeight:img.naturalWidth,h=turn?img.naturalWidth:img.naturalHeight;
    const [W,H]=fit(w,h,limit,area),c=canvas(W,H),ctx=read(c);
    const matrix=[[1,0,0,1,0,0],[-1,0,0,1,W,0],[-1,0,0,-1,W,H],[1,0,0,-1,0,H],
      [0,1,1,0,0,0],[0,1,-1,0,W,0],[0,-1,-1,0,W,H],[0,-1,1,0,0,H]];
    ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
    ctx.imageSmoothingEnabled=w!==W||h!==H;if(ctx.imageSmoothingEnabled)ctx.imageSmoothingQuality='high';
    ctx.setTransform(...matrix[o-1]);ctx.drawImage(img,0,0,turn?H:W,turn?W:H);ctx.resetTransform();
    let jpeg=false;
    if(file&&!dng){
      const bytes=new Uint8Array(await file.slice(0,3).arrayBuffer());
      jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
    }
    return {c,w,h,sample,dng,file,jpeg,name:sample?'Harbour.jpg':file.name};
  }finally{if(!sample)URL.revokeObjectURL(url)}
}
function scale(src,w,h,dest=canvas(w,h)){
  if(dest.width!==w)dest.width=w;if(dest.height!==h)dest.height=h;
  const ctx=read(dest);
  ctx.imageSmoothingEnabled=src.width!==w||src.height!==h;
  if(ctx.imageSmoothingEnabled)ctx.imageSmoothingQuality='high';
  ctx.clearRect(0,0,w,h);ctx.drawImage(src,0,0,w,h);return dest;
}
function rgba(c){return read(c).getImageData(0,0,c.width,c.height).data}
function drawData(c,w,h,data){
  c.width=w;c.height=h;const ctx=read(c),pic=ctx.createImageData(w,h);pic.data.set(data);ctx.putImageData(pic,0,0)
}
function display(img){
  scale(img,img.width,img.height,main);fitStage();updateLayers()
}
function fitStage(){
  if(!main.width||!stage.clientHeight)return;
  const fitRatio=Math.min(stage.clientWidth/main.width,stage.clientHeight/main.height);
  const w=Math.max(1,Math.round(main.width*fitRatio*zoom)),h=Math.max(1,Math.round(main.height*fitRatio*zoom));
  const mx=Math.max(0,(w-stage.clientWidth)*.5),my=Math.max(0,(h-stage.clientHeight)*.5);
  panX=clamp(panX,-mx,mx);panY=clamp(panY,-my,my);
  frame.style.width=w+'px';frame.style.height=h+'px';frame.style.left=(stage.clientWidth-w)*.5+panX+'px';frame.style.top=(stage.clientHeight-h)*.5+panY+'px';
}
function updateLayers(){
  const split=splitActive();
  orig.hidden=split?false:!showOrig||page==='compare'||page==='device';
  orig.style.clipPath=split?'inset(0 '+(1-wipe)*100+'% 0 0)':'';
  // Do not let the frame underneath show through the transparent bare side.
  main.style.clipPath=split&&compareMode==='edit'&&editPage==='device'?'inset(0 0 0 '+wipe*100+'%)':'';
  if(split){
    $('divider').style.left=wipe*100+'%';
    $('wipe').value=Math.round(wipe*100);$('wipe').style.setProperty('--p',wipe*100+'%')
  }
  mask.hidden=$('brushOptions').hidden||showOrig||showDepth;
  guide.hidden=page!=='lens'||showOrig;
}
function setZoom(q){
  zoom=clamp(q,1,5);if(zoom===1)panX=panY=0;sync();
  if(['lens','device','look'].includes(page)||(page==='compare'&&compareMode==='edit'&&editPage!=='compress'))request(false,120)
}
function drawGuide(hint=false){
  clearTimeout(overlayTimer);
  const w=guide.width,h=guide.height,g=guide.getContext('2d');g.clearRect(0,0,w,h);
  if(page!=='lens'||(!guides&&!hint))return;
  const k=w/Math.max(1,frame.clientWidth),r=+($('zone').value)*.01*Math.min(w,h),rad=+$('angle').value*Math.PI/180;
  g.save();g.translate(fx*w,fy*h);g.rotate(rad);g.strokeStyle='#fff';g.lineWidth=1.25*k;g.shadowColor='#151418c0';g.shadowBlur=2.5*k;
  g.beginPath();g.arc(0,0,8*k,0,2*Math.PI);g.stroke();g.fillStyle='#ff995e';g.beginPath();g.arc(0,0,3*k,0,2*Math.PI);g.fill();
  g.setLineDash([6*k,4*k]);g.beginPath();
  if(mode==='spot')g.ellipse(0,0,r*+$('ratio').value/10,r,0,0,2*Math.PI);
  if(mode==='band')for(const sign of [-1,1]){g.moveTo(-2*(w+h),sign*r);g.lineTo(2*(w+h),sign*r)}
  g.stroke();g.restore();
  if(!guides)overlayTimer=setTimeout(()=>drawGuide(),1050)
}
function clearOriginal(){showOrig=false;showDepth=false;updateLayers();sync()}
function lens(i){
  style=i;enabled=true;
  ['amount','twist','light'].forEach((id,j)=>$(id).value=styles[i][j]);
}
function resetLens(){
  fx=photo?.sample ? .53 : .50;fy=photo?.sample ? .635 : .50;
  mode='spot';tool='focus';showOrig=showDepth=guides=false;strokes=[];pointer=null;
  $('angle').value=0;$('near').value=85;$('zone').value=photo?.sample?16:14;
  $('ratio').value=photo?.sample?26:14;$('invert').checked=false;
  lens(1);repaint();drawGuide();sync();updateLayers();revision++
}
function setMode(value){
  if(value==='map'&&!depth){$('depthFile').click();return}
  mode=['vertical','horizontal'].includes(value)?'band':value;
  $('angle').value=value==='vertical'?90:0;$('zone').value=mode==='spot'?14:mode==='map'?5:9;
  $('invert').checked=false;enabled=true;tool='focus';clearOriginal();drawGuide(true);changed();
}
async function select(file,map=false){
  if(loading||saving||pairBusy)return;
  loading=true;cancelRequests();sync();busy(t('打开照片…','Opening…'));
  try{
    const next=await openImage(file);
    if(map){
      if(Math.abs((photo.w*next.h)/(photo.h*next.w)-1)>.02){dropCanvas(next.c);throw Error(t('请导入与照片宽高比相同的深度图','The depth map must match the photo’s aspect ratio.'))}
      dropCanvas(depth?.c);depth=next;loading=false;setMode('map');return
    }
    dropCanvas(photo?.c);dropCanvas(depth?.c);depth=null;photo=next;result=null;
    ref=returned=report=null;pairView='split';wipe=.5;
    editReady=false;compareMode='edit';
    srcMode='original';zoom=1;panX=panY=0;
    releaseWallpaper();resetDevice(true);resetLook();
    text($('filename'),next.name);$('filename').title=next.name;text($('sourceInfo'),fmt(next.w,next.h)+(next.dng?' · DNG / JPG':''));
    const [w,h]=fit(next.c.width,next.c.height,1536);
    guide.width=mask.width=w;guide.height=mask.height=h;
    scale(next.c,w,h,orig);display(orig);resetLens();
    if(next.sample)thumbnails(next.c);
  }catch(e){showError(e)}
  finally{
    loading=false;busy('');sync();if(photo){caption();pairUI();request(false,0)}
  }
}
function thumbnails(c){
  // Preview all three optical profiles on one crop, using the same lens renderer.
  for(const [i,button] of all('[data-lens]').entries()){
    const target=button.querySelector('canvas'),w=target.width,h=target.height;
    const ctx=read(target);ctx.drawImage(c,0,0,648,355,0,0,w,h);
    const dep=DarkroomOptics.depthLayout({w,h,mode:'spot',fx:.80,fy:1});
    const output=DarkroomOptics.render({w,h,src:rgba(target),dep,mode:'spot',fx:.80,fy:1,
      amount:[23,34,46][i],swirl:styles[i][1]/100,high:styles[i][2]/100,zone:.06});
    drawData(target,w,h,output)
  }
}

// Rendering is serialized. Obsolete renders never replace a newer edit.
function processJob(job){
  let pixels=job.src;
  if(job.lens){
    job.dep=DarkroomOptics.depthLayout(job);
    pixels=DarkroomOptics.render(job)
  }
  if(job.look)DarkroomClassic.apply(pixels,job.look);
  if(job.look?.grain)DarkroomGrain.apply(pixels,job.w,job.h,job.look.grain,job.sourceW,job.sourceH);
  return pixels
}
const workerSource=processJob.toString()+'\n'+`
self.onmessage = function({data}) {
  try {
    const pixels=processJob(data);
    self.postMessage({pixels},[pixels.buffer]);
  } catch(e) {self.postMessage({error:e.message})}
};`;
let thread=null,workerDisabled=false,abortThread=null;
function worker(){
  if(workerDisabled||!window.Worker)return null;
  if(!thread){
    const body=['optics','classic','grain'].map(id=>{
      const engine=$(id);
      return engine.src?'importScripts('+JSON.stringify(engine.src)+');':engine.textContent
    }).join('\n');
    const url=URL.createObjectURL(new Blob([body,'\n',workerSource],{type:'text/javascript'}));
    try{thread=new Worker(url)}catch{workerDisabled=true}finally{URL.revokeObjectURL(url)}
  }
  return thread;
}
async function compute(job){
  const runHere=()=>processJob(job);
  const th=worker();if(!th){await new Promise(resolve=>setTimeout(resolve,20));return runHere()}
  return new Promise((resolve,reject)=>{
    const clear=()=>{abortThread=null;th.onmessage=null;th.onerror=null};
    abortThread=()=>{clear();th.terminate();thread=null;reject(Error('stale'))};
    th.onmessage=e=>{clear();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.pixels)};
    th.onerror=e=>{
      e.preventDefault();clear();th.terminate();thread=null;workerDisabled=true;
      try{resolve(runHere())}catch(err){reject(err)}
    };
    // Clone inputs once so a browser refusing blob workers can still use the fallback.
    try{th.postMessage(job)}catch{clear();workerDisabled=true;th.terminate();thread=null;try{resolve(runHere())}catch(e){reject(e)}}
  })
}
function options(w,h){
  const opt={w,h,mode,fx,fy,angle:+$('angle').value,aspect:$('ratio').value/10,invert:$('invert').checked,
    amount:+$('amount').value,swirl:$('twist').value/100,high:$('light').value/100,near:$('near').value/100,zone:$('zone').value/100};
  if(mode==='map'){
    const c=scale(depth.c,w,h);opt.external=rgba(c);dropCanvas(c)
  }
  if(strokes.length){
    const c=scale(mask,w,h),pixels=rgba(c);dropCanvas(c);
    opt.protect=new Uint8Array(w*h);
    for(let i=0;i<opt.protect.length;i++)opt.protect[i]=pixels[4*i+3]
  }
  return opt;
}
async function raster(w,h,apply,mapView=false,look=null){
  const image=scale(photo.c,w,h);
  if(!apply&&!mapView&&!look)return image;
  const job=apply||mapView?options(w,h):{w,h};
  job.src=rgba(image);job.lens=apply;job.look=look;let px;
  if(look?.grain){job.sourceW=photo.c.width;job.sourceH=photo.c.height}
  if(mapView){
    const d=DarkroomOptics.depthLayout(job);px=job.src;
    for(let i=0;i<d.length;i++)px[4*i]=px[4*i+1]=px[4*i+2]=d[i]*255
  }else px=await compute(job);
  drawData(image,w,h,px);return image
}
function cancelRequests(){
  clearTimeout(timer);queued=null;viewId++;
  if(abortThread)abortThread();busy('')
}
function request(fast=false,delay=0){
  if(!photo||loading||saving||(page==='compare'&&compareMode!=='edit'))return;
  clearTimeout(timer);const id=++viewId;queued=null;
  if(page==='compress'){result=null;outputUI();if(abortThread)abortThread()}
  timer=setTimeout(()=>{queued={id,fast};run()},delay)
}
async function run(){
  if(working||!queued)return;
  working=true;const {id,fast}=queued;queued=null;
  try{
    if(page==='compare'){
      await renderEditPair(id)
    }else if(page==='device'){
      DarkroomDevice.draw(main,screenSource(),deviceSettings(),fast?740:zoom>1?3400:1800);
      fitStage();updateLayers()
    }else if(page==='compress'){
      busy(t('正在编码…','Encoding…'));
      const entry=await produce(srcMode,id);
      if(id!==viewId)return;
      await presentOutput(entry,id);
    }else{
      const [w,h]=fit(photo.c.width,photo.c.height,fast?490:zoom>1?1536:1100);
      if(!fast)busy(t('正在渲染…','Rendering…'));
      const c=page==='look'?await raster(w,h,useLens,false,lookSettings()):await raster(w,h,enabled,showDepth);
      if(id===viewId){display(c);if(guides)drawGuide(true)}
      dropCanvas(c)
    }
  }catch(e){if(id===viewId)showError(e)}
  finally{working=false;if(id===viewId)busy('');if(queued)run()}
}
function changed(fast=false){
  revision++;result=null;enabled=true;showOrig=false;showDepth=false;sync();updateLayers();request(fast,fast?20:0)
}
function applyFormat(i){
  recipe=i;
  if(i!==4){
    const f=formats[i];$('edge').value=f[3];$('quality').value=f[4];$('kb').value=f[5]||'';$('pass').checked=true;
  }
  sync()
}
function settings(source){
  const look=source==='look'?lookSettings():null,apply=source==='lens'||(!!look&&useLens);
  const max=clamp(Math.round(+$('edge').value||2560),1,4096),quality=clamp(+$('quality').value,50,100)/100;
  const budget=clamp(Math.round(+$('kb').value),0,50000);
  const edge=recipe===1?Math.min(max,Math.floor(1080*Math.max(photo.w,photo.h)/Math.min(photo.w,photo.h))):max;
  const [w,h]=fit(photo.c.width,photo.c.height,apply?Math.min(edge,2560):edge,apply?5200000:12000000);
  const keep=source==='original'&&photo.jpeg&&$('pass').checked&&recipe!==4&&photo.w===w&&photo.h===h&&(!budget||photo.file.size<=budget*1024);
  return {w,h,apply,look,quality,budget,keep,key:[revision,source,apply,w,h,budget,quality,recipe,keep].join('-')}
}
async function produce(source,id){
  const {w,h,budget,quality,keep,key,apply,look}=settings(source);
  const suffix=[formats[recipe][6],apply&&'swirl',look&&lookSuffix()].filter(Boolean).join('-');
  const name=photo.name.replace(/\.[^.]+$/,'')+'-'+suffix+'.jpg';
  if(result?.key===key)return result;
  if(keep)return {width:w,height:h,quality:null,kept:true,key,blob:photo.file,name,met:true};
  const c=await raster(w,h,apply,false,look);
  try{
    if(id!==viewId)throw Error('stale');
    const encoded=await encode(c,{quality,maxKB:budget});
    return {...encoded,key,name,kept:false}
  }finally{dropCanvas(c)}
}
async function png(c){
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
  if(!blob?.size||blob.type!=='image/png')throw Error(t('PNG 编码失败','PNG encoding failed'));
  return {width:c.width,height:c.height,met:true,blob};
}
async function fullOutput(){
  const shot=page==='device',asPNG=shot||lookMime==='png';
  const c=shot?canvas(1,1):await raster(...lookDimensions(),useLens,false,lookSettings());
  try{
    if(shot)DarkroomDevice.draw(c,screenSource(),deviceSettings());
    const out=asPNG?await png(c):await encode(c,{quality:.96});
    const suffix=shot?phones[device.model].slug:[lookSuffix(),useLens&&'swirl'].filter(Boolean).join('-')||'original';
    const name=photo.name.replace(/\.[^.]+$/,'')+'-'+suffix+(asPNG?'.png':'.jpg');
    return {...out,name,shot,full:true}
  }finally{dropCanvas(c)}
}
function resultLabel(r){return fmt(r.width,r.height)+'  ·  '+kb(r.blob.size)+(r.quality?'  ·  Q'+Math.round(r.quality*100):'')}
function note(r){
  if(r.shot)return t('透明背景','Transparent background');
  if(r.full)return lookName()+' · sRGB'+(photo?.dng?' · DNG / JPG':'');
  if(!r.met)return t('未达到体积上限，请调整设置。','Over the file cap. Adjust the settings.');
  if(r.kept)return t('沿用原文件，保留原始元数据。','Unchanged JPEG, including its metadata.');
  return (photo?.dng?t('来自 DNG 预览。','From the DNG preview. '):'')+(recipe<2?t('朋友圈仍可能重新编码。','Moments may re-encode the file.'):'');
}
function outputUI(){
  $('downloadNow').disabled=!result||saving||loading;
  if(!result){
    text($('resultInfo'),'—');text($('saved'),'');text($('resultNote'),'');text($('compressInfo'),'');return
  }
  const r=result;
  text($('compressInfo'),resultLabel(r));
  pair($('resultInfo'),fmt(r.width,r.height)+' px',kb(r.blob.size)+(r.quality?' · Q'+Math.round(100*r.quality):''));
  const original=photo?.file?.size;
  const reduction=original?Math.round(100*(1-r.blob.size/original)):0;
  text($('saved'),r.kept?t('未重编码','Unchanged'):!original?'':(reduction>0?'−':reduction<0?'+':'')+Math.abs(reduction)+'%');
  text($('resultNote'),note(r))
}
async function presentOutput(r,id){
  const im=await openImage(r.blob,1800,3200000);
  if(id===viewId){result=r;display(im.c);outputUI()}
  dropCanvas(im.c)
}
function modal(r){
  const mime=r.blob.type==='image/png'?'PNG':'JPG';
  text($('dialogTitle'),t('导出 ','Export ')+mime);
  text($('saveLabel'),t('保存 ','Save ')+mime);
  $('outputImage').dataset.device=String(!!r.shot);$('setFormat').hidden=!!r.shot;
  if(dialogURL)URL.revokeObjectURL(dialogURL);
  dialogURL=URL.createObjectURL(r.blob);$('outputImage').src=dialogURL;
  pair($('dialogData'),fmt(r.width,r.height)+' px',kb(r.blob.size)+(r.quality?' · Q'+Math.round(r.quality*100):''));
  text($('dialogNote'),note(r));$('download').href=dialogURL;$('download').download=r.name;
  $('share').hidden=true;dialogFile=null;
  try{
    dialogFile=new File([r.blob],r.name,{type:r.blob.type||'image/jpeg'});
    $('share').hidden=!(navigator.canShare&&navigator.canShare({files:[dialogFile]}))
  }catch{}
  last=r;ref={file:r.blob,name:r.name,w:r.width,h:r.height};returned=report=null;
  const dialog=$('dialog');
  if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
}
function closeModal(){
  if($('dialog').close)$('dialog').close();else $('dialog').removeAttribute('open');
}
function releaseModal(){
  if(dialogURL)URL.revokeObjectURL(dialogURL);
  $('outputImage').removeAttribute('src');$('download').removeAttribute('href');dialogURL=dialogFile=null
}
async function save(){
  if(saving||loading||!photo||page==='compare')return;
  const direct=page==='device'||page==='look';
  const source=page==='lens'?(enabled?'lens':'original'):page==='look'?'look':srcMode;
  const asPNG=page==='device'||(page==='look'&&lookMime==='png');
  cancelRequests();const id=viewId;saving=true;sync();$('downloadNow').disabled=true;
  document.querySelector('main').inert=true;$('tabs').inert=true;busy(asPNG?t('生成 PNG…','Preparing PNG…'):t('生成 JPG…','Preparing JPEG…'));
  try{
    const entry=direct?await fullOutput():await produce(source,id);
    if(id!==viewId)return;
    if(!direct)result=entry;
    srcMode=source;modal(entry);
  }catch(e){if(id===viewId)showError(e)}
  finally{
    saving=false;document.querySelector('main').inert=false;$('tabs').inert=false;busy('');sync();outputUI();
    if(page==='compress'){if(result)presentOutput(result,viewId).catch(showError)}else request()
  }
}
$('export').onclick=save;
$('downloadNow').onclick=()=>{if(result){modal(result);$('download').click()}};
$('close').onclick=closeModal;$('dialog').onclose=releaseModal;
$('setFormat').onclick=()=>{closeModal();switchPage('compress',true)};
$('share').onclick=async()=>{try{await navigator.share({files:[dialogFile]})}catch(e){if(e.name!=='AbortError')announce(t('请使用保存按钮','Use the save button'))}};
$('dialog').onclick=e=>{if(e.target===$('dialog')){const rect=e.target.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeModal()}};

// Keep the user's two files independent of the live before/after preview.
// The current edit is always re-rendered, even if its last preview was queued.
function splitActive(){
  return page==='compare'&&pairView==='split'&&(compareMode==='edit'?editReady:!!report);
}
function comparisonUI(){
  const edit=compareMode==='edit',active=splitActive();
  buttonState('compare',compareMode);
  $('editPair').hidden=!edit;$('momentsPair').hidden=edit;
  $('pairTools').hidden=edit||!report;$('wipeBar').hidden=!active;
  for(const b of all('[data-compare]'))b.disabled=loading||pairBusy;
  $('wipe').setAttribute('aria-label',t('对比分界线','Comparison divider'));
  if(active)frame.setAttribute('aria-label',t('拖动分界线对比','Drag to compare'));
  if(edit&&editPage==='device')stage.dataset.device='true';
  const names={lens:t('旋焦','Swirl'),look:lookName(),
    device:deviceName(device.model),compress:t('压缩','Compression')};
  text($('editName'),names[editPage]);
  text($('editSource'),editPage==='device'&&photo.sample?t('锁屏示例','Lock screen demo'):photo.name);
  text($('leftTag'),edit?t('A  ·  原图','A  ·  Original'):t('A  ·  发布前','A  ·  Before'));
  text($('rightTag'),edit?t('B  ·  当前效果','B  ·  Current'):t('B  ·  朋友圈','B  ·  Moments'));
}
async function renderEditPair(id){
  busy(t('生成对比…','Preparing comparison…'));
  if(editPage==='device'){
    const source=screenSource();
    const maxEdge=zoom>1?3400:1800;
    const plan=DarkroomDevice.draw(main,source,deviceSettings(),maxEdge);
    orig.width=main.width;orig.height=main.height;
    const g=read(orig),{screen:s,image:a}=plan;
    const scale=Math.min(1,maxEdge/Math.max(plan.width,plan.height));
    // Match the crop on both sides. The original is a bare rectangular screen.
    g.save();g.scale(scale,scale);g.beginPath();g.rect(s.x,s.y,s.width,s.height);g.clip();
    g.imageSmoothingQuality='high';g.drawImage(source,a.x,a.y,a.width,a.height);g.restore();
  }else{
    let current;
    if(editPage==='compress'){
      const entry=await produce(srcMode,id);
      if(id!==viewId)return;
      result=entry;current=(await openImage(entry.blob,1800,3200000)).c;
    }else{
      const [w,h]=fit(photo.c.width,photo.c.height,zoom>1?1536:1100);
      current=editPage==='look'?await raster(w,h,useLens,false,lookSettings()):await raster(w,h,enabled);
    }
    try{
      if(id!==viewId)return;
      // Match preview sampling for before/after. For compression, retain source detail.
      const size=editPage==='compress'?fit(photo.c.width,photo.c.height,1800):[current.width,current.height];
      scale(photo.c,...size,orig);
      scale(current,current.width,current.height,main)
    }finally{dropCanvas(current)}
  }
  editReady=true;sync();updateLayers()
}
function showComparison(mode){
  if(pairBusy||loading||page!=='compare')return;
  cancelRequests();compareMode=mode;editReady=false;pairView='split';wipe=.5;
  zoom=1;panX=panY=0;pointer=null;
  if(mode==='edit'){
    request()
  }else{
    if(!ref&&photo.file&&!photo.dng)ref={file:photo.file,name:photo.name,w:photo.w,h:photo.h};
    if(report)pairDisplay();
    else if(ref||returned)setPair(ref?'ref':'ret',ref?.file||returned.file);
    else scale(photo.c,...fit(photo.c.width,photo.c.height,1536),main);
  }
  sync();caption();updateLayers();pairUI()
}

// Compare the actual export against a saved copy. Extra metadata bytes alone
// do not mean the decoded image has changed. Never assign PSNR to resized data.
const describe=f=>f?fmt(f.w,f.h)+' · '+kb(f.file.size):t('选择文件','Choose a file');
async function sameFile(a,b){
  if(a.size!==b.size)return false;
  for(let p=0;p<a.size;p+=262144){
    const arrays=await Promise.all([a,b].map(async f=>new Uint8Array(await f.slice(p,p+262144).arrayBuffer())));
    for(let i=0;i<arrays[0].length;i++)if(arrays[0][i]!==arrays[1][i])return false
  }
  return true
}
function pairUI(){
  text($('refInfo'),describe(ref));text($('retInfo'),describe(returned));
  if(last&&ref?.file===last.blob)text($('refInfo'),t('上次导出 · ','Last export · ')+describe(ref));
  $('last').hidden=!last||ref?.file===last.blob;
  $('chooseRef').disabled=$('chooseReturn').disabled=pairBusy;
  const root=$('metrics');root.hidden=compareMode!=='moments'||!report;root.replaceChildren();
  for(const b of all('[data-view]'))b.disabled=!report||(b.dataset.view==='diff'&&!report.stats);
  if(root.hidden)return;
  const {stats,exact,sized}=report;
  const h=document.createElement('h2');
  h.textContent=exact?t('文件完全一致','Identical files'):sized?t('分辨率发生变化','Resolution changed'):
    !stats?t('文件内容变化','File differs'):stats.identical?t('文件不同，像素一致','Different file, same pixels'):t('解码像素发生变化','Decoded pixels changed');
  root.append(h);
  const stat=(name,v)=>{const row=document.createElement('div');row.className='stat';const b=document.createElement('b');b.textContent=v;row.append(segment(name),b);root.append(row)};
  const pct=(returned.file.size/ref.file.size-1)*100;
  stat(t('体积变化','File size'),(pct>0?'+':'')+pct.toFixed(1)+'%');
  stat(t('分辨率','Resolution'),sized?fmt(returned.w,returned.h):t('相同','Same'));
  if(stats){
    stat(t('变化的像素','Changed pixels'),stats.changedPercent>0&&stats.changedPercent<.01?'<0.01%':stats.changedPercent.toFixed(2)+'%');
    stat(t('平均绝对误差','Mean absolute error'),stats.mae.toFixed(3));
    stat('PSNR',stats.identical?'∞ dB':stats.psnr.toFixed(2)+' dB');
  }else{
    const msg=document.createElement('p');msg.className='small';
    msg.textContent=sized?t('尺寸不同，仅作视觉对比。','Different sizes. Visual comparison only.'):t('大图仅比较文件和预览。','Large images use file and preview comparison only.');
    root.append(msg)
  }
  if(sized&&Math.max(returned.w,returned.h)<=4096){
    const b=document.createElement('button');b.className='wide';b.textContent=t('将回传长边用于压缩','Use returned long edge');
    b.onclick=()=>{applyFormat(4);$('edge').value=Math.max(returned.w,returned.h);$('kb').value='';switchPage('compress',true)};root.append(b)
  }
}
function pairDisplay(){
  if(!report)return;
  scale(report.a,report.a.width,report.a.height,orig);
  if(pairView==='diff'&&report.stats){
    const data=rgba(report.a),other=rgba(report.b);
    for(let i=0;i<data.length;i+=4)for(let k=0;k<3;k++)data[i+k]=6*Math.abs(data[i+k]-other[i+k]);
    drawData(main,orig.width,orig.height,data)
  }else display(report.b);
  sync();updateLayers()
}
async function setPair(which,file){
  if(page!=='compare'||compareMode!=='moments'||pairBusy||saving||loading||!file)return;
  pairBusy=true;sync();pairUI();busy(t('读取文件…','Reading files…'));
  try{
    const src=await openImage(file);
    if(src.dng){dropCanvas(src.c);throw Error(t('请用实际发布的静态图片对比','Choose the still image you posted.'))}
    if(page!=='compare'){dropCanvas(src.c);return}
    const item={file,w:src.w,h:src.h,name:file===last?.blob?last.name:file.name||'A.jpg'};
    const left=which==='ref'?item:ref,right=which==='ret'?item:returned;
    if(!left||!right){
      ref=left;returned=right;report=null;
      scale(src.c,...fit(src.c.width,src.c.height,1600),main);
      dropCanvas(src.c);fitStage();return
    }
    const second=await openImage(which==='ref'?right.file:left.file);
    const a=which==='ref'?src:second,b=which==='ref'?second:src;
    try{
      const exact=await sameFile(left.file,right.file);
      if(page!=='compare')return;
      const sized=a.w!==b.w||a.h!==b.h;
      const full=a.w===a.c.width&&a.h===a.c.height&&b.w===b.c.width&&b.h===b.c.height;
      const stats=!sized&&full?compare(rgba(a.c),rgba(b.c)):null;
      const [W,H]=fit(a.c.width,a.c.height,1800);
      const ca=scale(a.c,W,H),cb=canvas(W,H),ctx=read(cb);
      const z=Math.min(W/b.c.width,H/b.c.height),ww=b.c.width*z,hh=b.c.height*z;
      ctx.fillStyle='#121213';ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=ww!==b.c.width||hh!==b.c.height;
      ctx.imageSmoothingQuality='high';ctx.drawImage(b.c,(W-ww)/2,(H-hh)/2,ww,hh);
      report={stats,exact,sized,a:ca,b:cb};ref=left;returned=right;pairView='split';wipe=.5;
      zoom=1;panX=panY=0;pairDisplay();
    }finally{dropCanvas(a.c);dropCanvas(b.c)}
  }catch(e){showError(e)}
  finally{busy('');pairBusy=false;sync();updateLayers();pairUI();caption()}
}
function caption(){
  if(!photo)return;
  if((page==='device'||(page==='compare'&&compareMode==='edit'&&editPage==='device'))&&photo.sample){
    const demo=DarkroomDevice.models[device.model],label=t('锁屏示例','Lock screen demo');
    text($('filename'),label);$('filename').title=label;text($('sourceInfo'),device.model==='duoInner'?fmt(demo.height,demo.width):fmt(demo.width,demo.height))
  }else if(page==='compare'&&compareMode==='moments'){
    const a=ref?.name||'A',b=returned?.name||'B';
    text($('filename'),a+'  /  '+b);$('filename').title=a+' / '+b;text($('sourceInfo'),'');
  }else{
    text($('filename'),photo.name);$('filename').title=photo.name;
    text($('sourceInfo'),fmt(photo.w,photo.h)+(photo.dng?' · DNG / JPG':''))
  }
}
const routes={lens:'',look:'#filter',device:'#screenshot',compress:'#compress',compare:'#compare'};
function loadRoute(){
  const match=Object.keys(routes).find(p=>routes[p]===(location.hash||''));
  if(match&&match!==page)switchPage(match)
}
function switchPage(next,keepSource=false){
  if(saving||loading||pairBusy||!photo)return;
  if(next===page){if(next==='compress')request();return}
  const prev=page;
  if((prev==='device'&&next!=='compare')||(prev==='compare'&&next!=='device'))releaseWallpaper();
  if(location.protocol!=='file:'&&window.history&&location.hash!==routes[next]){
    try{window.history.replaceState(null,'',location.pathname+location.search+routes[next])}catch{}
  }
  cancelRequests();page=next;zoom=1;panX=panY=0;showOrig=showDepth=false;tool='focus';pointer=null;
  if(page==='compare'){
    editPage=prev;showComparison('edit');
  }else{
    if(prev==='compare'){scale(photo.c,...fit(photo.c.width,photo.c.height,1536),orig);display(orig)}
    if(page==='compress'&&!keepSource&&!(prev==='compare'&&editPage==='compress')){
      srcMode=(prev==='compare'?editPage:prev)==='look'?'look':'original'
    }
    if(page==='compress'&&srcMode==='look'&&!classicOn&&!grainOn)srcMode=useLens?'lens':'original';
    if(page==='lens')drawGuide();
    request()
  }
  sync();caption();updateLayers();document.querySelector('aside').scrollTop=0;
  if(innerWidth<=800)window.scrollTo(0,0)
}
function pick(which){
  const el=$(which);el.value='';el.click()
}
function bindInput(id,cb){
  $(id).onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)cb(f)}
}
bindInput('file',file=>select(file));bindInput('depthFile',file=>select(file,true));
bindInput('refFile',f=>setPair('ref',f));bindInput('returnFile',f=>setPair('ret',f));
$('chooseRef').onclick=()=>pick('refFile');$('chooseReturn').onclick=()=>pick('returnFile');
$('last').onclick=()=>{if(last)setPair('ref',last.blob)};
$('backEdit').onclick=()=>switchPage(editPage,true);
$('wipe').oninput=()=>{if(splitActive()){wipe=+$('wipe').value/100;updateLayers()}};
all('[data-compare]').forEach(b=>b.onclick=()=>{if(compareMode!==b.dataset.compare)showComparison(b.dataset.compare)});
$('open').onclick=()=>pick(page==='compare'&&compareMode==='moments'?(ref?'returnFile':'refFile'):'file');$('pickDepth').onclick=()=>pick('depthFile');
$('quickPreset').onclick=()=>{srcMode=enabled?'lens':'original';switchPage('compress',true)};
all('[data-page]').forEach(b=>b.onclick=()=>switchPage(b.dataset.page));
all('[data-lens]').forEach(b=>b.onclick=()=>{lens(+b.dataset.lens);changed()});
all('[data-source]').forEach(b=>b.onclick=()=>{srcMode=b.dataset.source;clearOriginal();request()});
all('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
all('[data-view]').forEach(b=>b.onclick=()=>{pairView=b.dataset.view;pairDisplay()});
all('[data-tool]').forEach(b=>b.onclick=()=>{
  tool=b.dataset.tool;const depthWasVisible=showDepth;clearOriginal();
  if(tool==='hand'&&zoom===1)setZoom(2);if(depthWasVisible)request()
});
$('lang').onclick=()=>{
  english=!english;try{localStorage.setItem('site-language',english?'en':'zh')}catch{}
  translate();caption()
};
$('enabled').onclick=()=>{enabled=!enabled;showOrig=showDepth=false;sync();updateLayers();request()};
$('guide').onclick=()=>{guides=!guides;sync();drawGuide()};
$('seeDepth').onclick=()=>{showDepth=!showDepth;showOrig=false;sync();updateLayers();request()};
$('before').onclick=()=>{showOrig=!showOrig;sync();updateLayers()};
$('invert').onchange=()=>changed();
$('pass').onchange=()=>request(false,100);
$('reset').onclick=()=>{
  if(!photo||pairBusy)return;
  zoom=1;panX=panY=0;showOrig=showDepth=false;
  if(page==='lens')resetLens();
  if(page==='device')resetDevice();
  if(page==='look'){resetLook();revision++;result=null}
  if(page==='compress'){srcMode='original';applyFormat(0)}
  if(page==='compare'){
    if(compareMode==='moments')report=returned=ref=null;
    showComparison(compareMode);return
  }
  sync();updateLayers();request()
};
$('zoom').onclick=()=>setZoom(1);
$('minus').onclick=()=>setZoom(zoom-.5);$('plus').onclick=()=>setZoom(zoom+.5);
$('size').oninput=()=>track('size');
for(const [id] of fields){
  const el=$(id);el.oninput=()=>{
    track(id);
    if(['strength','ev','shadow','position'].includes(id)){editChanged(true);return}
    if(id==='quality'){
      $('pass').checked=false;applyFormat(4);request(false,320);return
    }
    if(['amount','twist','light'].includes(id))style=-1;
    else drawGuide(true);
    changed(true)
  };
  el.onchange=()=>request(false,30)
}
for(const id of ['edge','kb']){
  $(id).oninput=()=>{applyFormat(4);request(false,450)};
  $(id).onchange=()=>{
    $(id).value=id==='edge'?clamp(Math.round(+$(id).value||2560),1,4096):clamp(Math.round(+$(id).value),0,50000)||'';
    request(false,50)
  }
}
function stroke(s,start=0){
  const ctx=mask.getContext('2d'),w=mask.width,h=mask.height,r=Math.max(1,s.size*Math.min(w,h)*.005);
  ctx.globalCompositeOperation=s.erase?'destination-out':'source-over';
  const dab=(x,y)=>{
    const grad=ctx.createRadialGradient(x,y,.55*r,x,y,r);
    grad.addColorStop(0,'#ff8345');grad.addColorStop(1,'#ff834500');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r)
  };
  for(let i=start;i<s.pts.length;i++){
    const [x,y]=s.pts[i];
    if(!i){dab(x*w,y*h);continue}
    const [a,b]=s.pts[i-1],n=Math.ceil(Math.hypot((x-a)*w,(y-b)*h)/(.3*r));
    for(let j=1;j<=n;j++)dab((a+(x-a)*j/n)*w,(b+(y-b)*j/n)*h)
  }
  ctx.globalCompositeOperation='source-over'
}
function repaint(){mask.getContext('2d').clearRect(0,0,mask.width,mask.height);for(const s of strokes)stroke(s)}
$('undo').onclick=()=>{strokes.pop();repaint();changed()};
$('clear').onclick=()=>{strokes=[];repaint();changed()};
function xy(e){
  const b=frame.getBoundingClientRect();
  return [clamp((e.clientX-b.left)/b.width,0,.999999),clamp((e.clientY-b.top)/b.height,0,.999999)]
}
function drag(e){
  if(!pointer||pointer.id!==e.pointerId)return;
  const point=xy(e);
  if(pointer.type==='split'){wipe=point[0];updateLayers()}
  else if(pointer.type==='pan'){panX=pointer.px+e.clientX-pointer.x;panY=pointer.py+e.clientY-pointer.y;fitStage()}
  else if(pointer.type==='focus'){
    [fx,fy]=point;showOrig=false;enabled=true;revision++;result=null;updateLayers();drawGuide(true);sync();request(true,12)
  }else{
    const s=pointer.s;s.pts.push(point);stroke(s,s.pts.length-1)
  }
}
frame.onpointerdown=e=>{
  if(!photo||loading||saving||pointer||e.button>0)return;
  const split=splitActive();
  const type=split?'split':page!=='lens'||tool==='hand'?'pan':tool;
  frame.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,type,x:e.clientX,y:e.clientY,px:panX,py:panY};
  if(type==='protect'||type==='erase'){
    pointer.s={pts:[],size:+$('size').value,erase:type==='erase'};strokes.push(pointer.s);sync()
  }
  drag(e)
};
frame.onpointermove=drag;
frame.onlostpointercapture=frame.onpointerup=frame.onpointercancel=e=>{
  if(!pointer||pointer.id!==e.pointerId)return;
  const type=pointer.type;pointer=null;
  if(type==='focus')request();
  else if(type==='protect'||type==='erase')changed()
};
frame.onkeydown=e=>{
  const delta=e.shiftKey ? .04 : .01;
  const [x,y]=({ArrowUp:[0,-delta],ArrowDown:[0,delta],ArrowLeft:[-delta,0],ArrowRight:[delta,0]})[e.key]||[];
  if(x==null||!photo)return;
  e.preventDefault();
  if(page==='lens'){fx=clamp(fx+x,0,1);fy=clamp(fy+y,0,1);drawGuide(true);changed()}
  else if(splitActive()){wipe=clamp(wipe+x-y,0,1);updateLayers()}
};
window.addEventListener('resize',()=>{fitStage();drawGuide()});
if(window.ResizeObserver)new ResizeObserver(fitStage).observe(stage);
window.addEventListener('dragover',e=>{e.preventDefault();if(!saving&&!loading)$('drop').hidden=false});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('drop').hidden=true});
window.addEventListener('drop',e=>{
  e.preventDefault();$('drop').hidden=true;const f=e.dataTransfer.files[0];
  if(!f||saving||loading||$('dialog').open)return;
  if(page==='compare'&&compareMode==='moments')setPair(ref?'ret':'ref',f);else select(f)
});
window.addEventListener('paste',e=>{
  if(e.target.tagName==='INPUT'||$('dialog').open)return;
  const f=e.clipboardData?.files[0];if(f&&f.type.startsWith('image/')){e.preventDefault();if(page==='compare'&&compareMode==='moments')setPair(ref?'ret':'ref',f);else select(f)}
});
window.addEventListener('hashchange',loadRoute);
translate();select(null).then(loadRoute);
})();

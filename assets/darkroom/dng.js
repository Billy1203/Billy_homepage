// Read classic TIFF/DNG metadata and standalone JPEG previews only. Never demosaic RAW.
async function readDngPreview(file) {
  const fail = () => new Error('找不到可用的 DNG 内嵌 JPEG 预览。请先在「照片」或 Lightroom 中导出 JPEG，再导入。');
  const valid = (pos,n) => pos >= 0 && n > 0 && pos+n <= file.size;
  const read = async (pos,n) => new DataView(await file.slice(pos,pos+n).arrayBuffer());
  if (file.size < 8) throw fail();
  const head = await read(0,8), order = head.getUint16(0), le = order===0x4949;
  const u16 = (v,p) => v.getUint16(p,le), u32 = (v,p) => v.getUint32(p,le);
  if ((!le && order!==0x4d4d) || u16(head,2)!==42) throw fail();
  const root = u32(head,4), todo = [root], seen = new Set(), choices = [];
  let orientation = 1, depthTagged = false, semanticTagged = false;
  while (todo.length && seen.size < 64) {
    const pos = todo.shift();
    if (pos < 8 || seen.has(pos) || !valid(pos,2)) continue;
    seen.add(pos);
    const count = u16(await read(pos,2),0), size = 12*count+4;
    if (count>4096 || !valid(pos+2,size)) continue;
    const table = await read(pos+2,size), tags = new Map();
    todo.push(u32(table,size-4));
    for (let p=0; p<size-4; p+=12) {
      const tag=u16(table,p), type=u16(table,p+2), n=u32(table,p+4), val=u32(table,p+8);
      tags.set(tag, n!==1 ? undefined : type===3 ? u16(table,p+8) :
        type===4 || type===13 ? val : type===1 ? table.getUint8(p+8) : undefined);
      if (tag===330 && (type===4 || type===13) && n>0 && n<=64) {
        if (n===1) todo.push(val);
        else if (valid(val,4*n)) {
          const subs = await read(val,4*n);
          for (let i=0; i<n; i++) todo.push(u32(subs,4*i));
        }
      }
    }
    const kind=tags.get(254), photo=tags.get(262), rot=tags.get(274);
    const orient=rot>=1 && rot<=8 ? rot : orientation;
    if (pos===root) orientation=orient;
    const depth = kind===8 || kind===9 || photo===51177;
    const semantic = kind===65540 || photo===52527 || tags.has(52526) || tags.has(52528);
    // These flags indicate tags only. They do not guarantee usable auxiliary pixels.
    depthTagged ||= depth || [51177,51178,51179,51180,51181].some(t=>tags.has(t));
    semanticTagged ||= semantic;
    if (semantic || depth || kind===4 || kind===5 || kind===16) continue;
    const pairs = [[513,514]];
    if (photo!==32803 && photo!==34892 && [6,7,34892,undefined].includes(tags.get(259))) {
      pairs.push([273,279],[324,325]); // Exactly one strip or one tile.
    }
    for (const [ot,lt] of pairs) {
      const start=tags.get(ot), len=tags.get(lt);
      if (!valid(start,len) || len<16 || len>96*1024*1024) continue;
      const h = await read(start,Math.min(len,524288));
      if (h.getUint16(0)!==0xffd8) continue;
      let width=0, height=0, last=start;
      const parts=[];
      for (let p=2; p+4<=h.byteLength && h.getUint8(p)===255;) {
        if (h.getUint8(p+1)===255) { p++; continue; }
        const marker=h.getUint8(p+1), n=h.getUint16(p+2);
        if (marker===0xda || marker===0xd9 || n<2 || p+2+n>h.byteLength) break;
        if ([0xc0,0xc1,0xc2].includes(marker) && n>=11 && h.getUint8(p+4)===8) {
          height=h.getUint16(p+5);
          width=h.getUint16(p+7);
        }
        // Avoid a second EXIF auto-rotation when applying the outer TIFF orientation.
        if (marker===0xe1 && n>=8 && h.getUint32(p+4)===0x45786966) {
          parts.push(file.slice(last,start+p));
          last=start+p+2+n;
        }
        p+=2+n;
      }
      if (!width || !height || width*height>80000000) continue;
      parts.push(file.slice(last,start+len));
      choices.push({blob:new Blob(parts,{type:'image/jpeg'}), orientation:orient, width, height});
    }
  }
  choices.sort((a,b)=>b.width*b.height-a.width*a.height);
  for (const choice of choices) {
    const url=URL.createObjectURL(choice.blob);
    try {
      const img=new Image();
      img.src=url;
      await img.decode();
      if (img.naturalWidth && img.naturalHeight) return {...choice,depthTagged,semanticTagged};
    } catch {} finally { URL.revokeObjectURL(url); }
  }
  throw fail();
}

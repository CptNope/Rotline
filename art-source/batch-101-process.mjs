// Run from the repository root: node art-source/batch-101-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb,emit){const indices=emit?[38,39]:Array.from({length:Math.max(...rgb)-Math.min(...rgb)<35?8:35},(_,i)=>i);let best=indices[0],err=Infinity;for(const i of indices){const e=pal[i].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=i;}}return pal[best];}
function bounds(raw,left,right){
 let x0=right,y0=raw.height,x1=left,y1=0;
 for(let y=0;y<raw.height;y++)for(let x=left;x<right;x++){const i=(y*raw.width+x)*4;if(raw.data[i+3]<128||key([...raw.data.subarray(i,i+3)]))continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(x0<=left||x1>=right-1||y0<=0||y1>=raw.height-1)throw Error('Clipped source');
 return {left,x0,y0,x1:x1+1,y1:y1+1,w:x1-x0+1,h:y1-y0+1};
}
const report=[];
for(const [id,W,H,n] of [['prp_hive_pod',64,64,2],['prp_hive_stalk',64,128,1]]){
 const raw=PNG.sync.read(readFileSync('art-source/'+id+'/raw.png')),boxes=[];
 for(let f=0;f<n;f++)boxes.push(bounds(raw,Math.round(f*raw.width/n),Math.round((f+1)*raw.width/n)));
 const localX0=Math.min(...boxes.map(b=>b.x0-b.left)),localX1=Math.max(...boxes.map(b=>b.x1-b.left)),bw=localX1-localX0,bh=Math.max(...boxes.map(b=>b.h)),scale=Math.min((W-4)/bw,(H-4)/bh),w=Math.round(bw*scale),h=Math.round(bh*scale),dx=Math.floor((W-w)/2),dy=H-h;
 for(let f=0;f<n;f++){
  const b=boxes[f],full=[b.left+localX0,b.y1-bh,b.left+localX1,b.y1],out=new PNG({width:W,height:H});let emitted=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const sx=Math.floor(full[0]+(x+.5)*bw/w),sy=Math.floor(full[1]+(y+.5)*bh/h),i=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(i,i+3)];
   if(raw.data[i+3]<128||key(rgb))continue;
   const emit=id==='prp_hive_stalk'&&sy<410&&rgb[1]>155&&rgb[1]>rgb[0]*1.08&&rgb[1]>rgb[2]*1.2;
   out.data.set([...nearest(rgb,emit),255],((dy+y)*W+dx+x)*4);if(emit)emitted++;
  }
  let low=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(out.data[(y*W+x)*4+3])low=y;
  const shift=H-1-low;if(shift){const copy=Buffer.from(out.data);out.data.fill(0);for(let y=0;y<=low;y++)copy.copy(out.data,(y+shift)*W*4,y*W*4,(y+1)*W*4);}
  let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(out.data[(y*W+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  if(y1!==H-1||(id==='prp_hive_stalk'&&!emitted))throw Error('Anchor/emission failure');
  const crop=[full[0]+(x0-dx)*bw/w,full[1]+(y0-dy-shift)*bh/h,full[0]+(x1+1-dx)*bw/w,full[1]+(y1+1-dy-shift)*bh/h];
  const file='assets/sprites/props/'+id+(n>1?'_f'+(f+1):'')+'.png';writeFileSync(file,PNG.sync.write(out));
  report.push({id,file,canvas:[W,H],sourceBox:crop,commonSampleBox:full,uniformScale:scale,commonPlaced:[dx,dy+shift,w,h],opaqueBounds:[x0,y0,x1+1,y1+1],anchorShift:shift,fullbrightPixels:emitted,...(id==='prp_hive_stalk'?{capEmissionSourceMaxY:410}:{})});
 }
}
writeFileSync('art-source/batch-101-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));

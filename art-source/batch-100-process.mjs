// Run from repository root: node art-source/batch-100-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const raw=PNG.sync.read(readFileSync('art-source/prp_campfire/raw.png'));
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb,glow){const indices=glow?[35,36,37]:Array.from({length:Math.max(...rgb)-Math.min(...rgb)<35?8:35},(_,i)=>i);let best=indices[0],err=Infinity;for(const i of indices){const e=pal[i].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=i;}}return pal[best];}
const boxes=[];
for(let f=0;f<4;f++){
 const left=Math.round(f*raw.width/4),right=Math.round((f+1)*raw.width/4);let x0=right,y0=raw.height,x1=left,y1=0;
 for(let y=0;y<raw.height;y++)for(let x=left;x<right;x++){const i=(y*raw.width+x)*4;if(raw.data[i+3]<128||key([...raw.data.subarray(i,i+3)]))continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(x0<=left||x1>=right-1||y0<=0||y1>=raw.height-1)throw Error('Clipped source cell '+f);
 boxes.push({x0,y0,x1:x1+1,y1:y1+1,w:x1-x0+1,h:y1-y0+1});
}
const bw=Math.max(...boxes.map(b=>b.w)),bh=Math.max(...boxes.map(b=>b.h)),scale=Math.min(60/bw,60/bh),w=Math.round(bw*scale),h=Math.round(bh*scale),dx=Math.floor((64-w)/2),dy=64-h,report=[];
for(let f=0;f<4;f++){
 const b=boxes[f],cx=(b.x0+b.x1)/2,full=[cx-bw/2,b.y1-bh,cx+bw/2,b.y1],out=new PNG({width:64,height:64});
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const sx=Math.floor(full[0]+(x+.5)*bw/w),sy=Math.floor(full[1]+(y+.5)*bh/h),i=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(i,i+3)];
  if(raw.data[i+3]<128||key(rgb))continue;
  const glow=rgb[0]>185&&rgb[1]>80&&rgb[0]>rgb[1]*1.05&&rgb[0]>rgb[2]*1.4&&sy<b.y1-bh*.27;
  out.data.set([...nearest(rgb,glow),255],((dy+y)*64+dx+x)*4);
 }
 let x0=64,y0=64,x1=-1,y1=-1,glow=0;
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const p=(y*64+x)*4;if(!out.data[p+3])continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(pal.slice(35).some(c=>c.every((v,j)=>v===out.data[p+j])))glow++;}
 if(y1!==63||!glow)throw Error('Anchor/glow failure '+f);
 // Preserve the common strip transform when trimming transparent flame space.
 const crop=[full[0]+(x0-dx)*bw/w,full[1]+(y0-dy)*bh/h,full[0]+(x1+1-dx)*bw/w,full[1]+(y1+1-dy)*bh/h];
 const file='assets/sprites/props/prp_campfire_f'+(f+1)+'.png';writeFileSync(file,PNG.sync.write(out));
 report.push({file,canvas:[64,64],sourceCellBounds:b,sourceBox:crop,commonSampleBox:full,uniformScale:scale,commonPlaced:[dx,dy,w,h],opaqueBounds:[x0,y0,x1+1,y1+1],fullbrightPixels:glow,flameEmissionLimitRow:dy+Math.ceil(h*.73)});
}
writeFileSync('art-source/batch-100-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));

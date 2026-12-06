// Run from repo root: node art-source/batch-98-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb,glow=false){
 const list=glow?[35,36,37]:Array.from({length:Math.max(...rgb)-Math.min(...rgb)<35?8:35},(_,i)=>i);let best=list[0],err=Infinity;
 for(const i of list){const e=pal[i].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=i;}}
 return pal[best];
}
function bounds(raw,left=0,right=raw.width){
 let x0=right,y0=raw.height,x1=left,y1=0;
 for(let y=0;y<raw.height;y++)for(let x=left;x<right;x++){const i=(y*raw.width+x)*4;if(raw.data[i+3]<128||key([...raw.data.subarray(i,i+3)]))continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(x0<=left||x1>=right-1||y0<=0||y1>=raw.height-1)throw Error('Clipped source');
 return {x0,y0,x1:x1+1,y1:y1+1,w:x1-x0+1,h:y1-y0+1};
}
const report=[];
for(const id of ['prp_vending','prp_crate']){
 const raw=PNG.sync.read(readFileSync('art-source/'+id+'/raw.png')),vending=id==='prp_vending',H=vending?128:64;
 const b=bounds(raw,0,vending?Math.round(raw.width/2):raw.width);if(vending)bounds(raw,Math.round(raw.width/2));
 const scale=Math.min(60/b.w,(H-4)/b.h),w=Math.round(b.w*scale),h=Math.round(b.h*scale),dx=Math.floor((64-w)/2),dy=H-h;
 const on=new PNG({width:64,height:H}),off=new PNG({width:64,height:H});let glowPixels=0,changed=0;const changedPixels=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const sx=b.x0+Math.floor((x+.5)*b.w/w),sy=b.y0+Math.floor((y+.5)*b.h/h),i=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(i,i+3)];
  if(raw.data[i+3]<128||key(rgb))continue;
  const nx=(sx-b.x0)/b.w,ny=(sy-b.y0)/b.h;
  const light=vending&&nx>.10&&nx<.72&&ny>.17&&ny<.24&&rgb[0]>185&&rgb[1]>165&&rgb[2]>100;
  const lampZone=vending&&nx>.08&&nx<.75&&ny>.15&&ny<.34;
  const c=nearest(rgb,light),dim=lampZone?nearest(light?[68,65,58]:rgb.map(v=>v*.52)):c,p=((dy+y)*64+dx+x)*4;
  on.data.set([...c,255],p);off.data.set([...dim,255],p);if(light)glowPixels++;
  if(c.some((v,j)=>v!==dim[j])){changed++;changedPixels.push([dx+x,dy+y]);}
 }
 // Five dark lamp-rim texels contain bright subpixels in the raw. Give the off
 // rim an explicit dark-grey palette state so the HD variant pass clears them.
 if(vending)for(let x=17;x<=21;x++){const y=41,p=(y*64+x)*4;off.data.set([...pal[1],255],p);if(!changedPixels.some(q=>q[0]===x&&q[1]===y)){changedPixels.push([x,y]);changed++;}}
 const names=vending?['prp_vending_f1','prp_vending_f2']:['prp_crate'];
 for(let f=0;f<names.length;f++){const im=f===0?on:off,file='assets/sprites/props/'+names[f]+'.png';let bottom=0;for(let x=0;x<64;x++)if(im.data[((H-1)*64+x)*4+3])bottom++;if(!bottom)throw Error('Missing bottom anchor');writeFileSync(file,PNG.sync.write(im));report.push({file,canvas:[64,H],sourceBox:[b.x0,b.y0,b.x1,b.y1],scale,placed:[dx,dy,w,h],bottomPixels:bottom,fullbrightPixels:f===0?glowPixels:0});}
 if(vending){if(!glowPixels||!changed)throw Error('No flicker');report.push({variant:'prp_vending_f2',basis:'prp_vending_f1',operation:'local lamp and nearby glass dimming; shared base geometry from first source cell, second source cell used as lighting guide',changedPixels});}
}
writeFileSync('art-source/batch-98-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.filter(r=>r.file),null,2));

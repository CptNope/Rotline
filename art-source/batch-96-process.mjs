// Run from the repository root: node art-source/batch-96-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const raw=PNG.sync.read(readFileSync('art-source/enm_brute/walk-raw.png'));
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const keyed=(r,g,b)=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
const bounds=[];
for(let f=0;f<4;f++){
 const left=Math.round(f*raw.width/4),right=Math.round((f+1)*raw.width/4);let x0=right,y0=raw.height,x1=left,y1=0;
 for(let y=0;y<raw.height;y++)for(let x=left;x<right;x++){
  const i=(y*raw.width+x)*4;if(raw.data[i+3]<128||keyed(...raw.data.subarray(i,i+3)))continue;
  x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
 }
 if(x0<=left||x1>=right-1||y0<=0||y1>=raw.height-1)throw Error('Clipped source frame '+f);
 bounds.push({x0,y0,x1,y1,w:x1-x0+1,h:y1-y0+1});
}
// Uniform scale across the strip, matching the existing idle's 88px figure height.
const scale=Math.min(88/Math.max(...bounds.map(b=>b.h)),88/Math.max(...bounds.map(b=>b.w)));
function nearest(rgb,eye){
 const indices=eye?[38,39]:Array.from({length:35},(_,i)=>i);let best=indices[0],err=Infinity;
 for(const k of indices){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}
 return pal[best];
}
const report=[];
for(let f=0;f<4;f++){
 const b=bounds[f],w=Math.round(b.w*scale),h=Math.round(b.h*scale),dx=Math.floor((96-w)/2),dy=96-h;
 const out=new PNG({width:96,height:96});let eyePixels=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const sx=b.x0+Math.floor((x+.5)*b.w/w),sy=b.y0+Math.floor((y+.5)*b.h/h),i=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(i,i+3)];
  if(raw.data[i+3]<128||keyed(...rgb))continue;
  const eye=sy<b.y0+b.h*.20&&rgb[1]>150&&rgb[1]>rgb[0]*1.4&&rgb[1]>rgb[2]*1.3;
  if(eye)eyePixels++;out.data.set([...nearest(rgb,eye),255],((dy+y)*96+dx+x)*4);
 }
 let bottom=0;for(let x=0;x<96;x++)bottom+=out.data[(95*96+x)*4+3]>0?1:0;
 if(!bottom||!eyePixels)throw Error('Missing bottom anchor or eyes '+f);
 const file=`assets/sprites/enemies/enm_brute_walk_a1_f${f+1}.png`;writeFileSync(file,PNG.sync.write(out));
 report.push({file,canvas:[96,96],sourceBox:[b.x0,b.y0,b.x1+1,b.y1+1],uniformScale:scale,placed:[dx,dy,w,h],eyePixels,bottomPixels:bottom});
}
writeFileSync('art-source/batch-96-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));

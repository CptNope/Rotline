// Run from the repository root: node art-source/batch-99-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb,emit){
 const indices=emit?[35,36,37]:Array.from({length:Math.max(...rgb)-Math.min(...rgb)<35?8:35},(_,i)=>i);let best=indices[0],err=Infinity;
 for(const i of indices){const e=pal[i].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=i;}}return pal[best];
}
const report=[];
for(const [id,W,H] of [['prp_floodlight',64,128],['prp_wire',128,64]]){
 const raw=PNG.sync.read(readFileSync('art-source/'+id+'/raw.png'));let x0=raw.width,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=0;x<raw.width;x++){const i=(y*raw.width+x)*4;if(raw.data[i+3]<128||key([...raw.data.subarray(i,i+3)]))continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(x0<=0||y0<=0||x1>=raw.width-1||y1>=raw.height-1)throw Error('Clipped source '+id);
 const bw=x1-x0+1,bh=y1-y0+1,scale=Math.min((W-4)/bw,(H-4)/bh),w=Math.round(bw*scale),h=Math.round(bh*scale),dx=Math.floor((W-w)/2),dy=H-h,out=new PNG({width:W,height:H});let emitting=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const sx=x0+Math.floor((x+.5)*bw/w),sy=y0+Math.floor((y+.5)*bh/h),i=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(i,i+3)];
  if(raw.data[i+3]<128||key(rgb))continue;
  const light=id==='prp_floodlight'&&sx>=368&&sx<650&&sy>=191&&sy<331&&rgb[0]>150&&rgb[1]>110&&rgb[2]>70;
  out.data.set([...nearest(rgb,light),255],((dy+y)*W+dx+x)*4);if(light)emitting++;
 }
 let lowest=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(out.data[(y*W+x)*4+3])lowest=y;
 const shift=H-1-lowest;if(shift){const copy=Buffer.from(out.data);out.data.fill(0);for(let y=0;y<=lowest;y++)copy.copy(out.data,(y+shift)*W*4,y*W*4,(y+1)*W*4);}
 let bottom=0;for(let x=0;x<W;x++)if(out.data[((H-1)*W+x)*4+3])bottom++;
 if(!bottom||(id==='prp_floodlight'&&!emitting)||(id==='prp_wire'&&emitting))throw Error('Bad anchor/glow');
 const file='assets/sprites/props/'+id+'.png';writeFileSync(file,PNG.sync.write(out));
 report.push({id,file,canvas:[W,H],sourceBox:[x0,y0,x1+1,y1+1],scale,placed:[dx,dy+shift,w,h],anchorShift:shift,fullbrightPixels:emitting,bottomPixels:bottom,...(id==='prp_floodlight'?{lampSourceBox:[368,191,650,331]}:{})});
}
writeFileSync('art-source/batch-99-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));

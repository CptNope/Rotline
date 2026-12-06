// Run from the repo root: node art-source/batch-97-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb){
 const limit=Math.max(...rgb)-Math.min(...rgb)<35?8:35;let best=0,err=Infinity;
 for(let i=0;i<limit;i++){const e=pal[i].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=i;}}
 return pal[best];
}
const report=[];
for(const id of ['prp_bodybag','prp_gurney']){
 const raw=PNG.sync.read(readFileSync('art-source/'+id+'/raw.png'));let x0=raw.width,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=0;x<raw.width;x++){const i=(y*raw.width+x)*4;if(raw.data[i+3]<128||key([...raw.data.subarray(i,i+3)]))continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(x0<=0||y0<=0||x1>=raw.width-1||y1>=raw.height-1)throw Error('Clipped source: '+id);
 const bw=x1-x0+1,bh=y1-y0+1,scale=Math.min(60/bw,60/bh),w=Math.round(bw*scale),h=Math.round(bh*scale),dx=Math.floor((64-w)/2),dy=64-h,out=new PNG({width:64,height:64});
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const sx=x0+Math.floor((x+.5)*bw/w),sy=y0+Math.floor((y+.5)*bh/h),i=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(i,i+3)];
  if(raw.data[i+3]>=128&&!key(rgb))out.data.set([...nearest(rgb),255],((dy+y)*64+dx+x)*4);
 }
 let lowest=-1;for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(out.data[(y*64+x)*4+3])lowest=y;
 const shift=63-lowest;if(shift){const copy=Buffer.from(out.data);out.data.fill(0);for(let y=0;y<=lowest;y++)copy.copy(out.data,(y+shift)*64*4,y*64*4,(y+1)*64*4);}
 let bottom=0,glow=0;for(let x=0;x<64;x++)if(out.data[(63*64+x)*4+3])bottom++;
 for(let i=0;i<4096;i++)if(out.data[i*4+3]&&pal.slice(35).some(c=>c.every((v,j)=>v===out.data[i*4+j])))glow++;
 if(!bottom||glow)throw Error('Bad anchor or unintended emission: '+id);
 const file='assets/sprites/props/'+id+'.png';writeFileSync(file,PNG.sync.write(out));
 report.push({file,canvas:[64,64],sourceBox:[x0,y0,x1+1,y1+1],scale,placed:[dx,dy+shift,w,h],anchorShift:shift,bottomPixels:bottom,fullbrightPixels:glow});
}
writeFileSync('art-source/batch-97-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));

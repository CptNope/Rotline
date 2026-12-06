// Run from repository root: node art-source/batch-107-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb){let best=0,err=Infinity;for(let k=0;k<35;k++){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/fx_gibs/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),names=['bone','meat','hand','jaw','rib','eyeball'],report=[];
for(let f=0;f<6;f++){
 const left=Math.round(f*raw.width/6),right=Math.round((f+1)*raw.width/6);let x0=right,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=left;x<right;x++){const p=(y*raw.width+x)*4;if(raw.data[p+3]<128||key([...raw.data.subarray(p,p+3)]))continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 if(x0<=left||x1>=right-1||y0<=0||y1>=raw.height-1)throw Error('Clipped debris source '+f);
 const bw=x1-x0+1,bh=y1-y0+1,scale=Math.min(12/bw,12/bh),w=Math.max(1,Math.round(bw*scale)),h=Math.max(1,Math.round(bh*scale)),dx=Math.floor((16-w)/2),dy=Math.floor((16-h)/2),out=new PNG({width:16,height:16});let count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=x0+Math.floor((x+.5)*bw/w),sy=y0+Math.floor((y+.5)*bh/h),p=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(p,p+3)];if(raw.data[p+3]<128||key(rgb))continue;out.data.set([...nearest(rgb),255],((dy+y)*16+dx+x)*4);count++;}
 if(count<15)throw Error('Unreadable debris '+f);
 const file=`assets/sprites/fx/fx_gibs_f${f+1}.png`;writeFileSync(file,PNG.sync.write(out));report.push({id:'fx_gibs',piece:names[f],file,raw:rawPath,canvas:[16,16],sourceBox:[x0,y0,x1+1,y1+1],placed:[dx,dy,w,h],opaquePixels:count,fullbrightPixels:0});
}
writeFileSync('art-source/batch-107-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

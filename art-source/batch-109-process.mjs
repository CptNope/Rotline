// Run from repository root: node art-source/batch-109-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb,emit){let best=emit?35:11,err=Infinity;for(const k of emit?[35,36,37]:[11,12,13]){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/fx_fire_loop/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),cell=raw.width/4,report=[];let baseline=-1;
for(let y=0;y<raw.height;y++)for(let x=0;x<raw.width;x++){const p=(y*raw.width+x)*4;if(raw.data[p+3]>=128&&!key([...raw.data.subarray(p,p+3)]))baseline=Math.max(baseline,y);}
const top=baseline+1-cell;if(top<0)throw Error('Source needs more room above base');
for(let f=0;f<4;f++){
 const left=f*cell,out=new PNG({width:64,height:64});let x0=64,y0=64,x1=-1,y1=-1,count=0,glow=0;
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const sx=Math.floor(left+(x+.5)*cell/64),sy=Math.floor(top+(y+.5)*cell/64),p=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(p,p+3)];if(raw.data[p+3]<128||key(rgb))continue;const emit=rgb[0]>190&&rgb[1]>115;out.data.set([...nearest(rgb,emit),255],(y*64+x)*4);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);count++;if(emit)glow++;}
 if(x0<=0||x1>=63||y0<=0||y1!==63||!glow)throw Error('Bad flame margin/anchor/glow '+f);
 const file=`assets/sprites/fx/fx_fire_loop_f${f+1}.png`;writeFileSync(file,PNG.sync.write(out));
 report.push({id:'fx_fire_loop',file,raw:rawPath,normalPalette:[11,12,13],canvas:[64,64],cellBox:[left,top,left+cell,top+cell],sourceBox:[left+x0*cell/64,top+y0*cell/64,left+(x1+1)*cell/64,top+(y1+1)*cell/64],placed:[x0,y0,x1-x0+1,y1-y0+1],opaquePixels:count,fullbrightPixels:glow});
}
writeFileSync('art-source/batch-109-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

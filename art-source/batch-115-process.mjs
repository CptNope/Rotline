// Run from repository root: node art-source/batch-115-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
const normal=[8,10,19,20,24,25,27,29,30],glow=[38,39];
function nearest(rgb,emit){const ramp=emit?glow:normal;let best=ramp[0],err=Infinity;for(const k of ramp){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/fx_spore/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),W=32,N=2,cell=raw.width/N,top=(raw.height-cell)/2,report=[];
for(let f=0;f<N;f++){
 const left=f*cell,out=new PNG({width:W,height:W});let x0=W,y0=W,x1=-1,y1=-1,count=0,emitting=0;
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){const sx=Math.floor(left+(x+.5)*cell/W),sy=Math.floor(top+(y+.5)*cell/W),p=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(p,p+3)];if(raw.data[p+3]<128||key(rgb))continue;const emit=rgb[1]>180&&rgb[1]>rgb[0]*1.05&&rgb[1]>rgb[2]*1.25;out.data.set([...nearest(rgb,emit),255],(y*W+x)*4);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);count++;if(emit)emitting++;}
 if(x0<=0||x1>=W-1||y0<=0||y1>=W-1||emitting<8)throw Error('Bad spore margin/emission '+f);
 const file=`assets/sprites/fx/fx_spore_f${f+1}.png`;writeFileSync(file,PNG.sync.write(out));
 report.push({id:'fx_spore',file,raw:rawPath,normalPalette:normal,glowPalette:glow,canvas:[W,W],cellBox:[left,top,left+cell,top+cell],sourceBox:[left+x0*cell/W,top+y0*cell/W,left+(x1+1)*cell/W,top+(y1+1)*cell/W],placed:[x0,y0,x1-x0+1,y1-y0+1],opaquePixels:count,fullbrightPixels:emitting});
}
if(report[1].fullbrightPixels<=report[0].fullbrightPixels*1.5)throw Error('Pore pulse not distinct');
writeFileSync('art-source/batch-115-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

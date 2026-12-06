// Run from repository root: node art-source/batch-108-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function nearest(rgb){let best=0,err=Infinity;for(let k=0;k<8;k++){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/fx_smoke/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),cell=raw.width/4,top=(raw.height-cell)/2,report=[];
if(cell>raw.height)throw Error('Source cells must fit');
for(let f=0;f<4;f++){
 const left=f*cell,out=new PNG({width:32,height:32});let x0=32,y0=32,x1=-1,y1=-1,count=0;
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){const sx=Math.floor(left+(x+.5)*cell/32),sy=Math.floor(top+(y+.5)*cell/32),p=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(p,p+3)];if(raw.data[p+3]<128||key(rgb))continue;out.data.set([...nearest(rgb),255],(y*32+x)*4);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);count++;}
 if(x0<=0||y0<=0||x1>=31||y1>=31||count<20)throw Error('Clipped or empty smoke frame '+f);
 const file=`assets/sprites/fx/fx_smoke_f${f+1}.png`;writeFileSync(file,PNG.sync.write(out));
 // Map the native occupied rectangle back through the SAME cell transform.
 // Cropping these bounds for HD retains expansion, gaps and the fixed origin.
 report.push({id:'fx_smoke',file,raw:rawPath,normalPalette:[0,1,2,3,4,5,6,7],canvas:[32,32],cellBox:[left,top,left+cell,top+cell],sourceBox:[left+x0*cell/32,top+y0*cell/32,left+(x1+1)*cell/32,top+(y1+1)*cell/32],placed:[x0,y0,x1-x0+1,y1-y0+1],opaquePixels:count,fullbrightPixels:0});
}
if(report[1].placed[2]<=report[0].placed[2]||report[2].placed[2]<=report[1].placed[2]||report[3].opaquePixels>=report[1].opaquePixels*.5)throw Error('Expansion/fade progression requires review');
writeFileSync('art-source/batch-108-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

// Run from repository root: node art-source/batch-113-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
const ramp=[18,19,20,21,22];
function nearest(rgb){let best=ramp[0],err=Infinity;for(const k of ramp){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/fx_toxic_cloud/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),W=64,N=4,cell=raw.width/N,top=(raw.height-cell)/2,report=[];
for(let f=0;f<N;f++){
 const left=f*cell,out=new PNG({width:W,height:W});let x0=W,y0=W,x1=-1,y1=-1,count=0;
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){const sx=Math.floor(left+(x+.5)*cell/W),sy=Math.floor(top+(y+.5)*cell/W),p=(sy*raw.width+sx)*4,rgb=[...raw.data.subarray(p,p+3)];if(raw.data[p+3]<128||key(rgb))continue;out.data.set([...nearest(rgb),255],(y*W+x)*4);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);count++;}
 if(x0<=0||x1>=W-1||y0<=0||y1>=W-1||count<100)throw Error('Bad cloud margins/coverage '+f);
 const file=`assets/sprites/fx/fx_toxic_cloud_f${f+1}.png`;writeFileSync(file,PNG.sync.write(out));
 report.push({id:'fx_toxic_cloud',file,raw:rawPath,normalPalette:ramp,canvas:[W,W],cellBox:[left,top,left+cell,top+cell],sourceBox:[left+x0*cell/W,top+y0*cell/W,left+(x1+1)*cell/W,top+(y1+1)*cell/W],placed:[x0,y0,x1-x0+1,y1-y0+1],opaquePixels:count,fullbrightPixels:0});
}
if(Math.max(...report.map(r=>r.opaquePixels))/Math.min(...report.map(r=>r.opaquePixels))>1.3)throw Error('Cloud mass varies too far');
writeFileSync('art-source/batch-113-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

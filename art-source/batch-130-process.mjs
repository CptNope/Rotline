// Run from repository root: node art-source/batch-130-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_intermission_bg/raw-v3.png',file='assets/ui/ui_intermission_bg.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=384,h=216,out=new PNG({width:w,height:h});
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))),used=new Set();
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const sx=Math.floor((x+.5)*raw.width/w),sy=Math.floor((y+.5)*raw.height/h),p=(sy*raw.width+sx)*4;let best=0,error=Infinity;
 for(let k=0;k<35;k++){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 out.data.set([...pal[best],255],(y*w+x)*4);used.add(best);
}
writeFileSync(file,PNG.sync.write(out));
const report={id:'ui_intermission_bg',file,raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[w,h],method:'whole-image nearest-neighbour sampling; normal palette indices 0-34 without dithering; opaque alpha',paletteIndices:[...used].sort((a,b)=>a-b),opaquePixels:w*h,fullbrightPixels:0,tallyPanel:{x:72,y:40,width:240,height:96},hd:'native UI by the art bible'};
writeFileSync('art-source/batch-130-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


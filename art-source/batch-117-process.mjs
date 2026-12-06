// Run from repository root: node art-source/batch-117-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_title_sky/raw.png',file='assets/ui/ui_title_sky.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=384,h=216,out=new PNG({width:w,height:h});
const palette=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const normalPalette=Array.from({length:35},(_,i)=>i),used=new Set();
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const sx=Math.floor((x+.5)*raw.width/w),sy=Math.floor((y+.5)*raw.height/h),p=(sy*raw.width+sx)*4;
 let best=0,error=Infinity;
 for(const k of normalPalette){const e=palette[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 out.data.set([...palette[best],255],(y*w+x)*4);used.add(best);
}
writeFileSync(file,PNG.sync.write(out));
const report={id:'ui_title_sky',file,raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[w,h],method:'whole-image nearest-neighbour sampling, palette quantization without dithering',paletteIndices:[...used].sort((a,b)=>a-b),opaquePixels:w*h,fullbrightPixels:0,hd:'UI stays native by the art bible and HD category policy'};
writeFileSync('art-source/batch-117-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


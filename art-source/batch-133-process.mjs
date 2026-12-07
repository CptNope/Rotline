// Run from repository root: node art-source/batch-133-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_overlay_gasmask/raw-v1.png',file='assets/ui/ui_overlay_gasmask.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=384,h=216,out=new PNG({width:w,height:h});
const pal=readFileSync('assets/palette/wallrot.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))),used=new Set();
let opaque=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const sx=Math.floor((x+.5)*raw.width/w),sy=Math.floor((y+.5)*raw.height/h),p=(sy*raw.width+sx)*4;
 if(raw.data[p+3]<128){out.data.set([0,0,0,0],(y*w+x)*4);continue;}
 let best=0,error=Infinity;
 for(let k=0;k<5;k++){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 out.data.set([...pal[best],255],(y*w+x)*4);used.add(best);opaque++;
}
writeFileSync(file,PNG.sync.write(out));
const report={id:'ui_overlay_gasmask',file,raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[w,h],method:'whole-image nearest-neighbour sampling; generated alpha threshold128; neutral rubber palette0-4; no dithering; no synthesized lens holes',paletteIndices:[...used].sort(),opaquePixels:opaque,transparentPixels:w*h-opaque,fullbrightPixels:0,hd:'native UI by art bible'};
writeFileSync('art-source/batch-133-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


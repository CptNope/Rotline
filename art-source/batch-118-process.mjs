// Run from repository root: node art-source/batch-118-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_title_city/raw.png',file='assets/ui/ui_title_city.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=384,h=216,out=new PNG({width:w,height:h});
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const normal=Array.from({length:35},(_,i)=>i),glow=[35,36,37],used=new Set();
let opaque=0,emissive=0,top=h,softSource=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const sx=Math.floor((x+.5)*raw.width/w),sy=Math.floor((y+.5)*raw.height/h),p=(sy*raw.width+sx)*4;
 const [r,g,b,a]=raw.data.subarray(p,p+4);
 if(a>0&&a<255)softSource++;
 if(a<128||(r>100&&b>100&&r>g*1.8&&b>g*1.8))continue;
 const emitting=r>=230&&g>=130&&r>b*1.4&&g>b*1.1;
 let best=0,error=Infinity;
 for(const k of emitting?glow:normal){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 out.data.set([...pal[best],255],(y*w+x)*4);used.add(best);opaque++;top=Math.min(top,y);if(emitting)emissive++;
}
if(top<108||emissive<15||opaque<10000)throw Error('Bad skyline placement or emission');
writeFileSync(file,PNG.sync.write(out));
const report={id:'ui_title_city',file,raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[w,h],method:'whole-image nearest-neighbour sampling, alpha threshold 128, magenta-key safeguard, palette quantization without dithering',normalPalette:normal,glowPalette:glow,paletteIndices:[...used].sort((a,b)=>a-b),opaquePixels:opaque,fullbrightPixels:emissive,firstOpaqueRow:top,sampledSoftSourcePixels:softSource,hd:'UI stays native by the art bible and HD category policy'};
writeFileSync('art-source/batch-118-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


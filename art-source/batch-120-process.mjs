// Run from repository root: node art-source/batch-120-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_title_survivor/raw.png',file='assets/ui/ui_title_survivor.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=384,h=216,out=new PNG({width:w,height:h});
const fit=[288,162],at=[48,54]; // Preserve the whole source; fit character head near y=93, boots near y=202.
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const normal=Array.from({length:35},(_,i)=>i),used=new Set();
let opaque=0,top=h;
for(let y=0;y<fit[1];y++)for(let x=0;x<fit[0];x++){
 const sx=Math.floor((x+.5)*raw.width/fit[0]),sy=Math.floor((y+.5)*raw.height/fit[1]),p=(sy*raw.width+sx)*4;
 const [r,g,b,a]=raw.data.subarray(p,p+4);
 if(a<128||(r>100&&b>100&&r>g*1.8&&b>g*1.8))continue;
 let best=0,error=Infinity;
 for(const k of normal){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 out.data.set([...pal[best],255],((y+at[1])*w+x+at[0])*4);used.add(best);opaque++;top=Math.min(top,y+at[1]);
}
if(top<84||opaque<3000)throw Error('Bad survivor framing');
writeFileSync(file,PNG.sync.write(out));
const report={id:'ui_title_survivor',file,raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[w,h],method:'whole-source nearest-neighbour fit, alpha threshold 128, magenta-key safeguard, palette quantization without dithering',fitCanvas:fit,placedAt:at,normalPalette:normal,paletteIndices:[...used].sort((a,b)=>a-b),opaquePixels:opaque,fullbrightPixels:0,firstOpaqueRow:top,hd:'UI stays native by the art bible and HD category policy'};
writeFileSync('art-source/batch-120-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


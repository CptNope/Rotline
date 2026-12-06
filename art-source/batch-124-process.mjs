// Run from repository root: node art-source/batch-124-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_panel/raw.png',file='assets/ui/ui_panel.png',raw=PNG.sync.read(readFileSync(rawPath));
const W=48,B=8,sourceCuts=[0,156,1098,1254],ramp=[0,1,2,3,4,5,9,10];
if(raw.width!==1254||raw.height!==1254)throw Error('Unexpected source canvas');
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const indices=new Uint8Array(W*W);
function sample(v){const section=v<B?0:v>=W-B?2:1,start=section===0?0:section===1?B:W-B,size=section===1?W-2*B:B;return Math.floor(sourceCuts[section]+(v-start+.5)*(sourceCuts[section+1]-sourceCuts[section])/size);}
for(let y=0;y<W;y++)for(let x=0;x<W;x++){
 const p=(sample(y)*raw.width+sample(x))*4;let best=ramp[0],error=Infinity;
 for(const k of ramp){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 indices[y*W+x]=best;
}
function mode(values){const count=new Map();for(const v of values)count.set(v,(count.get(v)||0)+1);return [...count].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];}
let edgeChanges=0,centreChanges=0;
for(const y of [...Array.from({length:B},(_,i)=>i),...Array.from({length:B},(_,i)=>W-B+i)]){
 const k=mode(Array.from({length:W-2*B},(_,i)=>indices[y*W+B+i]));
 for(let x=B;x<W-B;x++){if(indices[y*W+x]!==k)edgeChanges++;indices[y*W+x]=k;}
}
for(const x of [...Array.from({length:B},(_,i)=>i),...Array.from({length:B},(_,i)=>W-B+i)]){
 const k=mode(Array.from({length:W-2*B},(_,i)=>indices[(B+i)*W+x]));
 for(let y=B;y<W-B;y++){if(indices[y*W+x]!==k)edgeChanges++;indices[y*W+x]=k;}
}
for(let y=B;y<W-B;y++)for(let x=B;x<W-B;x++){if(indices[y*W+x]!==1)centreChanges++;indices[y*W+x]=1;}
const out=new PNG({width:W,height:W});for(let i=0;i<indices.length;i++)out.data.set([...pal[indices[i]],255],i*4);
writeFileSync(file,PNG.sync.write(out));
const report={id:'ui_panel',file,raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[W,W],sourceCutsX:sourceCuts,sourceCutsY:sourceCuts,nativeCuts:[0,8,40,48],border:B,centrePaletteIndex:1,centrePixels:1024,method:'nine-slice nearest-neighbour sampling, non-emissive palette quantization without dithering, modal edge-band cleanup and flat Ash centre',paletteIndices:[...new Set(indices)].sort((a,b)=>a-b),edgePixelsCleaned:edgeChanges,centrePixelsFlattened:centreChanges,opaquePixels:W*W,fullbrightPixels:0,hd:'UI stays native under the art bible and HD category policy'};
writeFileSync('art-source/batch-124-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


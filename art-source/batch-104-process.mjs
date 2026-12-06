// Run from repository root: node art-source/batch-104-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
function nearest(rgb){let best=0,err=Infinity;for(let k=0;k<(Math.max(...rgb)-Math.min(...rgb)<35?8:35);k++){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/int_boards/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),half=raw.width/2;
if(!Number.isInteger(half)||half!==raw.height)throw Error('Expected two square source cells');
function sample(cell,x,y){const p=(Math.floor((y+.5)*raw.height/64)*raw.width+cell*half+Math.floor((x+.5)*half/64))*4;return [...raw.data.subarray(p,p+3)];}
const intact=new PNG({width:64,height:64}),broken=new PNG({width:64,height:64});
for(let y=0;y<64;y++)for(let x=0;x<64;x++)intact.data.set([...nearest(sample(0,x,y)),255],(y*64+x)*4);
intact.data.copy(broken.data);const changed=[];
// Transfer only the opaque dark break silhouette from the generated second cell.
// This retains the exact wood, nails, concrete and steel in both interaction states.
for(let y=21;y<48;y++)for(let x=18;x<46;x++){
 const guide=sample(1,x,y),p=(y*64+x)*4;
 if(Math.max(...guide)<24&&!intact.data.subarray(p,p+3).equals(Buffer.from(pal[1]))){broken.data.set([...pal[1],255],p);changed.push([x,y]);}
}
if(changed.length<80||changed.length>1024)throw Error('Damage mask out of range');
const files=[1,2].map(i=>`assets/sprites/doors/int_boards_f${i}.png`);
writeFileSync(files[0],PNG.sync.write(intact));writeFileSync(files[1],PNG.sync.write(broken));
const report=files.map((file,i)=>({id:'int_boards',file,raw:rawPath,canvas:[64,64],sourceBox:[0,0,half,raw.height],state:i?'smashed':'intact',fullbrightPixels:0,...(i?{variantOf:files[0],guideBox:[half,0,raw.width,raw.height],damageWindow:[18,21,46,48],changedPixels:changed,unchangedOutsideDamage:true}:{})}));
writeFileSync('art-source/batch-104-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({files,changedPixels:changed.length}));


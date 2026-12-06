// Run from repository root: node art-source/batch-103-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {RawImage} from '../tools/hd-lib.mjs';
import {tileBox} from '../tools/hd-match.mjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
function nearest(rgb){let best=0,err=Infinity;for(let k=0;k<(Math.max(...rgb)-Math.min(...rgb)<35?8:35);k++){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/int_door_blast/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),blast=new PNG({width:64,height:64}),tile=tileBox(new RawImage(rawPath),[0,0,raw.width,raw.height]),box=tile.box;
for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(Math.min(raw.height-1,Math.floor(box[1]+(y+.5)*(box[3]-box[1])/64))*raw.width+Math.min(raw.width-1,Math.floor(box[0]+(x+.5)*(box[2]-box[0])/64)))*4;blast.data.set([...nearest([...raw.data.subarray(i,i+3)]),255],(y*64+x)*4);}
const blastFile='assets/sprites/doors/int_door_blast.png';writeFileSync(blastFile,PNG.sync.write(blast));
const base=PNG.sync.read(readFileSync('art-source/int_secret_crack/source-brick.png')),secret=new PNG({width:64,height:64});base.data.copy(secret.data);const mask=new Set();
function line(a,b){let [x,y]=a;const [xx,yy]=b,dx=Math.abs(xx-x),sx=x<xx?1:-1,dy=-Math.abs(yy-y),sy=y<yy?1:-1;let err=dx+dy;for(;;){mask.add(y*64+x);if(x===xx&&y===yy)break;const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}}
// One-texel cleanup trace of the generated fissure guide; no brick repainting.
const path=[[31,29],[32,31],[31,33],[33,34],[32,35],[32,36],[31,38],[31,39],[30,41],[31,42],[30,44],[30,46]];
for(let i=1;i<path.length;i++)line(path[i-1],path[i]);line([32,35],[34,35]);
const changed=[];
for(const q of mask){const p=q*4;if(base.data[p]+base.data[p+1]+base.data[p+2]<=pal[1].reduce((a,b)=>a+b,0))continue;secret.data.set([...pal[1],255],p);changed.push([q%64,Math.floor(q/64)]);}
if(!changed.length)throw Error('Empty crack');
for(let p=0;p<4096;p++)if(!mask.has(p)&&!secret.data.subarray(p*4,p*4+4).equals(base.data.subarray(p*4,p*4+4)))throw Error('Brick background changed');
const file='assets/sprites/doors/int_secret_crack.png';writeFileSync(file,PNG.sync.write(secret));
const hdmap=JSON.parse(readFileSync('art-source/hd-map.json','utf8')),baseFile='assets/textures/walls/tex_z1_brick_a.png',entry=hdmap[baseFile];
if(!entry?.raw||!entry?.box)throw Error('Missing HD brick source');
const report=[{id:'int_door_blast',file:blastFile,raw:'art-source/int_door_blast/raw.png',canvas:[64,64],sourceBox:box,sourceSeamScore:tile.seam,fullbrightPixels:0},{id:'int_secret_crack',file,raw:entry.raw,sourceBox:entry.box,canvas:[64,64],variantOf:baseFile,guide:'art-source/int_secret_crack/guide-raw.png',sourceSnapshot:'art-source/int_secret_crack/source-brick.png',crackWaypoints:path,changedPixels:changed,fullbrightPixels:0,unchangedOutsideCrack:true}];
writeFileSync('art-source/batch-103-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({files:report.map(r=>r.file),crackPixels:changed.length}));

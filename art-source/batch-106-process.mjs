// Run from repository root: node art-source/batch-106-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {RawImage} from '../tools/hd-lib.mjs';
import {tileBox} from '../tools/hd-match.mjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
function nearest(rgb){let best=0,err=Infinity;for(let k=0;k<(Math.max(...rgb)-Math.min(...rgb)<35?8:35);k++){if(k>=18&&k<=22)continue;const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/int_switch_breaker/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),tile=tileBox(new RawImage(rawPath),[0,0,raw.width,raw.height]),box=[0,0,raw.width,raw.height];
const off=new PNG({width:64,height:64}),on=new PNG({width:64,height:64}),grip=[];
for(let y=0;y<64;y++)for(let x=0;x<64;x++){
 const p=(Math.min(raw.height-1,Math.floor(box[1]+(y+.5)*(box[3]-box[1])/64))*raw.width+Math.min(raw.width-1,Math.floor(box[0]+(x+.5)*(box[2]-box[0])/64)))*4,rgb=[...raw.data.subarray(p,p+3)];
 off.data.set([...nearest(rgb),255],(y*64+x)*4);if(rgb[0]>35&&rgb[0]>rgb[1]*1.7&&rgb[0]>rgb[2]*1.7&&x>24&&x<40&&y>32&&y<50)grip.push([x,y]);
}
if(grip.length<10||grip.length>100)throw Error('Grip requires review');
off.data.copy(on.data);const minX=Math.min(...grip.map(p=>p[0])),maxX=Math.max(...grip.map(p=>p[0])),minY=Math.min(...grip.map(p=>p[1])),maxY=Math.max(...grip.map(p=>p[1])),shift=14;
// Clear the old grip rectangle inside the dark track, then move its exact shape up.
for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)on.data.set([...pal[0],255],(y*64+x)*4);
for(const [x,y] of grip){const p=(y*64+x)*4,bright=off.data[p]+off.data[p+1]+off.data[p+2]>130;on.data.set([...pal[bright?26:25],255],((y-shift)*64+x)*4);}
// Tiny contact arcs. These are the only emissive pixels; casing and grip stay dull.
const sparks=[[28,19,36],[29,18,35],[30,19,36],[31,18,37],[32,19,36],[33,18,35],[34,19,36],[26,17,35],[25,16,36],[36,17,35],[37,16,36]];
for(const [x,y,k] of sparks)on.data.set([...pal[k],255],(y*64+x)*4);
const changed=[];for(let y=0;y<64;y++)for(let x=0;x<64;x++){const p=(y*64+x)*4;if(!off.data.subarray(p,p+4).equals(on.data.subarray(p,p+4)))changed.push([x,y]);}
if(!changed.length||changed.length>1024)throw Error('State change exceeds sparse edit limit');
const files=[1,2].map(i=>`assets/sprites/doors/int_switch_breaker_f${i}.png`);writeFileSync(files[0],PNG.sync.write(off));writeFileSync(files[1],PNG.sync.write(on));
const report=files.map((file,i)=>({id:'int_switch_breaker',file,raw:rawPath,canvas:[64,64],sourceBox:box,sourceSeamScore:tile.seamBefore,state:i?'on with contact sparks':'off',fullbrightPixels:i?sparks.length:0,...(i?{variantOf:files[0],gripBox:[minX,minY,maxX+1,maxY+1],gripShift:[0,-shift],changedPixels:changed,glowPixels:sparks.map(p=>p.slice(0,2)),unchangedOutsideSwitch:true}:{})}));
writeFileSync('art-source/batch-106-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({files,gripBox:report[1].gripBox,changedPixels:changed.length,sparks:sparks.length,sourceBox:box,seam:tile.seamBefore}));


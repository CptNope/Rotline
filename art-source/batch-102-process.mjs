// Run from the repo root: node art-source/batch-102-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {RawImage,seamScore} from '../tools/hd-lib.mjs';
import {tileBox} from '../tools/hd-match.mjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
function nearest(rgb){const limit=Math.max(...rgb)-Math.min(...rgb)<35?8:35;let best=0,err=Infinity;for(let k=0;k<limit;k++){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const report=[];
for(const id of ['int_door_garage','int_door_hosp']){
 const rawPath='art-source/'+id+'/raw.png',raw=PNG.sync.read(readFileSync(rawPath));let box=[0,0,raw.width,raw.height],sourceSeam=null;
 if(id==='int_door_garage'){const t=tileBox(new RawImage(rawPath),box);box=t.box;sourceSeam=t.seam;}
 const out=new PNG({width:64,height:64}),rgb=new Float32Array(64*64*3);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const sx=Math.min(raw.width-1,Math.max(0,Math.floor(box[0]+(x+.5)*(box[2]-box[0])/64))),sy=Math.min(raw.height-1,Math.max(0,Math.floor(box[1]+(y+.5)*(box[3]-box[1])/64))),p=(sy*raw.width+sx)*4,c=nearest([...raw.data.subarray(p,p+3)]);
  out.data.set([...c,255],(y*64+x)*4);rgb.set(c,(y*64+x)*3);
 }
 const file='assets/sprites/doors/'+id+'.png';writeFileSync(file,PNG.sync.write(out));report.push({id,file,canvas:[64,64],sourceBox:box,opaquePixels:4096,fullbrightPixels:0,nativeSeamScore:seamScore(rgb,64,64),sourceSeamScore:sourceSeam});
}
const base=PNG.sync.read(readFileSync('art-source/int_door_yellow/source-red.png')),yellow=new PNG({width:64,height:64});base.data.copy(yellow.data);let changed=0,glow=0;
for(let y=0;y<64;y++)for(let x=30;x<=33;x++){
 const p=(y*64+x)*4,edge=x===30||x===33,expected=pal[edge?25:26];if(expected.some((v,j)=>v!==base.data[p+j]))throw Error('Unexpected red-door stripe source');
 yellow.data.set([...pal[edge?13:36],255],p);changed++;if(!edge)glow++;
}
for(let y=0;y<64;y++)for(let x=0;x<64;x++){const p=(y*64+x)*4;if((x<30||x>33)&&!yellow.data.subarray(p,p+4).equals(base.data.subarray(p,p+4)))throw Error('Metalwork changed');}
const file='assets/sprites/doors/int_door_yellow.png';writeFileSync(file,PNG.sync.write(yellow));report.push({id:'int_door_yellow',file,canvas:[64,64],type:'recolour',source:'assets/sprites/doors/int_door_red.png',sourceSnapshot:'art-source/int_door_yellow/source-red.png',stripeColumns:[30,31,32,33],paletteMap:{25:13,26:36},changedPixels:changed,fullbrightPixels:glow,opaquePixels:4096});
writeFileSync('art-source/batch-102-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));

// Run from repository root: node art-source/batch-147-hd-crop.mjs
// Manual reviewed crop: preserve the four structural rails, not only the paper.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {RawImage,readPng,seamScore} from '../tools/hd-lib.mjs';
const file='assets/textures/walls/tex_z2_billboard.png',mapPath='art-source/hd-map.json';
const map=JSON.parse(readFileSync(mapPath,'utf8'));let auto=map[file];
if(!existsSync('art-source/tex_z2_billboard/auto-hd-match.json'))writeFileSync('art-source/tex_z2_billboard/auto-hd-match.json',JSON.stringify(auto,null,2)+'\n');
auto=JSON.parse(readFileSync('art-source/tex_z2_billboard/auto-hd-match.json','utf8'));
const raw=new RawImage('art-source/tex_z2_billboard/raw-v1.png'),frame=readPng(file);
const box=[0,0,raw.w,raw.h],s=raw.sample(...box,64,64);let sum=0;
for(let y=0;y<64;y++)for(let x=0;x<64;x++){
 const p=(y*64+x)*4;let e=1;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
  const xx=x+dx,yy=y+dy;if(xx<0||xx>=64||yy<0||yy>=64)continue;
  const k=(yy*64+xx)*3;e=Math.min(e,Math.hypot(s.rgb[k]-frame.data[p],s.rgb[k+1]-frame.data[p+1],s.rgb[k+2]-frame.data[p+2])/160);
 }
 sum+=Math.min(1,e);
}
const score=Math.round(sum/4096*1000)/1000;
if(score>0.3)throw Error('Full crop needs review: '+score);
const sample=raw.sample(...box,256,256),seam=Math.round(seamScore(sample.rgb,256,256)*100)/100;
map[file]={raw:raw.path,box,at:[0,0,64,64],score,status:'ok',seam,locked:true,note:'Reviewed full source preserves all four steel rails and edge bolts; automatic seam crop trimmed top/right rails.'};
writeFileSync(mapPath,JSON.stringify(Object.fromEntries(Object.keys(map).sort().map(k=>[k,map[k]])),null,1)+'\n');
writeFileSync('art-source/batch-147-hd-crop.json',JSON.stringify({file,autoCrop:auto.box,reviewedCrop:box,score,seam,locked:true,reason:map[file].note},null,2)+'\n');
console.log(JSON.stringify(map[file]));


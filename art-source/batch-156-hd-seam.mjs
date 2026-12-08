// Run after scoped match: node art-source/batch-156-hd-seam.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {buildFrame,seam} from '../tools/build-hd.mjs';
import {readPng} from '../tools/hd-lib.mjs';
const path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8')),file='assets/textures/walls/tex_z7_trans_conc.png';
const automaticMatch=structuredClone(map[file]),shipped=readPng(file),boxes=[map[file].box,[0,0,1254,1254]];
for(const n of [2,5,10,15])boxes.push([n,n,1254-n,1254-n],[n,0,1254,1254],[0,n,1254,1254],[0,0,1254-n,1254],[0,0,1254,1254-n]);
const candidates=[];let chosen;
for(const box of boxes){
 const frame=buildFrame({...map[file],box},shipped),candidate={box,seamRatio:seam(frame.idx,frame.w,frame.h)};
 candidates.push(candidate);if(candidate.seamRatio<=1.6){chosen=candidate;break;}
}
if(!chosen)throw new Error('HD edge needs further source correction');
const changed=JSON.stringify(chosen.box)!==JSON.stringify(map[file].box);
if(changed){Object.assign(map[file],{box:chosen.box,locked:true});writeFileSync(path,JSON.stringify(map,null,1)+'\n');}
writeFileSync('art-source/batch-156-hd-seam.json',JSON.stringify({automaticMatch,candidates,chosen,cropChanged:changed,reason:'Check the palette-quantized HD wrap before rebuilding; retain the automatic match when it passes.'},null,2)+'\n');
console.log(JSON.stringify({chosen,cropChanged:changed}));

// Run after scoped match: node art-source/batch-157-hd-seam.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {buildFrame,seam} from '../tools/build-hd.mjs';
import {readPng} from '../tools/hd-lib.mjs';
const path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8')),file='assets/textures/flats/flr_mud.png';
const automaticMatch=structuredClone(map[file]),shipped=readPng(file),boxes=[[0,0,1254,1254],map[file].box];
map[file].raw='art-source/flr_mud/processed-seam-source-v1.png';
for(const n of [2,5,10,15,20,25,30])boxes.push([n,n,1254-n,1254-n],[n,0,1254,1254],[0,n,1254,1254],[0,0,1254-n,1254],[0,0,1254,1254-n],[n,n,1254,1254],[0,0,1254-n,1254-n]);
const candidates=[];let chosen;
for(const box of boxes){
 const frame=buildFrame({...map[file],box},shipped),candidate={box,seamRatio:seam(frame.idx,frame.w,frame.h)};
 candidates.push(candidate);if(candidate.seamRatio<=1.6){chosen=candidate;break;}
}
if(!chosen){console.log(JSON.stringify({automaticMatch,best:candidates.reduce((a,b)=>a.seamRatio<b.seamRatio?a:b)}));throw new Error('HD edge needs further source correction');}
const changed=JSON.stringify(chosen.box)!==JSON.stringify(automaticMatch.box)||map[file].raw!==automaticMatch.raw;
Object.assign(map[file],{box:chosen.box,locked:true});writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-157-hd-seam.json',JSON.stringify({automaticMatch,candidates,chosen,cropChanged:changed,processedSource:map[file].raw,reason:'Use the reproducibly seam-finished source, preserving both unmodified generated raws; check palette-quantized HD wrap before rebuilding.'},null,2)+'\n');
console.log(JSON.stringify({chosen,cropChanged:changed}));

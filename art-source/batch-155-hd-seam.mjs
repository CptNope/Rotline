// Run after scoped match: node art-source/batch-155-hd-seam.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {buildFrame,seam} from '../tools/build-hd.mjs';
import {readPng} from '../tools/hd-lib.mjs';
const path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8')),file='assets/textures/walls/tex_z7_flesh_b.png';
const automaticMatch=structuredClone(map[file]),shipped=readPng(file);
const boxes=[[0,0,1254,1254]];
for(const n of [2,5,10,15])boxes.push([n,n,1254-n,1254-n],[n,0,1254,1254],[0,n,1254,1254],[0,0,1254-n,1254],[0,0,1254,1254-n],[n,n,1254,1254],[0,0,1254-n,1254-n]);
const candidates=boxes.map(box=>{
 const frame=buildFrame({...map[file],box},shipped);
 return {box,seamRatio:seam(frame.idx,frame.w,frame.h)};
});
const chosen=candidates.find(c=>c.seamRatio<=1.6);
if(!chosen){console.log(JSON.stringify({candidates}));throw new Error('Small source-crop adjustments did not fix the HD seam');}
Object.assign(map[file],{box:chosen.box,locked:true});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-155-hd-seam.json',JSON.stringify({automaticMatch,candidates,chosen,reason:'Remove the small HD wrap discontinuity while keeping the source framing within one native texel of the full-image crop.'},null,2)+'\n');
console.log(JSON.stringify({candidates,chosen}));

// Run after scoped match: node art-source/batch-152-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {buildFrame,seam} from '../tools/build-hd.mjs';
import {readPng} from '../tools/hd-lib.mjs';
const path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const files=[1,2].map(n=>`assets/textures/walls/tex_z5_furnace_f${n}.png`);
const automaticMatches=Object.fromEntries(files.map(f=>[f,structuredClone(map[f])]));
const normalPalette=Array.from({length:35},(_,i)=>i).filter(i=>i<18||i>22),glowPalette=[35,36];
const candidates=[0,5,10,15].map(inset=>{
 const box=[inset,inset,1254-inset,1254-inset];
 const frame=buildFrame({...map[files[0]],box,normalPalette,glowPalette},readPng(files[0]));
 return {box,seamRatio:seam(frame.idx,frame.w,frame.h)};
});
const autoFrame=buildFrame({...map[files[0]],normalPalette,glowPalette},readPng(files[0]));
candidates.push({box:map[files[0]].box,seamRatio:seam(autoFrame.idx,autoFrame.w,autoFrame.h),automatic:true});
const chosen=candidates.find(c=>c.seamRatio<=1.6)||candidates.reduce((a,b)=>a.seamRatio<b.seamRatio?a:b);
if(chosen.seamRatio>1.6)throw new Error('All tested crops need visual seam correction');
for(const f of files)Object.assign(map[f],{box:chosen.box,at:[0,0,64,64],locked:true,normalPalette,glowPalette});
map[files[1]].variantOf=files[0];map[files[1]].score=map[files[0]].score;
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
const report={automaticMatches,candidates,chosen,reason:'Use the first framing candidate that passes the seam diagnostic; visually review the complete iron mount and all four bolts. Frame2 explicitly derives from frame1 and inherits its geometric match score to keep twin selection stable.',normalPalette,glowPalette,variantOf:{[files[1]]:files[0]}};
writeFileSync('art-source/batch-152-hd-config.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({candidates,chosen}));

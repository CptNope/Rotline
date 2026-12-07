// Run after scoped match: node art-source/batch-150-hd-config.mjs
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const path='art-source/hd-map.json', map=JSON.parse(readFileSync(path,'utf8'));
const files=[1,2].map(n=>`assets/textures/walls/tex_z3_monitor_f${n}.png`);
const reportPath='art-source/batch-150-hd-config.json';
const auto=existsSync(reportPath)?JSON.parse(readFileSync(reportPath,'utf8')).automaticMatches:Object.fromEntries(files.map(f=>[f,structuredClone(map[f])]));
const crop=auto[files[0]].box;
for(const f of files){
 Object.assign(map[f],{raw:'art-source/tex_z3_monitor/raw-v1.png',box:crop,at:[0,0,64,64],locked:true,normalPalette:Array.from({length:35},(_,i)=>i).filter(i=>i<18||i>22),glowPalette:[38]});
}
map[files[1]].variantOf=files[0];
map[files[1]].score=map[files[0]].score;
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync(reportPath,JSON.stringify({automaticMatches:auto,finalCrop:crop,reason:'Use the seam-aware automatic crop for both frames; frame2 explicitly derives from frame1. Variant inherits its base match score so automatic twin patching also selects frame1; original independent scores are preserved here.',rejectedCrop:{box:[0,0,1254,1254],seamRatio:1.81,reason:'The full-source outer joints introduced a stronger wrap seam.'},normalPalette:map[files[0]].normalPalette,glowPalette:[38],variantOf:{[files[1]]:files[0]}},null,2)+'\n');

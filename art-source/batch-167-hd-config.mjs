// Run after scoped match: node art-source/batch-167-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const file='assets/sprites/props/prp_generator.png',path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const processing=JSON.parse(readFileSync('art-source/batch-167-processing.json','utf8')),previousEntry=structuredClone(map[file]);
Object.assign(map[file],{raw:processing.raw,box:processing.sourceBox,at:processing.destination,locked:true});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-167-hd-config.json',JSON.stringify({previousEntry,finalCrop:processing.sourceBox,at:processing.destination,reason:'Retain the complete generator frame, feet, connected cords and loose plug; centred and bottom anchored, non-emissive.'},null,2)+'\n');

// Run after scoped match: node art-source/batch-168-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const file='assets/sprites/props/prp_hive_cocoon.png',path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const processing=JSON.parse(readFileSync('art-source/batch-168-processing.json','utf8')),previousEntry=structuredClone(map[file]);
Object.assign(map[file],{raw:processing.raw,box:processing.sourceBox,at:processing.destination,locked:true});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-168-hd-config.json',JSON.stringify({previousEntry,finalCrop:processing.sourceBox,at:processing.destination,reason:'Retain the complete wrapped humanoid silhouette and rooted base; centred and bottom anchored, non-emissive.'},null,2)+'\n');

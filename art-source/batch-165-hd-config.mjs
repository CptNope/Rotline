// Run after scoped match: node art-source/batch-165-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const file='assets/sprites/props/prp_hedgehog.png',path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const processing=JSON.parse(readFileSync('art-source/batch-165-processing.json','utf8')),previousEntry=structuredClone(map[file]);
Object.assign(map[file],{raw:processing.raw,box:processing.sourceBox,at:processing.destination,locked:true});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-165-hd-config.json',JSON.stringify({previousEntry,finalCrop:processing.sourceBox,at:processing.destination,reason:'Retain all six beam ends and central joint, centred and bottom anchored; native and HD stay non-emissive.'},null,2)+'\n');

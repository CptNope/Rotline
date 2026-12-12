// Run after scoped match: node art-source/batch-159-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const file='assets/sprites/pickups/pkp_map.png',path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const processing=JSON.parse(readFileSync('art-source/batch-159-processing.json','utf8')),automaticMatch=structuredClone(map[file]);
Object.assign(map[file],{raw:processing.raw,box:processing.sourceBox,at:processing.destination,locked:true});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-159-hd-config.json',JSON.stringify({automaticMatch,finalCrop:processing.sourceBox,at:processing.destination,reason:'Retain all paper corners and folded panels with the native placement; native and HD stay non-emissive.'},null,2)+'\n');

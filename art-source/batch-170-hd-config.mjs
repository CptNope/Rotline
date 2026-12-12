// Run after scoped match: node art-source/batch-170-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const file='assets/sprites/props/dcl_blood_floor_b.png',path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const processing=JSON.parse(readFileSync('art-source/batch-170-processing.json','utf8')),previousEntry=structuredClone(map[file]);
Object.assign(map[file],{raw:processing.raw,box:processing.sourceBox,at:processing.destination,locked:true,normalPalette:[0,23,24,25,26]});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-170-hd-config.json',JSON.stringify({previousEntry,finalCrop:processing.sourceBox,at:processing.destination,reason:'Retain the broad pool, three trailing drag smears and droplets; centred with clear margins on every edge for rotation, with blood and soot palette only.'},null,2)+'\n');

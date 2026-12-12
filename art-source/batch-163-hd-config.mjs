// Run after scoped match: node art-source/batch-163-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const file='assets/sprites/props/prp_ivstand.png',path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const processing=JSON.parse(readFileSync('art-source/batch-163-processing.json','utf8')),automaticMatch=structuredClone(map[file]);
Object.assign(map[file],{raw:processing.raw,box:processing.sourceBox,at:processing.destination,locked:true});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-163-hd-config.json',JSON.stringify({automaticMatch,finalCrop:processing.sourceBox,at:processing.destination,reason:'Retain the complete hooks, empty bag, pole, tube and caster base with the native placement; native and HD stay non-emissive.'},null,2)+'\n');

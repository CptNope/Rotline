// Run after scoped match: node art-source/batch-158-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const file='assets/sprites/pickups/pkp_nightvision.png',path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8'));
const processing=JSON.parse(readFileSync('art-source/batch-158-processing.json','utf8')),automaticMatch=structuredClone(map[file]);
Object.assign(map[file],{raw:processing.raw,box:processing.sourceBox,at:processing.destination,locked:true,glowPalette:[38]});
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-158-hd-config.json',JSON.stringify({automaticMatch,finalCrop:processing.sourceBox,at:processing.destination,glowPalette:[38],reason:'Retain the complete alpha-bounded goggles and strap with the native placement; emissive glint stays green.'},null,2)+'\n');

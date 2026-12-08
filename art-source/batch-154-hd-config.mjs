// Run after scoped match: node art-source/batch-154-hd-config.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const path='art-source/hd-map.json',map=JSON.parse(readFileSync(path,'utf8')),file='assets/textures/walls/tex_z6_camonet.png';
const automaticMatch=structuredClone(map[file]);
map[file].normalPalette=Array.from({length:18},(_,i)=>i);
writeFileSync(path,JSON.stringify(map,null,1)+'\n');
writeFileSync('art-source/batch-154-hd-config.json',JSON.stringify({automaticMatch,normalPalette:map[file].normalPalette,reason:'Keep camouflage in neutral, brown and khaki ramps; no green wall paint or emissive colour.'},null,2)+'\n');

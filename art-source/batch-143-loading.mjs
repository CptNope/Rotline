// Run from repository root: node art-source/batch-143-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z4_subway_a','tex_z4_subway_c']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const a=assets.frame('tex_z4_subway_a'),c=assets.frame('tex_z4_subway_c');assert.deepEqual([c.w,c.h],[64,64]);assert.equal(c.hasAlpha,false);assert.equal(c.placeholder,false);assert.ok(c.bright.every(v=>v===0));
for(let y=0;y<64;y++)for(let x=0;x<64;x++){const offset=(y>>4)%2?16:0;if(x===0||x===63||y===0||y===63||y%16===0||((x-offset+64)%32===31)||((x-offset+64)%32===0))assert.equal(c.data[y*64+x],a.data[y*64+x]);}
const refs=[];for(const [zone,kit]of Object.entries(KITS))for(const room of kit.rooms)if(room.accent?.tex_z4_subway_c)refs.push({zone,room:room.type,weight:room.accent.tex_z4_subway_c});
assert.deepEqual(refs,[{zone:'Z4',room:'platform',weight:1}]);
const report={upstreamCommit:'da0e03e648843718e704ea356b98de64e28c07f6',kind:'AssetStore, original subway grout/perimeter compatibility and existing platform kit reference; no browser capture',real:2,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,perimeterAndGroutMatchOriginal:true,maroonBandRows:[16,31],existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-143-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


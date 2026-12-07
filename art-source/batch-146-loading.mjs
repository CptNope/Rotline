// Run from repository root: node art-source/batch-146-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z7_fungus','tex_z7_fungus_b']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const a=assets.frame('tex_z7_fungus'),b=assets.frame('tex_z7_fungus_b');assert.deepEqual([b.w,b.h],[64,64]);assert.equal(b.hasAlpha,false);assert.equal(b.placeholder,false);assert.ok(b.bright.every(v=>v===0));
for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(x===0||x===63||y===0||y===63)assert.equal(b.data[y*64+x],a.data[y*64+x]);
const refs=[];for(const [zone,kit]of Object.entries(KITS))for(const room of kit.rooms)for(const field of ['walls','accent'])if(room[field]?.tex_z7_fungus_b)refs.push({zone,room:room.type,field,weight:room[field].tex_z7_fungus_b});
assert.deepEqual(refs,[{zone:'Z7',room:'overgrown street',field:'accent',weight:1},{zone:'Z7',room:'nest',field:'walls',weight:2}]);
const report={upstreamCommit:'8c496c899bdeea47a17044c9987a0e6a2f8c76a5',kind:'AssetStore, exact fungal perimeter compatibility and existing Bloom kit references; no browser capture',real:2,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,perimeterMatchesOriginal:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-146-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


// Run from repository root: node art-source/batch-144-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z5_brick_ind','tex_z5_brick_ind_b']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const a=assets.frame('tex_z5_brick_ind'),b=assets.frame('tex_z5_brick_ind_b');assert.deepEqual([b.w,b.h],[64,64]);assert.equal(b.hasAlpha,false);assert.equal(b.placeholder,false);assert.ok(b.bright.every(v=>v===0));
for(let y=0;y<64;y++)for(let x=0;x<64;x++){const offset=Math.floor((y-1)/8)%2?8:0;if(x===0||x===63||y===0||y===63||y%8===1||((x-offset+64)%16===0))assert.equal(b.data[y*64+x],a.data[y*64+x]);}
const refs=[];for(const [zone,kit]of Object.entries(KITS))for(const room of kit.rooms)if(room.walls?.tex_z5_brick_ind_b)refs.push({zone,room:room.type,weight:room.walls.tex_z5_brick_ind_b});
assert.deepEqual(refs,[{zone:'Z5',room:'catwalk',weight:1},{zone:'Z5',room:'furnace hall',weight:2}]);
const report={upstreamCommit:'8c0b3c0a600002938a09310fe07090c093bdb6fc',kind:'AssetStore, exact industrial-brick perimeter/mortar compatibility and current kit references; no browser capture',real:2,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,perimeterAndMortarMatchOriginal:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-144-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


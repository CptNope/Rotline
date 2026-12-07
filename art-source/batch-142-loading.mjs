// Run from repository root: node art-source/batch-142-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z3_tile','tex_z3_tile_c']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const a=assets.frame('tex_z3_tile'),c=assets.frame('tex_z3_tile_c');assert.deepEqual([c.w,c.h],[64,64]);assert.equal(c.hasAlpha,false);assert.equal(c.placeholder,false);assert.ok(c.bright.every(v=>v===0));
for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(x%16===0||y%16===0||x===63||y===63)assert.equal(c.data[y*64+x],a.data[y*64+x]);
const refs=[];
for(const [zone,kit]of Object.entries(KITS))for(const [name,part]of [['corridor',kit.corridor],...kit.rooms.map(x=>[x.type,x])])if(part.walls?.tex_z3_tile_c)refs.push({zone,room:name,weight:part.walls.tex_z3_tile_c});
assert.deepEqual(refs,[{zone:'Z3',room:'corridor',weight:1},{zone:'Z3',room:'ward',weight:1},{zone:'Z3',room:'office',weight:1}]);
const report={upstreamCommit:'b73f31a487583adee25ad8ed8c91e42a355a0550',kind:'AssetStore, exact hospital-tile grout/perimeter compatibility and current kit references; no browser capture',real:2,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,perimeterAndGroutMatchOriginal:true,stripeFaceRows:[17,31],existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-142-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


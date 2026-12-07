// Run from repository root: node art-source/batch-147-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const file='assets/textures/walls/tex_z2_billboard.png';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z2_billboard']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('tex_z2_billboard');assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,false);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
const hd=PNG.sync.read(readFileSync('assets-hd/textures/walls/tex_z2_billboard.png'));
assert.deepEqual([hd.width,hd.height],[256,256]);assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[256,256]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file];assert.equal(entry.locked,true);assert.deepEqual(entry.box,[0,0,1254,1254]);
const refs=[];for(const [zone,kit]of Object.entries(KITS))for(const room of kit.rooms)if(room.accent?.tex_z2_billboard)refs.push({zone,room:room.type,weight:room.accent.tex_z2_billboard});
assert.deepEqual(refs,[{zone:'Z2',room:'roadway',weight:1}]);
const report={upstreamCommit:'dfedbdb33dc96ef6b62eacb281babe6b3329f5e6',kind:'AssetStore, HD index/crop and existing roadway kit reference; no browser capture',real:1,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,hdCanvas:[256,256],reviewedFullSourceCrop:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-147-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


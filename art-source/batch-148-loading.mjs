// Run from repository root: node art-source/batch-148-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const file='assets/textures/walls/tex_z3_window.png';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z3_tile','tex_z3_window']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const base=assets.frame('tex_z3_tile'),t=assets.frame('tex_z3_window');assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,false);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(x===0||x===63||y===0||y===63)assert.equal(t.data[y*64+x],base.data[y*64+x]);
const hi=PNG.sync.read(readFileSync('assets-hd/textures/walls/tex_z3_window.png'));assert.deepEqual([hi.width,hi.height],[256,256]);
assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[256,256]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file];assert.equal(entry.status,'ok');assert.equal(entry.raw,'art-source/tex_z3_window/raw-v2.png');
assert.ok(entry.box[0]<100&&entry.box[1]<190&&entry.box[2]>1155&&entry.box[3]>985,'HD crop must contain the complete window and rim');
const refs=[];for(const [zone,kit]of Object.entries(KITS))for(const room of kit.rooms)if(room.accent?.tex_z3_window)refs.push({zone,room:room.type,weight:room.accent.tex_z3_window});
assert.deepEqual(refs,[{zone:'Z3',room:'ward',weight:2}]);
const report={upstreamCommit:'e8c036835ecc6b2dca7fd27525a74a62eba0e041',kind:'AssetStore native loading, HD index/crop and existing ward kit reference; no browser capture',real:2,placeholders:0,canvas:[64,64],opaqueGlass:true,fullbrightPixels:0,hospitalPerimeterMatches:true,hdCanvas:[256,256],correctedRawSelected:true,wholeWindowInsideHdCrop:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-148-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


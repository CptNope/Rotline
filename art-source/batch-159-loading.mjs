// Run from repository root: node art-source/batch-159-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {PICKUPS} from '../src/game/defs.js';
import {ITEMS} from '../src/procgen/kits.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8')),file='assets/sprites/pickups/pkp_map.png';
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['pkp_map']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('pkp_map');assert.deepEqual([t.w,t.h],[32,32]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
const hi=PNG.sync.read(readFileSync('assets-hd/sprites/pickups/pkp_map.png'));assert.deepEqual([hi.width,hi.height],[128,128]);
assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[128,128]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file];assert.equal(entry.raw,'art-source/pkp_map/raw-v1.png');
assert.equal(PICKUPS.pkp_map.map,true);assert.equal(ITEMS.rare.pkp_map,3);assert.equal(assets.asset('pkp_map').tags.role,'item');
const report={upstreamCommit:'d814d183a59e6723948ec49d21b85f4ee2f88b3b',kind:'Actual AssetStore loading, HD index, existing automap pickup definition and Scavenge rare-item reference; no browser capture',real:1,placeholders:0,nativeCanvas:[32,32],hdCanvas:[128,128],nativeFullbrightPixels:0,existingAutomapReveal:true,existingRareItemWeight:3,kitChangesRequired:false,gameplayCodeChanges:false};
writeFileSync('art-source/batch-159-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

// Run from repository root: node art-source/batch-158-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {PICKUPS} from '../src/game/defs.js';
import {ITEMS} from '../src/procgen/kits.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8')),file='assets/sprites/pickups/pkp_nightvision.png';
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['pkp_nightvision']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('pkp_nightvision');assert.deepEqual([t.w,t.h],[32,32]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);assert.equal(t.bright.reduce((a,b)=>a+b,0),1);
const hi=PNG.sync.read(readFileSync('assets-hd/sprites/pickups/pkp_nightvision.png'));assert.deepEqual([hi.width,hi.height],[128,128]);
assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[128,128]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file];assert.equal(entry.raw,'art-source/pkp_nightvision/raw-v1.png');assert.deepEqual(entry.glowPalette,[38]);
assert.equal(PICKUPS.pkp_nightvision.power.nightVision,60);assert.equal(ITEMS.rare.pkp_nightvision,4);assert.equal(assets.asset('pkp_nightvision').tags.role,'item');
const report={upstreamCommit:'b6b0c8890d68f207271c73cb8f7a1380ee2083ad',kind:'Actual AssetStore loading, HD index, existing pickup definition and Scavenge rare-item reference; no browser capture',real:1,placeholders:0,nativeCanvas:[32,32],hdCanvas:[128,128],nativeFullbrightPixels:1,greenOnlyHdGlow:true,existingNightVisionDurationSeconds:60,existingRareItemWeight:4,kitChangesRequired:false,gameplayCodeChanges:false};
writeFileSync('art-source/batch-158-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

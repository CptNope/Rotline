// Run from repository root: node art-source/batch-157-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
import {Rng} from '../src/procgen/rng.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8')),file='assets/textures/flats/flr_mud.png';
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['flr_mud']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('flr_mud');assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,false);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
for(let y=0;y<64;y++)assert.equal(t.data[y*64],t.data[y*64+63]);
for(let x=0;x<64;x++)assert.equal(t.data[x],t.data[63*64+x]);
const hi=PNG.sync.read(readFileSync('assets-hd/textures/flats/flr_mud.png'));assert.deepEqual([hi.width,hi.height],[256,256]);
assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[256,256]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file];assert.equal(entry.status,'ok');assert.equal(entry.raw,'art-source/flr_mud/processed-seam-source-v1.png');
const yard=KITS.Z5.rooms.find(r=>r.type==='yard');assert.deepEqual(yard.floor,{flr_dirt:2,flr_asphalt:1,flr_mud:1});
for(const id of Object.keys(yard.floor))assert.equal(manifest.assets.find(a=>a.id===id)?.tags.role,'floor');
const rng=new Rng('MUD157'),counts={};for(let i=0;i<128;i++){const id=rng.weighted(yard.floor);counts[id]=(counts[id]||0)+1;}
assert.ok(counts.flr_mud>0);assert.ok(counts.flr_dirt>0&&counts.flr_asphalt>0);
const report={upstreamCommit:'bd151de11d7fbe08f93a17d45dea486d8cb69d9e',kind:'Actual AssetStore native loading, HD index and actual generator RNG weighted floor selection; no generated-map or browser capture',real:1,placeholders:0,nativeCanvas:[64,64],hdCanvas:[256,256],fullbrightPixels:0,nativeOppositeEdgesMatch:true,addedKitReference:{zone:'Z5',room:'yard',role:'floor',weight:1},floorWeights:yard.floor,weightedSelectionSamples:counts,kitChangesRequired:true};
writeFileSync('art-source/batch-157-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

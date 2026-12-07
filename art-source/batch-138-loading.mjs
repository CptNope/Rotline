// Run from repository root: node art-source/batch-138-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['prp_rubble']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('prp_rubble');assert.deepEqual([t.w,t.h],[128,64]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
for(let y=0;y<64;y++){assert.equal(t.data[y*128]>>>24,0);assert.equal(t.data[y*128+127]>>>24,0);}
let bottom=0;for(let x=0;x<128;x++)bottom+=(t.data[63*128+x]>>>24)===255;assert.ok(bottom>0);
const a=assets.asset('prp_rubble');assert.equal(a.tags.role,'prop');assert.equal(a.tags.blocks,true);
const refs=[];for(const [zone,kit] of Object.entries(KITS))for(const room of kit.rooms)if(room.props?.prp_rubble)refs.push({zone,room:room.type,weight:room.props.prp_rubble});
assert.deepEqual(refs,[{zone:'Z2',room:'wreck field',weight:1},{zone:'Z4',room:'tunnel',weight:2},{zone:'Z7',room:'overgrown street',weight:1}]);
const report={upstreamCommit:'91d8018b60108fc0a80e5720f995412a33908b60',kind:'AssetStore loading, sprite bounds/alpha/glow and current upstream Scavenge kit references; no browser capture',real:1,placeholders:0,canvas:[128,64],fullbrightPixels:0,sideEdgesClear:true,bottomRowOpaque:bottom,blockingProp:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-138-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


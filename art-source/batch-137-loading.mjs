// Run from repository root: node art-source/batch-137-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['prp_radio']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('prp_radio');assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);
const bright=t.bright.reduce((s,v)=>s+v,0);assert.equal(bright,33);
let bottom=0;for(let x=0;x<64;x++)bottom+=(t.data[63*64+x]>>>24)===255;assert.ok(bottom>0);
const a=assets.asset('prp_radio');assert.equal(a.tags.role,'prop');assert.equal(a.tags.blocks,true);
const refs=[];
for(const [zone,kit] of Object.entries(KITS))for(const room of kit.rooms)if(room.props?.prp_radio)refs.push({zone,room:room.type,weight:room.props.prp_radio});
assert.deepEqual(refs,[{zone:'Z5',room:'yard',weight:1},{zone:'Z6',room:'barracks',weight:1},{zone:'Z6',room:'command centre',weight:2}]);
const report={upstreamCommit:'c27a19bc88b7eaa2b87d4061acfa8607d6c4705e',kind:'AssetStore loading, sprite anchor/alpha/glow and current upstream Scavenge kit references; no browser capture',real:1,placeholders:0,canvas:[64,64],fullbrightPixels:bright,bottomRowOpaque:bottom,blockingProp:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-137-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


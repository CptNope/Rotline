// Run from repository root: node art-source/batch-136-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['int_terminal']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const frames=[0,1].map(i=>assets.frame('int_terminal',null,i));
for(const t of frames){assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,false);assert.equal(t.placeholder,false);}
const bright=frames.map(t=>t.bright.reduce((s,v)=>s+v,0));assert.ok(bright[0]>0);assert.equal(bright[0],bright[1]);
let changed=0;
for(let y=0;y<64;y++)for(let x=0;x<64;x++){
 const i=y*64+x;
 if(frames[0].data[i]!==frames[1].data[i]){assert.ok(x>=15&&x<=48&&(y===20||y===35));changed++;}
 if(x>=16&&x<48&&y>=24&&y<32)assert.equal(frames[0].data[i],frames[1].data[i]);
}
assert.equal(changed,68);
assert.equal(assets.animated('int_terminal',0,2),frames[0]);
assert.equal(assets.animated('int_terminal',0.5,2),frames[1]);
assert.equal(assets.animated('int_terminal',1,2),frames[0]);
const report={upstreamCommit:'879d2c8338e89dace4024e7cc322eda869e23cb3',kind:'workspace AssetStore and native animation selection, no browser capture',real:2,placeholders:0,canvas:[64,64],fullbrightPixels:bright,onlyMovingScanlineChanges:true,changedPixels:changed,animationFps:2,blankCentre:[16,24,48,32],runtimeCodeChanged:false};
writeFileSync('art-source/batch-136-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


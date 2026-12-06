// Run from repository root: node art-source/batch-114-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['fx_nail','fx_tracer']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const frames=[];
for(const id of ['fx_nail','fx_tracer']){
 const tex=assets.frame(id),opaque=Array.from(tex.data).filter(v=>(v>>>24)===255).length,emissive=tex.bright.reduce((s,v)=>s+v,0);
 assert.deepEqual([tex.w,tex.h],[16,16]);assert.equal(tex.placeholder,false);assert.equal(assets.frameCount(id),1);assert.equal(assets.asset(id).source,'hand');assert.ok(tex.hasAlpha);
 assert.equal(emissive,id==='fx_tracer'?opaque:0);frames.push({id,canvas:[tex.w,tex.h],frames:1,opaquePixels:opaque,fullbrightPixels:emissive,placeholder:tex.placeholder,source:'hand'});
}
writeFileSync('art-source/batch-114-loading.json',JSON.stringify({kind:'workspace engine texture-loading check',real:assets.stats.real,placeholders:assets.stats.placeholder,frames},null,2)+'\n');console.log(JSON.stringify(frames));

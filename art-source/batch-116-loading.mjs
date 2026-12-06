// Run from repository root: node art-source/batch-116-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['ui_title_bg']);
const tex=assets.frame('ui_title_bg');
assert.deepEqual([tex.w,tex.h],[384,216]);
assert.equal(tex.placeholder,false);assert.equal(tex.hasAlpha,false);
assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
assert.equal(assets.frameCount('ui_title_bg'),1);
assert.equal(tex.bright.reduce((s,v)=>s+v,0),0);
writeFileSync('art-source/batch-116-loading.json',JSON.stringify({kind:'workspace AssetStore texture loading; no browser capture',id:'ui_title_bg',real:1,placeholders:0,canvas:[tex.w,tex.h],opaque:true,fullbrightPixels:0},null,2)+'\n');
console.log('Title backdrop loads as a real opaque 384x216 texture; zero placeholders.');


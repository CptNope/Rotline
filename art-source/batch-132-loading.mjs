// Run from repository root: node art-source/batch-132-loading.mjs
// Uses the current upstream ending branch with an in-memory blit.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const present=new Set(JSON.parse(readFileSync('assets/present.json','utf8')));
assert.ok(present.has('assets/ui/ui_ending_bg.png'));
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['ui_ending_bg']);
assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const image=assets.frame('ui_ending_bg');assert.deepEqual([image.w,image.h],[384,216]);assert.equal(image.placeholder,false);assert.equal(image.hasAlpha,false);
assert.equal(image.bright.reduce((s,v)=>s+v,0),0);
const src=readFileSync('art-source/batch-132-main-source.txt','utf8');
assert.match(src,/await assets.load\(\['ui_title_bg', 'ui_logo', 'ui_ending_bg'/);
const branch=src.match(/const ending = this.assets.frame\('ui_ending_bg'\);\s*if \(this.menu.screen === 'ending' && !ending.placeholder\) \{ r.blit\(ending, 0, 0\); return; \}/);
assert.ok(branch);
let calls=0;const buf=new Uint32Array(384*216);
const context={assets,menu:{screen:'ending'}};
const r={blit(tex,x,y){assert.deepEqual([x,y],[0,0]);assert.equal(tex,image);buf.set(tex.data);calls++;}};
new Function('r',branch[0]).call(context,r);assert.equal(calls,1);
const report={upstreamCommit:'bbb6e2e07884e7ed11bac1c510f6c3ffc1e6e450',kind:'AssetStore and extracted upstream ending draw branch with in-memory blit; not a browser capture',real:1,placeholders:0,canvas:[384,216],opaque:true,fullbrightPixels:0,presentIncludesEnding:true,bootAlreadyLoadsEnding:true,endingBlit:[0,0]};
writeFileSync('art-source/batch-132-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));



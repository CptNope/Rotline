// Run from repository root: node art-source/batch-139-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['fx_ceiling_dust']);assert.equal(assets.stats.real,4);assert.equal(assets.stats.placeholder,0);
const frames=[0,1,2,3].map(i=>assets.frame('fx_ceiling_dust',null,i));
for(const t of frames){assert.deepEqual([t.w,t.h],[32,32]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));}
const {Effect}=new Function('let nextUid=1;'+readFileSync('art-source/batch-139-entities-excerpt.txt','utf8')+';return {Effect};')();
const e=new Effect('fx_ceiling_dust',2.5,3.5,assets,{z:0.6}),world={assets};
assert.equal(e.anim.fps,14);assert.equal(e.anim.loop,false);assert.equal(e.anim.tex(assets),frames[0]);
const order=[0];
for(let i=1;i<4;i++){e.update(1/14+0.000001,world);assert.equal(e.removed,false);assert.equal(e.anim.tex(assets),frames[i]);order.push(i);}
const s=e.sprite(world);assert.equal(s.tex,frames[3]);assert.deepEqual([s.x,s.y,s.z],[2.5,3.5,0.35]);assert.equal(s.fullbright,undefined);
e.update(1/14+0.000001,world);assert.equal(e.removed,true);
const report={upstreamCommit:'62dd5bcc2944c43a182efb074049a96aa2d9a4c3',kind:'AssetStore plus extracted upstream Anim/Thing/Effect classes with UID fixture; no browser capture',real:4,placeholders:0,canvas:[32,32],frameOrder:order,fps:14,loop:false,removedAfterSeconds:4/14,centreAnchor:true,spawnHeight:0.6,fullbrightPixels:0};
writeFileSync('art-source/batch-139-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


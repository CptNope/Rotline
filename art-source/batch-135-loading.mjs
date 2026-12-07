// Run from repository root: node art-source/batch-135-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['int_alarm']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const frames=[0,1].map(i=>assets.frame('int_alarm',null,i));
for(const t of frames){assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.placeholder,false);assert.equal(t.hasAlpha,false);}
const bright=frames.map(t=>t.bright.reduce((s,n)=>s+n,0));assert.ok(bright[0]>0);assert.equal(bright[1],0);
const mask=PNG.sync.read(readFileSync('art-source/int_alarm/lens-edit-mask.png'));
let diffs=0;
for(let i=0;i<4096;i++)if(frames[0].data[i]!==frames[1].data[i]){assert.equal(mask.data[i*4],255);diffs++;}
const s=JSON.parse(readFileSync('art-source/batch-135-world-excerpts.json','utf8'));
class Enemy{wake(){this.woken=(this.woken||0)+1;}}
const Methods=new Function('Enemy','return class {'+s.method+'}')(Enemy);
const e=new Enemy(),w=new Methods();Object.assign(w,{level:{walls:['int_alarm','tex_z0_conc_a'],wallFrame:[-1,-1]},things:[e],alarm:false,alarmT:3});
new Function(s.initial).call(w);assert.deepEqual(w.level.wallFrame,[1,-1]);
w.setAlarm(true);assert.equal(w.alarm,true);assert.equal(w.alarmT,0);assert.deepEqual(w.level.wallFrame,[-1,-1]);assert.equal(e.woken,1);
w.setAlarm(false);assert.equal(w.alarm,false);assert.deepEqual(w.level.wallFrame,[1,-1]);
const report={upstreamCommit:s.upstream,kind:'AssetStore plus extracted World initial-alarm and setAlarm code; no browser capture',real:2,placeholders:0,canvas:[64,64],fullbrightPixels:bright,changedPixels:diffs,onlyLensChanges:true,initialUsesDarkFrame:true,activeEnablesAnimation:true,offSelectsFrame2:true,enemiesWakeOnAlarm:true};
writeFileSync('art-source/batch-135-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


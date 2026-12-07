// Run from repository root: node art-source/batch-134-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z0_collapse']);assert.equal(assets.stats.real,4);assert.equal(assets.stats.placeholder,0);assert.equal(assets.frameCount('tex_z0_collapse'),4);
for(let i=0;i<4;i++){const t=assets.frame('tex_z0_collapse',null,i);assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,false);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));}
const Methods=new Function('return class {'+readFileSync('art-source/batch-134-world-methods.txt','utf8')+'}')();
let dust=0,sounds=0;
const level={inside:(x,y)=>x===1&&y===1,idx:()=>0,walls:['tex_z0_conc_a'],wallFrame:[-1]};
const w=new Methods();Object.assign(w,{assets,level,collapsing:[],sfx:()=>sounds++,spawnEffect:(id)=>{assert.equal(id,'fx_ceiling_dust');dust++;},flowFrom:0});
w.collapse(1,1);assert.equal(level.walls[0],'tex_z0_collapse');assert.equal(level.wallFrame[0],0);
const sequence=[0];
for(let i=1;i<=3;i++){w.updateCollapses(1/6+0.00001);sequence.push(level.wallFrame[0]);assert.equal(level.wallFrame[0],i);assert.equal(level.walls[0],'tex_z0_collapse');}
w.updateCollapses(1/6+0.00001);assert.equal(level.walls[0],null);assert.equal(level.wallFrame[0],-1);assert.equal(w.collapsing.length,0);assert.equal(w.flowFrom,-1);assert.equal(dust,1);assert.equal(sounds,1);
const report={upstreamCommit:'960051b15499aba5080ab4ae50e05d8e9468a3ac',kind:'AssetStore plus extracted upstream World collapse/updateCollapses methods; no browser capture',real:4,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,frameOrder:sequence,fps:6,wallClearsAfterSeconds:2/3,dustSpawned:true,collapseSound:true,flowInvalidated:true};
writeFileSync('art-source/batch-134-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


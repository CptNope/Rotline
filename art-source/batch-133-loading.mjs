// Run from repository root: node art-source/batch-133-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['ui_overlay_gasmask']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const mask=assets.frame('ui_overlay_gasmask');
assert.deepEqual([mask.w,mask.h],[384,216]);assert.equal(mask.hasAlpha,true);assert.equal(mask.placeholder,false);
assert.equal(mask.bright.reduce((s,v)=>s+v,0),0);
for(let y=60;y<132;y++)for(let x=96;x<288;x++)assert.equal(mask.data[y*384+x]>>>24,0,'central aiming view transparent');
for(const [cx,cy] of [[96,108],[288,108],[192,92],[192,108]])assert.equal(mask.data[cy*384+cx]>>>24,0);
const src=readFileSync('art-source/batch-133-hud-branch.txt','utf8');
const draw=new Function('p','r','assets',src);
const bg=0xFF336699,buf=new Uint32Array(384*216);buf.fill(bg);let calls=0;
const r={blit(t,ox,oy){assert.deepEqual([ox,oy],[0,0]);assert.equal(t,mask);calls++;for(let i=0;i<t.data.length;i++)if((t.data[i]>>>24)===255)buf[i]=t.data[i];}};
draw({power:{gasmask:0}},r,assets);assert.equal(calls,0);assert.ok(buf.every(x=>x===bg));
draw({power:{gasmask:30}},r,assets);assert.equal(calls,1);
for(let i=0;i<buf.length;i++)assert.equal(buf[i],(mask.data[i]>>>24)===255?mask.data[i]:bg);
const report={upstreamCommit:'4cd0c4df672ca415fc803275d1ba00f2958af3fc',kind:'AssetStore plus extracted upstream gasmask HUD condition and in-memory alpha blit; not browser capture',real:1,placeholders:0,canvas:[384,216],aimingClearRegion:[96,60,288,132],bothLensCentresClear:true,fullbrightPixels:0,activeBlits:1,inactiveBlits:0,transparentPixelsPreserveUnderlyingView:true};
writeFileSync('art-source/batch-133-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


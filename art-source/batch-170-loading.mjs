// Run from repository root: node art-source/batch-170-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const file='assets/sprites/props/dcl_blood_floor_b.png',manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['dcl_blood_floor_b']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('dcl_blood_floor_b');assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
for(const path of [file,'assets-hd/sprites/props/dcl_blood_floor_b.png']){
 const im=PNG.sync.read(readFileSync(path)),factor=im.width/64;assert.ok([1,4].includes(factor));assert.equal(im.height,64*factor);
 for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(Math.min(x,y,im.width-1-x,im.height-1-y)<5*factor)assert.equal(im.data[(y*im.width+x)*4+3],0,'clear border for rotation');
}
assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[256,256]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file],processing=JSON.parse(readFileSync('art-source/batch-170-processing.json','utf8'));assert.equal(entry.raw,'art-source/dcl_blood_floor_b/raw-v1.png');assert.deepEqual(entry.at,processing.destination);assert.deepEqual(entry.normalPalette,[0,23,24,25,26]);
assert.equal(assets.asset('dcl_blood_floor_b').tags.role,'decal');assert.equal(assets.asset('dcl_blood_floor_b').tags.surface,'floor');assert.notEqual(assets.asset('dcl_blood_floor_b').tags.blocks,true);
const report={upstreamCommit:'75db5bc9a2e71dad913c06c622126a44058ee4e1',kind:'Actual AssetStore loading, native and HD transparent margins, HD index and manifest floor-decal tags; no browser or surface-rendering test',real:1,placeholders:0,nativeCanvas:[64,64],hdCanvas:[256,256],nativeFullbrightPixels:0,clearBorderOnEverySide:true,minimumNativeMargin:5,manifestRole:'decal',manifestSurface:'floor',blocking:false,detachedDropletsExpected:true,gameplayCodeChanges:false,upstreamIntegration:'docs/ENGINE.md documents floor-decal rendering and automatic blood placement; local partial engine is older'};
writeFileSync('art-source/batch-170-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


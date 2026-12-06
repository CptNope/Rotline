// Run from repository root: node art-source/batch-112-playback.mjs
// Exercises the engine Effect class and real PNG textures without a browser.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {Effect} from '../src/game/entities.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['fx_acid_splash']);assert.equal(assets.stats.real,4);assert.equal(assets.stats.placeholder,0);
const world={assets},effect=new Effect('fx_acid_splash',5,7,assets),frames=[];
assert.equal(effect.anim.loop,false);assert.equal(effect.anim.fps,14);
for(let phase=0;phase<4;phase++){
 if(phase)effect.update((1+1e-6)/effect.anim.fps,world);
 const sprite=effect.sprite(world),tex=sprite.tex,index=effect.anim.frameIndex(assets);
 assert.equal(index,phase);assert.ok(!effect.removed);assert.equal(tex.placeholder,false);assert.deepEqual([tex.w,tex.h],[32,32]);assert.deepEqual([sprite.x,sprite.y],[5,7]);
 const emitting=tex.bright.reduce((sum,v)=>sum+v,0);assert.ok(emitting>0);
 frames.push({frameIndex:index,time:effect.anim.t,canvas:[tex.w,tex.h],emissiveTexels:emitting,placeholder:tex.placeholder,pixelsSHA256:createHash('sha256').update(new Uint8Array(tex.data.buffer)).digest('hex')});
}
effect.update((1+1e-6)/effect.anim.fps,world);assert.equal(effect.removed,true);assert.equal(new Set(frames.map(f=>f.pixelsSHA256)).size,4);
const report={kind:'engine effect playback with real native PNGs',engineReference:{commit:'4e63f3c540c788438471ca73542c74e22fe4d07a',file:'src/game/entities.js',blob:'89b394b1f021e5b229a91e6d4ae47cab0b2748f7',effectClassSHA256:createHash('sha256').update(Effect.toString().replace(/\s/g,'')).digest('hex')},effect:'fx_acid_splash',animationFps:effect.anim.fps,loop:false,frames,removedAfterFinalFrame:effect.removed,removedAt:effect.anim.t,hdValidatedSeparately:true};
writeFileSync('art-source/batch-112-playback.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

// Run from repository root: node art-source/batch-113-playback.mjs
// Exercises the engine Effect loop using the real cloud PNGs and hazmat lifetime.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {Effect} from '../src/game/entities.js';
import {ENEMIES} from '../src/game/defs.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['fx_toxic_cloud']);assert.equal(assets.stats.real,4);assert.equal(assets.stats.placeholder,0);
const config=ENEMIES.enm_hazmat.onDeath.cloud,ticks=[],world={assets,areaHurt:(x,y,hurt)=>ticks.push({time:effect.anim.t,x,y,...hurt})};
assert.equal(config.fx,'fx_toxic_cloud');
const effect=new Effect(config.fx,5,7,assets,{loopFor:config.seconds,hurt:{damage:config.damage,radius:config.radius,toxic:true}}),frames=[];
assert.equal(effect.anim.loop,true);assert.equal(effect.anim.fps,14);
let previous=-1,elapsed=0;
while(!effect.removed&&elapsed<config.seconds+.1){
 const index=effect.anim.frameIndex(assets),sprite=effect.sprite(world),tex=sprite.tex;
 assert.equal(tex.placeholder,false);assert.deepEqual([tex.w,tex.h],[64,64]);assert.deepEqual([sprite.x,sprite.y],[5,7]);assert.equal(Boolean(sprite.fullbright),false);assert.equal(tex.bright.reduce((s,v)=>s+v,0),0);
 if(index!==previous){frames.push({frameIndex:index,time:effect.anim.t,pixelsSHA256:createHash('sha256').update(new Uint8Array(tex.data.buffer)).digest('hex')});previous=index;}
 effect.update(1/60,world);elapsed+=1/60;
}
assert.deepEqual(frames.slice(0,8).map(f=>f.frameIndex),[0,1,2,3,0,1,2,3]);assert.equal(new Set(frames.slice(0,4).map(f=>f.pixelsSHA256)).size,4);assert.equal(frames[0].pixelsSHA256,frames[4].pixelsSHA256);
assert.equal(effect.removed,true);assert.ok(elapsed>=config.seconds-.001&&elapsed<=config.seconds+1/60+.001);assert.ok(ticks.length>=9);
for(const tick of ticks){assert.equal(tick.damage,config.damage);assert.equal(tick.radius,config.radius);assert.equal(tick.toxic,true);}
const report={kind:'engine looping effect playback with real native PNGs',engineReference:{commit:'26d274173b13d5d33274f17b1a1a810402eab661',file:'src/game/entities.js',blob:'89b394b1f021e5b229a91e6d4ae47cab0b2748f7',effectClassSHA256:createHash('sha256').update(Effect.toString().replace(/\s/g,'')).digest('hex')},effect:config.fx,animationFps:effect.anim.fps,loop:true,lifetime:config.seconds,nonEmissive:true,firstTwoCycles:frames.slice(0,8),frameChanges:frames.length,hazardCallbacks:ticks.length,removedAfterLifetime:effect.removed,removedAt:elapsed,hdValidatedSeparately:true};
writeFileSync('art-source/batch-113-playback.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

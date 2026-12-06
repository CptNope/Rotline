// Run from repository root: node art-source/batch-115-playback.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {Projectile,Anim} from '../src/game/entities.js';
import {ENEMIES} from '../src/game/defs.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['fx_spore']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const config=ENEMIES.bos_hiveheart.attack;assert.equal(config.fx,'fx_spore');
const projectile=new Projectile({fx:config.fx,x:5,y:7,dx:1,dy:0,speed:config.speed,damage:config.damage,owner:'enemy',hitFx:config.hitFx},assets),world={assets,level:{blocks:()=>false},player:{dead:true}},frames=[];
assert.equal(projectile.anim.fps,12);assert.equal(projectile.anim.loop,true);
for(let phase=0;phase<4;phase++){
 if(phase)projectile.update((1+1e-6)/projectile.anim.fps,world);
 const sprite=projectile.sprite(world),tex=sprite.tex,index=projectile.anim.frameIndex(assets),emissive=tex.bright.reduce((s,v)=>s+v,0);
 assert.equal(index,phase%2);assert.equal(tex.placeholder,false);assert.deepEqual([tex.w,tex.h],[32,32]);assert.ok(!projectile.removed);assert.equal(sprite.fullbright,true);assert.ok(emissive>0);
 frames.push({frameIndex:index,time:projectile.age,x:projectile.x,y:projectile.y,emissiveTexels:emissive,pixelsSHA256:createHash('sha256').update(new Uint8Array(tex.data.buffer)).digest('hex')});
}
assert.equal(frames[0].pixelsSHA256,frames[2].pixelsSHA256);assert.equal(frames[1].pixelsSHA256,frames[3].pixelsSHA256);assert.notEqual(frames[0].pixelsSHA256,frames[1].pixelsSHA256);assert.ok(frames[1].emissiveTexels>frames[0].emissiveTexels*1.5);assert.ok(frames[3].x>frames[0].x);
const report={kind:'workspace engine projectile playback with real native PNGs',engineReference:{commit:'c5de4f562d6cf953308e9d4f1a0a15299b6bf4a0',file:'src/game/entities.js',blob:'89b394b1f021e5b229a91e6d4ae47cab0b2748f7',animationClassSHA256:createHash('sha256').update(Anim.toString().replace(/\s/g,'')).digest('hex')},effect:config.fx,sourceBoss:'bos_hiveheart',animationFps:projectile.anim.fps,loop:true,frames,placeholders:assets.stats.placeholder,hdValidatedSeparately:true};
writeFileSync('art-source/batch-115-playback.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

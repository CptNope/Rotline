// Run from repository root: node art-source/batch-140-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z1_brick_a','tex_z1_brick_c']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const a=assets.frame('tex_z1_brick_a'),c=assets.frame('tex_z1_brick_c');
assert.deepEqual([c.w,c.h],[64,64]);assert.equal(c.hasAlpha,false);assert.ok(c.bright.every(v=>v===0));
for(let y=0;y<64;y++){assert.equal(c.data[y*64],a.data[y*64]);assert.equal(c.data[y*64+63],a.data[y*64+63]);}
for(let x=0;x<64;x++){assert.equal(c.data[x],a.data[x]);assert.equal(c.data[63*64+x],a.data[63*64+x]);}
const refs=[];
for(const [name,part] of [['corridor',KITS.Z1.corridor],...KITS.Z1.rooms.map(x=>[x.type,x])])if(part.walls?.tex_z1_brick_c)refs.push({room:name,weight:part.walls.tex_z1_brick_c});
assert.deepEqual(refs,[{room:'corridor',weight:1},{room:'street',weight:1},{room:'alley',weight:1}]);
// New references use the existing generator's weighted wall schema and manifest role.
const byId=new Map(manifest.assets.map(x=>[x.id,x]));
for(const kit of Object.values(KITS))for(const part of [kit.corridor,...kit.rooms]){
 for(const field of ['walls','accent'])if(part[field]){
  const entries=typeof part[field]==='string'?[[part[field],1]]:Object.entries(part[field]);
  for(const [id,weight]of entries){assert.equal(byId.get(id)?.tags.role,'wall',id);assert.ok(Number.isFinite(weight)&&weight>0);}
 }
}
const report={upstreamCommit:'8f1037b328d67e5c182d7ba5ead7ebea4cacca9a',kind:'AssetStore, exact brick-A edge compatibility and all kit wall ID/weight checks; no browser capture',real:2,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,allFourPerimeterEdgesMatchA:true,scavengeKitReferences:refs,allKitWallRolesAndWeightsValid:true};
writeFileSync('art-source/batch-140-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


// Run from repository root: node art-source/batch-145-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z6_sandbag','tex_z6_sandbag_b']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const a=assets.frame('tex_z6_sandbag'),b=assets.frame('tex_z6_sandbag_b');assert.deepEqual([b.w,b.h],[64,64]);assert.equal(b.hasAlpha,false);assert.equal(b.placeholder,false);assert.ok(b.bright.every(v=>v===0));
for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(x<2||x>=62||y<2||y>=62)assert.equal(b.data[y*64+x],a.data[y*64+x]);
const refs=[];for(const [zone,kit]of Object.entries(KITS))for(const room of kit.rooms)if(room.walls?.tex_z6_sandbag_b)refs.push({zone,room:room.type,weight:room.walls.tex_z6_sandbag_b});
assert.deepEqual(refs,[{zone:'Z6',room:'checkpoint',weight:1}]);
const report={upstreamCommit:'425bad4bb03ad1c20f8c958f069235372fe7c8bb',kind:'AssetStore, exact2px sandbag perimeter compatibility and existing checkpoint kit reference; no browser capture',real:2,placeholders:0,canvas:[64,64],opaque:true,fullbrightPixels:0,twoPixelPerimeterMatchesOriginal:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-145-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


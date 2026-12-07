// Run from repository root: node art-source/batch-150-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const files=[1,2].map(n=>`assets/textures/walls/tex_z3_monitor_f${n}.png`);
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['tex_z3_monitor']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);assert.equal(assets.frameCount('tex_z3_monitor'),2);
const native=[0,1].map(n=>assets.frame('tex_z3_monitor',null,n));
assert.equal(assets.animated('tex_z3_monitor',0),native[0]);assert.equal(assets.animated('tex_z3_monitor',1/6),native[1]);assert.equal(assets.animated('tex_z3_monitor',2/6),native[0]);
const changed=[];
for(const t of native){assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,false);assert.equal(t.placeholder,false);for(let y=0;y<64;y++)assert.equal(t.data[y*64],t.data[y*64+63]);for(let x=0;x<64;x++)assert.equal(t.data[x],t.data[63*64+x]);}
for(let i=0;i<4096;i++){
 if(native[0].bright[i])assert.ok(i%64>=35&&i%64<60&&Math.floor(i/64)>=10&&Math.floor(i/64)<21,'glow stays in the one live screen');
 if(native[0].data[i]!==native[1].data[i]){assert.ok(native[0].bright[i]);changed.push(i);}
}
assert.equal(changed.length,18);
const hd=files.map(f=>PNG.sync.read(readFileSync(f.replace('assets/','assets-hd/'))));
const index=JSON.parse(readFileSync('assets-hd/index.json','utf8')),map=JSON.parse(readFileSync('art-source/hd-map.json','utf8'));
for(let n=0;n<2;n++){assert.deepEqual([hd[n].width,hd[n].height],[256,256]);assert.deepEqual(index.files[files[n]],[256,256]);assert.equal(map[files[n]].raw,'art-source/tex_z3_monitor/raw-v1.png');assert.deepEqual(map[files[n]].box,map[files[0]].box);}
for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(!changed.includes(Math.floor(y/4)*64+Math.floor(x/4))){const p=(y*256+x)*4;assert.deepEqual(hd[0].data.subarray(p,p+4),hd[1].data.subarray(p,p+4),'HD pixels outside the flicker edit must remain identical');}
const refs=[];for(const [zone,kit]of Object.entries(KITS))for(const room of kit.rooms)if(room.accent?.tex_z3_monitor)refs.push({zone,room:room.type,weight:room.accent.tex_z3_monitor});
assert.deepEqual(refs,[{zone:'Z3',room:'office',weight:1},{zone:'Z3',room:'surgery',weight:2}]);
const report={upstreamCommit:'1476b2beff675fc16b77f711f46513ed46afff1f',kind:'Actual AssetStore loading and animation loop, native/HD static-region checks and existing kit references; no browser capture',real:2,placeholders:0,nativeCanvas:[64,64],hdCanvas:[256,256],changedNativeTexels:changed.length,onlyExistingTraceChanges:true,hdStaticRegionsIdentical:true,nativeOppositeEdgesMatch:true,glowConfinedToLiveScreen:true,existingKitReferences:refs,kitChangesRequired:false};
writeFileSync('art-source/batch-150-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

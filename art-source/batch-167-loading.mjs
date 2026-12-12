// Run from repository root: node art-source/batch-167-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8')),file='assets/sprites/props/prp_generator.png';
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['prp_generator']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('prp_generator');assert.deepEqual([t.w,t.h],[64,64]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
const opaque=new Set();for(let i=0;i<t.data.length;i++)if(t.data[i]>>>24===255)opaque.add(i);
const seen=new Set(),stack=[opaque.values().next().value];while(stack.length){const p=stack.pop();if(seen.has(p))continue;seen.add(p);const x=p%64,y=Math.floor(p/64);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,q=ny*64+nx;if(nx>=0&&nx<64&&ny>=0&&ny<64&&opaque.has(q)&&!seen.has(q))stack.push(q);}}
assert.equal(seen.size,opaque.size,'cords and plug must stay attached to the generator silhouette');
const base=[];for(let x=0;x<64;x++)if(t.data[63*64+x]>>>24===255)base.push(x);assert.ok(base.length);
const hi=PNG.sync.read(readFileSync('assets-hd/sprites/props/prp_generator.png'));assert.deepEqual([hi.width,hi.height],[256,256]);
assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[256,256]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file];assert.equal(entry.raw,'art-source/prp_generator/raw-v1.png');assert.deepEqual(entry.at,JSON.parse(readFileSync('art-source/batch-167-processing.json','utf8')).destination);
assert.equal(assets.asset('prp_generator').tags.role,'prop');assert.equal(assets.asset('prp_generator').tags.blocks,true);
const refs=[];for(const [zone,k]of Object.entries(KITS))for(const room of k.rooms)if(room.props?.prp_generator)refs.push({zone,room:room.type,weight:room.props.prp_generator});
assert.deepEqual(refs,[{zone:'Z2',room:'maintenance tunnel',weight:1},{zone:'Z4',room:'maintenance room',weight:1},{zone:'Z5',room:'machine room',weight:2},{zone:'Z6',room:'command centre',weight:1}]);
const report={upstreamCommit:'0ecece943d93894ad2a19435c0ac74e516b368ea',kind:'Actual AssetStore loading, generator/cord alpha connectivity, bottom anchor, HD index and existing kit references; no collision simulation or browser capture',real:1,placeholders:0,nativeCanvas:[64,64],hdCanvas:[256,256],nativeFullbrightPixels:0,nativeSingleConnectedSilhouette:true,bottomAnchored:true,manifestBlockingProp:true,existingKitReferences:refs,kitChangesRequired:false,gameplayCodeChanges:false};
writeFileSync('art-source/batch-167-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

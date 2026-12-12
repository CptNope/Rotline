// Run from repository root: node art-source/batch-164-loading.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {KITS} from '../src/procgen/kits.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8')),file='assets/sprites/props/prp_payphone.png';
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['prp_payphone']);assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);
const t=assets.frame('prp_payphone');assert.deepEqual([t.w,t.h],[64,128]);assert.equal(t.hasAlpha,true);assert.equal(t.placeholder,false);assert.ok(t.bright.every(v=>v===0));
const opaque=new Set();for(let i=0;i<t.data.length;i++)if(t.data[i]>>>24===255)opaque.add(i);
const seen=new Set(),stack=[opaque.values().next().value];while(stack.length){const p=stack.pop();if(seen.has(p))continue;seen.add(p);const x=p%64,y=Math.floor(p/64);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,q=ny*64+nx;if(nx>=0&&nx<64&&ny>=0&&ny<128&&opaque.has(q)&&!seen.has(q))stack.push(q);}}
assert.equal(seen.size,opaque.size,'hanging handset and cord must remain attached to the phone silhouette');
const base=[];for(let x=0;x<64;x++)if(t.data[127*64+x]>>>24===255)base.push(x);assert.ok(base.length);assert.equal((Math.min(...base)+Math.max(...base))/2,31.5);
const hi=PNG.sync.read(readFileSync('assets-hd/sprites/props/prp_payphone.png'));assert.deepEqual([hi.width,hi.height],[256,512]);
assert.deepEqual(JSON.parse(readFileSync('assets-hd/index.json','utf8')).files[file],[256,512]);
const entry=JSON.parse(readFileSync('art-source/hd-map.json','utf8'))[file];assert.equal(entry.raw,'art-source/prp_payphone/raw-v1.png');assert.deepEqual(entry.at,[3,2,49,126]);
assert.equal(assets.asset('prp_payphone').tags.role,'prop');assert.equal(assets.asset('prp_payphone').tags.blocks,true);
const refs=[];for(const [zone,k]of Object.entries(KITS))for(const room of k.rooms)if(room.props?.prp_payphone)refs.push({zone,room:room.type,weight:room.props.prp_payphone});
assert.deepEqual(refs,[{zone:'Z1',room:'storefront',weight:1},{zone:'Z4',room:'platform',weight:1}]);
const report={upstreamCommit:'a4074d28d120bd8b7072876c4edda8c0b1e56d04',kind:'Actual AssetStore loading, handset/cord alpha connectivity, pedestal anchor, HD index and existing kit references; no collision simulation or browser capture',real:1,placeholders:0,nativeCanvas:[64,128],hdCanvas:[256,512],nativeFullbrightPixels:0,nativeSingleConnectedSilhouette:true,nativePedestalCentreX:31.5,manifestBlockingProp:true,existingKitReferences:refs,kitChangesRequired:false,gameplayCodeChanges:false};
writeFileSync('art-source/batch-164-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

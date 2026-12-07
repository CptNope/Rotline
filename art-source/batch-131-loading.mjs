// Run from repo root: node art-source/batch-131-loading.mjs [favicon-source] [skin-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const ids=['ui_logo','ui_logo_mark','ui_logo_mark_small','ui_logo_mono'];
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(ids);assert.equal(assets.stats.real,4);assert.equal(assets.stats.placeholder,0);
for(const id of ids){assert.equal(assets.frame(id).placeholder,false);assert.equal(assets.asset(id).source,'hand');}
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const old=manifest.assets.find(a=>a.id==='ui_logo').redraw.replaces;
assert.equal(hash('art-source/ui_logo/legacy-rotline-v2.png'),old);
assert.notEqual(hash('assets/ui/ui_logo.png'),old);
const mono=PNG.sync.read(readFileSync('assets/ui/ui_logo_mono.png'));
for(let i=0;i<mono.data.length;i+=4)if(mono.data[i+3])assert.deepEqual([...mono.data.subarray(i,i+3)],[242,236,224]);
// Run the actual upstream favicon and PNG URL functions with a minimal in-memory
// document/canvas adapter. Pixel output is encoded as real PNG, then checked.
let removed=0;const links=[];
globalThis.document={
 querySelectorAll:selector=>{assert.equal(selector,'link[rel="icon"]');return [{remove(){removed++;}},{remove(){removed++;}}];},
 head:{append:link=>links.push(link)},
 createElement:tag=>{
  if(tag==='link')return {};
  assert.equal(tag,'canvas');const c={width:0,height:0,payload:null};
  c.getContext=kind=>{assert.equal(kind,'2d');return {
   createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   putImageData:(im,x,y)=>{assert.equal(x,0);assert.equal(y,0);c.payload=im;}
  };};
  c.toDataURL=()=>{assert.deepEqual([c.width,c.height],[c.payload.width,c.payload.height]);const p=new PNG({width:c.width,height:c.height});p.data=Buffer.from(c.payload.data);return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64');};
  return c;
 }
};
const skin=readFileSync(process.argv[3]||'src/ui/skin.js','utf8'),start=skin.indexOf('export function url(');
assert.ok(start>=0);let depth=0,end=-1;
for(let i=skin.indexOf('{',start);i<skin.length;i++){if(skin[i]==='{')depth++;if(skin[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(end>start);
const favicon=readFileSync(process.argv[2]||'src/ui/favicon.js','utf8').replace("import { url } from './skin.js';",'');
const {setFavicon}=await import('data:text/javascript;base64,'+Buffer.from(skin.slice(start,end)+'\n'+favicon).toString('base64'));
setFavicon(assets);assert.equal(removed,2);assert.equal(links.length,2);
for(const [i,id] of ['ui_logo_mark_small','ui_logo_mark'].entries()){
 const link=links[i],size=i===0?16:32;assert.equal(link.rel,'icon');assert.equal(link.type,'image/png');assert.equal(link.sizes,size+'x'+size);
 const p=PNG.sync.read(Buffer.from(link.href.split(',')[1],'base64'));
 const original=PNG.sync.read(readFileSync('assets/ui/'+id+'.png'));
 assert.deepEqual([p.width,p.height],[size,size]);assert.deepEqual(p.data,original.data);
}
const report={kind:'workspace AssetStore plus upstream favicon and skin.url PNG functions with in-memory document/canvas adapter',upstreamCommit:'1640a34b59887efab547e74ba8aa76f502d989cd',real:4,placeholders:0,oldWordmarkArchived:true,redrawSatisfied:true,monoPalette:['F2ECE0'],faviconSizes:[16,32],staleIconsRemoved:removed,faviconPngPixelsMatchNative:true,browserCapture:false};
writeFileSync('art-source/batch-131-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));



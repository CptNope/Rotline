// Run from repo root: node art-source/batch-124-loading.mjs [upstream-skin-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['ui_panel']);const tex=assets.frame('ui_panel');
assert.equal(assets.stats.real,1);assert.equal(assets.stats.placeholder,0);assert.equal(assets.frameCount('ui_panel'),1);
assert.deepEqual([tex.w,tex.h],[48,48]);assert.equal(tex.hasAlpha,false);assert.equal(tex.bright.reduce((s,v)=>s+v,0),0);
const native=PNG.sync.read(readFileSync('assets/ui/ui_panel.png'));
const skin=readFileSync(process.argv[2]||'src/ui/skin.js','utf8');
assert.match(skin,/border-image: var\(--rl-panel\) 8 fill \/ calc\(var\(--px\) \* 8\) stretch/);
assert.ok(skin.includes("set('--rl-panel', url(f('ui_panel')))"));
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const c={width:0,height:0};
 c.getContext=()=>({createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(im,x,y)=>{assert.equal(x,0);assert.equal(y,0);c.im=im;}});
 c.toDataURL=()=>{const p=new PNG({width:c.width,height:c.height});p.data=Buffer.from(c.im.data);return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64');};return c;
}};
const start=skin.indexOf('export function url(');let depth=0,end=-1;
for(let i=skin.indexOf('{',start);i<skin.length;i++){if(skin[i]==='{')depth++;if(skin[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);
const {url}=await import('data:text/javascript;base64,'+Buffer.from(skin.slice(start,end)).toString('base64'));
const exported=PNG.sync.read(Buffer.from(url(tex).split(',')[1],'base64'));assert.deepEqual(exported.data,native.data);
const report={kind:'workspace AssetStore and upstream skin.url with in-memory canvas; current CSS slice contract checked',upstreamCommit:'2b6f77282757e7a10195e1400cba8fdb54fdd7da',real:1,placeholders:0,canvas:[48,48],opaque:true,fullbrightPixels:0,cssBorderSlice:8,cssUsesFillAndStretch:true,cssPngPixelsMatchNative:true,browserCapture:false};
writeFileSync('art-source/batch-124-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


// Run from repo root: node art-source/batch-127-loading.mjs [upstream-skin-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
const ids=['ui_slider','ui_slider_knob'];await assets.load(ids);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const skin=readFileSync(process.argv[2]||'src/ui/skin.js','utf8');
assert.match(skin,/border-image: var\(--rl-slider\) 3 fill \/ calc\(var\(--px\) \* 3\) stretch/);
assert.ok(skin.includes("set('--rl-slider', url(f('ui_slider')))"));assert.ok(skin.includes("set('--rl-knob', url(f('ui_slider_knob')))"));
assert.ok(skin.includes('::-webkit-slider-thumb'));assert.ok(skin.includes('::-moz-range-thumb'));
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const c={width:0,height:0};
 c.getContext=()=>({createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(im,x,y)=>{assert.equal(x,0);assert.equal(y,0);c.im=im;}});
 c.toDataURL=()=>{const p=new PNG({width:c.width,height:c.height});p.data=Buffer.from(c.im.data);return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64');};return c;
}};
const start=skin.indexOf('export function url(');let depth=0,end=-1;
for(let i=skin.indexOf('{',start);i<skin.length;i++){if(skin[i]==='{')depth++;if(skin[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);
const {url}=await import('data:text/javascript;base64,'+Buffer.from(skin.slice(start,end)).toString('base64'));
for(const [i,id] of ids.entries()){
 const tex=assets.frame(id);assert.deepEqual([tex.w,tex.h],i?[8,12]:[32,8]);assert.equal(tex.placeholder,false);assert.equal(tex.hasAlpha,false);assert.equal(assets.frameCount(id),1);
 assert.equal(tex.bright.reduce((s,v)=>s+v,0),i?12:0);
 const native=PNG.sync.read(readFileSync('assets/ui/'+id+'.png')),encoded=PNG.sync.read(Buffer.from(url(tex).split(',')[1],'base64'));assert.deepEqual(encoded.data,native.data);
}
const report={kind:'workspace AssetStore and upstream skin.url with in-memory canvas; slider CSS contract inspected',upstreamCommit:'918010079315af165487ec4748c0fd3fec8e9b0e',real:2,placeholders:0,trackCanvas:[32,8],knobCanvas:[8,12],cssBorderSlice:3,cssPngPixelsMatchNative:true,webkitAndMozSelectorsPresent:true,amberGripPixels:12,browserCapture:false};
writeFileSync('art-source/batch-127-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


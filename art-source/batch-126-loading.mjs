// Run from repo root: node art-source/batch-126-loading.mjs [upstream-skin-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['ui_button']);assert.equal(assets.stats.real,3);assert.equal(assets.stats.placeholder,0);assert.equal(assets.frameCount('ui_button'),3);
const skin=readFileSync(process.argv[2]||'src/ui/skin.js','utf8');
assert.match(skin,/border-image: var\(--rl-button\) 4 fill \/ calc\(var\(--px\) \* 4\) stretch/);
for(const [name,f] of [['--rl-button',0],['--rl-button-chosen',1],['--rl-button-on',2]])assert.ok(skin.includes("set('"+name+"', url(f('ui_button', "+f+")))"));
assert.ok(skin.includes('border-image-source: var(--rl-button-chosen)'));
assert.ok(skin.includes('border-image-source: var(--rl-button-on)'));
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const c={width:0,height:0};
 c.getContext=()=>({createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(im,x,y)=>{assert.equal(x,0);assert.equal(y,0);c.im=im;}});
 c.toDataURL=()=>{const p=new PNG({width:c.width,height:c.height});p.data=Buffer.from(c.im.data);return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64');};return c;
}};
const start=skin.indexOf('export function url(');let depth=0,end=-1;
for(let i=skin.indexOf('{',start);i<skin.length;i++){if(skin[i]==='{')depth++;if(skin[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);
const {url}=await import('data:text/javascript;base64,'+Buffer.from(skin.slice(start,end)).toString('base64'));
for(let f=0;f<3;f++){
 const tex=assets.frame('ui_button',null,f);assert.deepEqual([tex.w,tex.h],[48,16]);assert.equal(tex.placeholder,false);assert.equal(tex.hasAlpha,false);
 const native=PNG.sync.read(readFileSync('assets/ui/ui_button_f'+(f+1)+'.png'));
 const encoded=PNG.sync.read(Buffer.from(url(tex).split(',')[1],'base64'));assert.deepEqual(encoded.data,native.data);
}
assert.equal(assets.frame('ui_button',null,3),assets.frame('ui_button',null,0));
const report={kind:'workspace AssetStore and upstream skin.url with in-memory canvas; CSS state mapping and slice contract inspected',upstreamCommit:'b93019e1ea58096512ac50a0185d2a2e3dc06402',real:3,placeholders:0,canvas:[48,16],states:['idle','chosen','on'],cssFrameIndices:[0,1,2],cssBorderSlice:4,cssUsesFillAndStretch:true,cssPngPixelsMatchNative:true,browserCapture:false};
writeFileSync('art-source/batch-126-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


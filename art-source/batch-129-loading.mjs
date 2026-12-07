// Run from repo root: node art-source/batch-129-loading.mjs [touch-source] [skin-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const names=['fire','use','reload','next','map','pause'];
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['ui_icons_touch']);assert.equal(assets.stats.real,6);assert.equal(assets.stats.placeholder,0);assert.equal(assets.frameCount('ui_icons_touch'),6);
for(let f=0;f<6;f++){const t=assets.frame('ui_icons_touch',null,f);assert.deepEqual([t.w,t.h],[24,24]);assert.equal(t.placeholder,false);assert.equal(t.hasAlpha,true);assert.equal(t.bright.reduce((s,v)=>s+v,0),0);}
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const c={width:0,height:0};
 c.getContext=()=>({createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(im,x,y)=>{assert.equal(x,0);assert.equal(y,0);c.im=im;}});
 c.toDataURL=()=>{const p=new PNG({width:c.width,height:c.height});p.data=Buffer.from(c.im.data);return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64');};return c;
}};
const skin=readFileSync(process.argv[3]||'src/ui/skin.js','utf8'),start=skin.indexOf('export function url(');let depth=0,end=-1;
for(let i=skin.indexOf('{',start);i<skin.length;i++){if(skin[i]==='{')depth++;if(skin[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);
const {url}=await import('data:text/javascript;base64,'+Buffer.from(skin.slice(start,end)).toString('base64'));
const source=readFileSync(process.argv[2]||'src/ui/touch.js','utf8');
const {TouchControls}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const props=new Map();let enabled=false;
const root={querySelector:selector=>{const name=selector.slice(1);assert.ok(names.includes(name));return {style:{setProperty:(k,v)=>{assert.equal(k,'--icon');props.set(name,v);}}};},classList:{add:name=>{assert.equal(name,'icons');enabled=true;}}};
const requested=[];TouchControls.prototype.icons.call({root},f=>{requested.push(f);return url(assets.frame('ui_icons_touch',null,f));});
assert.equal(enabled,true);assert.deepEqual(requested,[0,1,2,3,4,5]);assert.equal(props.size,6);
for(const [f,name] of names.entries()){
 const value=props.get(name);assert.ok(value.startsWith('url("data:image/png;base64,'));
 const p=PNG.sync.read(Buffer.from(value.slice(5,-2).split(',')[1],'base64'));
 const native=PNG.sync.read(readFileSync('assets/ui/ui_icons_touch_f'+(f+1)+'.png'));assert.deepEqual(p.data,native.data);
}
const report={kind:'workspace AssetStore plus actual upstream TouchControls.icons and skin.url, with minimal in-memory style/canvas adapters',upstreamCommit:'c4dbb9b3fa7ab06991b06c6bce3b80640f8eb405',real:6,placeholders:0,canvas:[24,24],controlOrder:names,requestedFrames:requested,iconClassEnabled:enabled,allButtonPngPixelsMatchNative:true,fullbrightPixels:0,browserCapture:false};
writeFileSync('art-source/batch-129-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


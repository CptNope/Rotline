// Run from repo root: node art-source/batch-128-loading.mjs [upstream-skin-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['ui_checkbox']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);assert.equal(assets.frameCount('ui_checkbox'),2);
const skin=readFileSync(process.argv[2]||'src/ui/skin.js','utf8');
assert.ok(skin.includes("set('--rl-check', url(f('ui_checkbox', 0), f('ui_checkbox', 1)))"));
assert.ok(skin.includes('input[type="checkbox"]:checked { background-position: 100% 0; }'));
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const c={width:0,height:0,planes:[]};
 c.getContext=()=>({createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(im,x,y)=>c.planes.push({im,x,y})});
 c.toDataURL=()=>{const p=new PNG({width:c.width,height:c.height});for(const {im,x,y} of c.planes)for(let row=0;row<im.height;row++)Buffer.from(im.data).copy(p.data,((y+row)*p.width+x)*4,row*im.width*4,(row+1)*im.width*4);return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64');};return c;
}};
const start=skin.indexOf('export function url(');let depth=0,end=-1;
for(let i=skin.indexOf('{',start);i<skin.length;i++){if(skin[i]==='{')depth++;if(skin[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);
const {url}=await import('data:text/javascript;base64,'+Buffer.from(skin.slice(start,end)).toString('base64'));
const texes=[0,1].map(f=>assets.frame('ui_checkbox',null,f));
for(const [i,tex] of texes.entries()){assert.deepEqual([tex.w,tex.h],[12,12]);assert.equal(tex.placeholder,false);assert.equal(tex.hasAlpha,false);assert.equal(tex.bright.reduce((s,v)=>s+v,0),i?16:0);}
const strip=PNG.sync.read(Buffer.from(url(...texes).split(',')[1],'base64'));assert.deepEqual([strip.width,strip.height],[24,12]);
for(let f=0;f<2;f++){
 const native=PNG.sync.read(readFileSync('assets/ui/ui_checkbox_f'+(f+1)+'.png'));
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){const p=(y*24+f*12+x)*4,q=(y*12+x)*4;assert.deepEqual(strip.data.subarray(p,p+4),native.data.subarray(q,q+4));}
}
const report={kind:'workspace AssetStore and upstream skin.url with in-memory canvas; checkbox CSS state contract inspected',upstreamCommit:'e95f3b2f09b34230b81611fffc8c63034ea1fc41',real:2,placeholders:0,canvases:[[12,12],[12,12]],stripCanvas:[24,12],offFrame:0,onFrame:1,checkedBackgroundPosition:'100% 0',cssPngPixelsMatchNative:true,browserCapture:false};
writeFileSync('art-source/batch-128-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


// Run from repo root: node art-source/batch-123-loading.mjs [upstream-skin-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8')),id='ui_menu_cursor';
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load([id]);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);assert.equal(assets.frameCount(id),2);
for(let f=0;f<2;f++){const tex=assets.frame(id,null,f);assert.deepEqual([tex.w,tex.h],[16,16]);assert.equal(tex.placeholder,false);assert.equal(tex.hasAlpha,true);}
const first=assets.frame(id,null,0),second=assets.frame(id,null,1);
assert.notDeepEqual(first.data,second.data);assert.equal(assets.frame(id,null,2),first);
globalThis.document={createElement:tag=>{
 assert.equal(tag,'canvas');const canvas={width:0,height:0,planes:[]};
 canvas.getContext=()=>({createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(im,x,y)=>canvas.planes.push({im,x,y})});
 canvas.toDataURL=()=>{
  const p=new PNG({width:canvas.width,height:canvas.height});
  for(const {im,x,y} of canvas.planes)for(let row=0;row<im.height;row++)Buffer.from(im.data).copy(p.data,((y+row)*p.width+x)*4,row*im.width*4,(row+1)*im.width*4);
  return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64');
 };return canvas;
}};
const skin=readFileSync(process.argv[2]||'src/ui/skin.js','utf8'),start=skin.indexOf('export function url(');
let depth=0,end=-1;for(let i=skin.indexOf('{',start);i<skin.length;i++){if(skin[i]==='{')depth++;if(skin[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);
const {url}=await import('data:text/javascript;base64,'+Buffer.from(skin.slice(start,end)).toString('base64'));
const strip=PNG.sync.read(Buffer.from(url(first,second).split(',')[1],'base64'));assert.deepEqual([strip.width,strip.height],[32,16]);
for(let f=0;f<2;f++){
 const original=PNG.sync.read(readFileSync('assets/ui/ui_menu_cursor_f'+(f+1)+'.png'));
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const p=(y*32+f*16+x)*4,q=(y*16+x)*4;assert.deepEqual(strip.data.subarray(p,p+4),original.data.subarray(q,q+4));
 }
}
assert.match(skin,/animation: rl-spin \.36s steps\(1\) infinite/);
assert.match(skin,/@keyframes rl-spin \{ 50% \{ background-position: 100% 0; \} \}/);
const report={kind:'workspace AssetStore plus upstream skin.url strip encoding; CSS timing inspected',upstreamCommit:'b0c507ef46aed46fd0bde63b50a4e28b5d10560e',real:2,placeholders:0,frames:2,canvas:[16,16],stripCanvas:[32,16],stripPixelsMatchNative:true,animationPeriodMs:360,frameDurationMs:180,distinctFrames:true,indexWraps:true,browserCapture:false};
writeFileSync('art-source/batch-123-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


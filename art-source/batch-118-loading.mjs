// Run from repository root: node art-source/batch-118-loading.mjs [upstream-title-scene-file]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['ui_title_sky','ui_title_city','ui_title_bg']);
const city=assets.frame('ui_title_city'),sky=assets.frame('ui_title_sky');
assert.deepEqual([city.w,city.h],[384,216]);assert.equal(city.placeholder,false);assert.equal(city.hasAlpha,true);
assert.equal(assets.stats.real,3);assert.equal(assets.stats.placeholder,0);
const fullbright=city.bright.reduce((s,v)=>s+v,0);assert.ok(fullbright>0);
assert.ok(city.data.slice(0,384*108).every(c=>(c>>>24)===0));
const snapshot=process.argv[2]||'src/ui/title-scene.js';
const source=readFileSync(snapshot,'utf8').replace("'../config.js'",JSON.stringify(pathToFileURL(resolve('src/config.js')).href));
const {TitleScene,drawLayer,TITLE_LAYERS}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
assert.equal(new TitleScene(assets).ready(),false);
assert.equal(TITLE_LAYERS[0].drift,2);assert.equal(TITLE_LAYERS[1].drift,4);
const out='../../outputs/rotline-art-batch-118';mkdirSync(out+'/previews',{recursive:true});
for(const cam of [-1,0,1]){
 const buf=new Uint32Array(384*216);drawLayer(buf,sky,cam*2,true);const back=buf.slice();
 drawLayer(buf,city,cam*4,false);
 assert.ok(buf.every(c=>(c>>>24)===255));
 for(let y=0;y<216;y++)for(let x=0;x<384;x++){
  const c=city.data[y*384+Math.max(0,Math.min(383,x-cam*4))];
  assert.equal(buf[y*384+x],(c>>>24)>=128?c:back[y*384+x]);
 }
 const png=new PNG({width:384,height:216});png.data=Buffer.from(buf.buffer);writeFileSync(out+'/previews/sky-city-'+cam+'.png',PNG.sync.write(png));
}
const report={kind:'workspace AssetStore with upstream title layer compositing',upstreamCommit:'ce2d759211d96fcd0d93e6380d06bb6d17d0b451',real:3,placeholders:0,canvas:[384,216],fullbrightPixels:fullbright,emptyTopHalf:true,checkedCameraPositions:[-1,0,1],skyDrift:2,cityDrift:4,edgeGaps:0,transparentAreasPreserveSky:true,layeredTitleReady:false,fallbackBackdropPreserved:true,browserCapture:false};
writeFileSync('art-source/batch-118-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


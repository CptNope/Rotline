// Run from repository root: node art-source/batch-119-loading.mjs [upstream-title-scene-file]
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
await assets.load(['ui_title_sky','ui_title_city','ui_title_wall','ui_title_bg']);
const wall=assets.frame('ui_title_wall');
assert.deepEqual([wall.w,wall.h],[384,216]);assert.equal(wall.placeholder,false);assert.equal(wall.hasAlpha,true);
assert.equal(assets.stats.real,4);assert.equal(assets.stats.placeholder,0);
assert.ok(wall.data.slice(0,384*130).every(c=>(c>>>24)===0));
const fullbright=wall.bright.reduce((s,v)=>s+v,0);assert.equal(fullbright,120);
const snapshot=process.argv[2]||'src/ui/title-scene.js';
const source=readFileSync(snapshot,'utf8').replace("'../config.js'",JSON.stringify(pathToFileURL(resolve('src/config.js')).href));
const {TitleScene,drawLayer,findLamps,TITLE_LAYERS}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
assert.equal(new TitleScene(assets).ready(),false);
const lamps=findLamps(wall);
for(let i=0;i<2;i++){
 const l=lamps[i];assert.ok(l.x>i*192&&l.x<(i+1)*192);assert.ok(l.y>=130&&l.y<165);
 assert.equal(wall.bright[l.y*384+l.x],1,'Beam pivot must fall on an actual emissive lamp pixel');
}
assert.equal(TITLE_LAYERS[2].drift,7);
const out='../../outputs/rotline-art-batch-119';mkdirSync(out+'/previews',{recursive:true});
for(const cam of [-1,0,1]){
 const buf=new Uint32Array(384*216);
 for(const layer of TITLE_LAYERS.slice(0,3)){
  const tex=assets.frame(layer.id),dx=cam*layer.drift,back=buf.slice();drawLayer(buf,tex,dx,layer.id==='ui_title_sky');
  for(let y=0;y<216;y++)for(let x=0;x<384;x++){
   const c=tex.data[y*384+Math.max(0,Math.min(383,x-dx))];
   assert.equal(buf[y*384+x],layer.id==='ui_title_sky'||(c>>>24)>=128?c:back[y*384+x]);
  }
 }
 assert.ok(buf.every(c=>(c>>>24)===255));
 const png=new PNG({width:384,height:216});png.data=Buffer.from(buf.buffer);writeFileSync(out+'/previews/title-layers-'+cam+'.png',PNG.sync.write(png));
}
const report={kind:'workspace AssetStore with upstream title rendering and lamp detection',upstreamCommit:'535134ffc37b54367fb8b699128830b2893a6468',real:4,placeholders:0,canvas:[384,216],fullbrightPixels:fullbright,top60PercentEmpty:true,lamps,beamPivotsOnEmissivePixels:true,checkedCameraPositions:[-1,0,1],driftPixels:[2,4,7],edgeGaps:0,transparentAreasPreserveBackground:true,layeredTitleReady:false,fallbackBackdropPreserved:true,browserCapture:false};
writeFileSync('art-source/batch-119-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


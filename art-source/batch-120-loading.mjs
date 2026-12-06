// Run from repository root: node art-source/batch-120-loading.mjs [upstream-title-scene-file]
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
await assets.load(['ui_title_sky','ui_title_city','ui_title_wall','ui_title_survivor','ui_title_bg']);
const front=assets.frame('ui_title_survivor');
assert.deepEqual([front.w,front.h],[384,216]);assert.equal(front.placeholder,false);assert.equal(front.hasAlpha,true);
assert.equal(assets.stats.real,5);assert.equal(assets.stats.placeholder,0);
assert.ok(front.data.slice(0,384*84).every(c=>(c>>>24)===0),'Foreground must clear the logo through row 81');
assert.equal(front.bright.reduce((s,v)=>s+v,0),0);
assert.ok(front.data.slice(384*215).some(c=>(c>>>24)===255),'Rubble reaches bottom edge');
const snapshot=process.argv[2]||'src/ui/title-scene.js';
const source=readFileSync(snapshot,'utf8').replace("'../config.js'",JSON.stringify(pathToFileURL(resolve('src/config.js')).href));
const {TitleScene,drawLayer,TITLE_LAYERS}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
assert.equal(new TitleScene(assets).ready(),false,'Missing beam keeps static title active');
assert.equal(TITLE_LAYERS[3].drift,1);
const out='../../outputs/rotline-art-batch-120';mkdirSync(out+'/previews',{recursive:true});
for(const cam of [-1,0,1]){
 const buf=new Uint32Array(384*216);
 for(const [i,layer] of TITLE_LAYERS.entries()){
  const tex=assets.frame(layer.id),dx=cam*layer.drift,back=buf.slice();drawLayer(buf,tex,dx,i===0);
  for(let y=0;y<216;y++)for(let x=0;x<384;x++){
   const c=tex.data[y*384+Math.max(0,Math.min(383,x-dx))];
   assert.equal(buf[y*384+x],i===0||(c>>>24)>=128?c:back[y*384+x]);
  }
 }
 assert.ok(buf.every(c=>(c>>>24)===255));
 const png=new PNG({width:384,height:216});png.data=Buffer.from(buf.buffer);writeFileSync(out+'/previews/title-layers-'+cam+'.png',PNG.sync.write(png));
}
const report={kind:'workspace AssetStore with upstream four-layer title compositing',upstreamCommit:'d4946cbe81284705c4a5c22bd95d6f743ea30610',real:5,placeholders:0,canvas:[384,216],fullbrightPixels:0,foregroundClearsLogo:true,rubbleTouchesBottom:true,checkedCameraPositions:[-1,0,1],driftPixels:[2,4,7,1],edgeGaps:0,transparentAreasPreserveBackground:true,layeredTitleReady:false,remainingLayer:'ui_title_beam',fallbackBackdropPreserved:true,browserCapture:false};
writeFileSync('art-source/batch-120-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


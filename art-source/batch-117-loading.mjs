// Run from repository root: node art-source/batch-117-loading.mjs <upstream-title-scene-file>
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8'));
const assets=new AssetStore({manifest,loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['ui_title_sky','ui_title_bg']);
const sky=assets.frame('ui_title_sky');
assert.deepEqual([sky.w,sky.h],[384,216]);
assert.equal(sky.placeholder,false);assert.equal(sky.hasAlpha,false);
assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
assert.equal(sky.bright.reduce((s,v)=>s+v,0),0);
const snapshot=process.argv[2]||'src/ui/title-scene.js';
const source=readFileSync(snapshot,'utf8').replace("'../config.js'",JSON.stringify(pathToFileURL(resolve('src/config.js')).href));
const {TitleScene,drawLayer,TITLE_LAYERS}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const scene=new TitleScene(assets);
assert.equal(scene.ready(),false,'Partial title layers must keep the flat backdrop');
assert.equal(TITLE_LAYERS[0].drift,2);
const out='../../outputs/rotline-art-batch-117';mkdirSync(out+'/previews',{recursive:true});
for(const dx of [-2,0,2]){
 const buf=new Uint32Array(384*216);drawLayer(buf,sky,dx,true);
 assert.ok(buf.every(c=>(c>>>24)===255));
 for(let y=0;y<216;y++)for(let x=0;x<384;x++)assert.equal(buf[y*384+x],sky.data[y*384+Math.max(0,Math.min(383,x-dx))]);
 const png=new PNG({width:384,height:216});png.data=Buffer.from(buf.buffer);writeFileSync(out+'/previews/sky-drift-'+dx+'.png',PNG.sync.write(png));
}
const report={kind:'workspace AssetStore with current upstream title drawLayer and readiness logic',upstreamCommit:'3025be9b5f7d591c547299de217143a1c1654efc',real:2,placeholders:0,canvas:[384,216],opaque:true,fullbrightPixels:0,checkedDriftPixels:[-2,0,2],edgeGaps:0,layeredTitleReady:false,fallbackBackdropPreserved:true,browserCapture:false};
writeFileSync('art-source/batch-117-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


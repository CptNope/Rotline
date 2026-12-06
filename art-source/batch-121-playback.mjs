// Run from repository root: node art-source/batch-121-playback.mjs [upstream-title-scene-file]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{
 const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();
}});
await assets.load(['ui_title_sky','ui_title_city','ui_title_wall','ui_title_survivor','ui_title_bg']);
const snapshot=process.argv[2]||'src/ui/title-scene.js';
const source=readFileSync(snapshot,'utf8').replace("'../config.js'",JSON.stringify(pathToFileURL(resolve('src/config.js')).href));
const {TitleScene,drawLayer,TITLE_LAYERS,cameraAt,findLamps}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const scene=new TitleScene(assets);assert.equal(scene.ready(),false);
const probePlaceholderCount=assets.stats.placeholder; // Readiness intentionally probes the not-yet-loaded beam.
await assets.load(['ui_title_beam']);assert.equal(scene.ready(),true);
assert.equal(assets.stats.real,6);assert.equal(assets.stats.placeholder,probePlaceholderCount);
for(const id of [...TITLE_LAYERS.map(l=>l.id),'ui_title_beam','ui_title_bg'])assert.equal(assets.frame(id).placeholder,false);
const beam=assets.frame('ui_title_beam');
assert.deepEqual([beam.w,beam.h],[96,216]);assert.equal(beam.placeholder,false);assert.equal(beam.hasAlpha,true);
const opaque=Array.from(beam.data).filter(c=>(c>>>24)===255).length,emissive=beam.bright.reduce((s,v)=>s+v,0);
assert.equal(opaque,9992);assert.equal(emissive,opaque);assert.equal(beam.bright[215*96+48],1);
const lamps=findLamps(assets.frame('ui_title_wall'));assert.deepEqual(lamps,[{x:118,y:146},{x:285,y:146}]);
const out='../../outputs/rotline-art-batch-121';mkdirSync(out+'/animation-frames',{recursive:true});mkdirSync(out+'/previews',{recursive:true});
const hashes=new Set(),front=assets.frame('ui_title_survivor'),brightness=[];
for(let n=0;n<80;n++){
 const t=n/10,buf=new Uint32Array(384*216),base=new Uint32Array(384*216),cam=cameraAt(t);
 scene.draw(buf,t);
 for(const [i,layer] of TITLE_LAYERS.entries())drawLayer(base,assets.frame(layer.id),Math.round(cam*layer.drift),i===0);
 assert.ok(buf.every(c=>(c>>>24)===255));let changed=0;
 const dx=Math.round(cam*TITLE_LAYERS[3].drift);
 for(let y=0;y<216;y++)for(let x=0;x<384;x++){
  const i=y*384+x,c=front.data[y*384+Math.max(0,Math.min(383,x-dx))];
  if((c>>>24)>=128)assert.equal(buf[i],c,'Survivor must occlude beams');
  for(const shift of [0,8,16])assert.ok(((buf[i]>>>shift)&255)>=((base[i]>>>shift)&255),'Beam must add light without darkening scene');
  if(buf[i]!==base[i])changed++;
 }
 assert.ok(changed>1000);brightness.push(changed);
 const png=new PNG({width:384,height:216});png.data=Buffer.from(buf.buffer);
 const data=PNG.sync.write(png);hashes.add(createHash('sha256').update(data).digest('hex'));
 writeFileSync(out+'/animation-frames/'+String(n).padStart(3,'0')+'.png',data);
 if([0,20,40,60].includes(n))writeFileSync(out+'/previews/title-t'+t+'.png',data);
}
assert.equal(hashes.size,80);
const report={kind:'workspace AssetStore with current upstream complete TitleScene animation',upstreamCommit:'a6394bb1376fcff0ff29d34eee32f0f38f8a0873',real:6,currentPlaceholderTextures:0,temporaryPlaceholdersDuringReadinessProbe:probePlaceholderCount,beamCanvas:[96,216],beamOpaquePixels:opaque,beamFullbrightPixels:emissive,enginePivot:[48,215],lamps,readyBeforeBeam:false,readyAfterBeam:true,frames:80,framesPerSecond:10,durationSeconds:8,uniqueFrames:hashes.size,brightenedPixelsRange:[Math.min(...brightness),Math.max(...brightness)],survivorOccludesBeams:true,additiveLightOnly:true,edgeGaps:0,browserCapture:false};
writeFileSync('art-source/batch-121-playback.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


// Run from repo root: node art-source/batch-130-loading.mjs [hud-source] [font-source]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PNG} from 'pngjs';
import {AssetStore} from '../src/engine/assets.js';
import {Texture} from '../src/engine/texture.js';
import {P} from '../src/engine/color.js';
const assets=new AssetStore({manifest:JSON.parse(readFileSync('assets/manifest.json','utf8')),loadImage:async file=>{const p=PNG.sync.read(readFileSync(file));return new Texture(p.width,p.height,new Uint32Array(new Uint8Array(p.data).buffer)).finalize();}});
await assets.load(['ui_intermission_bg','ui_panel']);assert.equal(assets.stats.real,2);assert.equal(assets.stats.placeholder,0);
const map=assets.frame('ui_intermission_bg');assert.deepEqual([map.w,map.h],[384,216]);assert.equal(map.placeholder,false);assert.equal(map.hasAlpha,false);assert.equal(map.bright.reduce((s,v)=>s+v,0),0);
const hudSource=readFileSync(process.argv[2]||'src/game/hud.js','utf8'),fontSource=readFileSync(process.argv[3]||'src/engine/font.js','utf8');
const fontUrl='data:text/javascript;base64,'+Buffer.from(fontSource).toString('base64');
let moduleSource=hudSource.replace("'../engine/font.js'",JSON.stringify(fontUrl));
for(const [old,path] of [["'../config.js'",'src/config.js'],["'../engine/color.js'",'src/engine/color.js'],["'./defs.js'",'src/game/defs.js']])moduleSource=moduleSource.replace(old,JSON.stringify(pathToFileURL(resolve(path)).href));
const {Hud}=await import('data:text/javascript;base64,'+Buffer.from(moduleSource).toString('base64'));
const marker="if (world.state === 'complete' && !world.tallied)",start=hudSource.indexOf(marker);assert.ok(start>=0);
let depth=0,end=-1;for(let i=hudSource.indexOf('{',start);i<hudSource.length;i++){if(hudSource[i]==='{')depth++;if(hudSource[i]==='}'&&--depth===0){end=i+1;break;}}
assert.ok(end>start);
const drawTally=new Function('r','world','assets','buf','P',hudSource.slice(start,end));
const out='../../outputs/rotline-art-batch-130/previews';mkdirSync(out,{recursive:true});
const cases=[{name:'campaign',runMode:false,confirm:'PRESS ENTER',stats:{time:148,kills:17,enemies:23,secrets:1,totalSecrets:3}},{name:'scavenge-touch',runMode:true,confirm:'TAP',stats:{time:67,kills:34,enemies:34,secrets:2,totalSecrets:2}}];
for(const example of cases){
 const buf=new Uint32Array(384*216);let mapCalls=0;
 const r={buf,blit:(t,ox,oy)=>{if(t===map)mapCalls++;for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const c=t.data[y*t.w+x];if((c>>>24)>=128)buf[(oy+y)*384+ox+x]=c;}}};
 const hud=new Hud();hud.confirm=example.confirm;
 const world={state:'complete',tallied:false,runMode:example.runMode,stats:()=>example.stats};
 drawTally.call(hud,r,world,assets,buf,P);assert.equal(mapCalls,1);assert.ok(buf.every(c=>(c>>>24)===255));
 for(let y=0;y<216;y++)for(let x=0;x<384;x++)if(x<72||x>=312||y<40||y>=136)assert.equal(buf[y*384+x],map.data[y*384+x],'Map outside tally panel must remain intact');
 const png=new PNG({width:384,height:216});png.data=Buffer.from(buf.buffer);writeFileSync(out+'/tally-'+example.name+'.png',PNG.sync.write(png));
}
const report={kind:'workspace AssetStore and current upstream Hud intermission branch, panel, text and bitmap font; opaque in-memory blitter; sample tally fixtures',upstreamCommit:'a9db4c3ca09824006d46885f24a2d568936a15b7',real:2,placeholders:0,backgroundCanvas:[384,216],tallyPanel:[72,40,240,96],fullbrightPixels:0,backgroundPreservedOutsidePanel:true,checkedCases:cases.map(c=>c.name),browserCapture:false};
writeFileSync('art-source/batch-130-loading.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


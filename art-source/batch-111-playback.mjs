// Controlled gameplay check; uses an isolated checkout with npm dependencies installed.
// Run from art repository: node art-source/batch-111-playback.mjs <capture-checkout> <output-dir>
import {spawn} from 'node:child_process';
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]||'../../outputs/rotline-capture-110'),out=resolve(process.argv[3]||'../../outputs/rotline-art-batch-111'),port=8198;
mkdirSync(join(out,'playback'),{recursive:true});
for(const folder of ['assets','assets-hd'])for(let f=1;f<=2;f++){const file=`${folder}/sprites/fx/fx_acid_spit_f${f}.png`;copyFileSync(file,join(root,file));}
for(const file of ['assets/present.json','assets-hd/index.json'])copyFileSync(file,join(root,file));
const {chromium}=await import(pathToFileURL(join(root,'node_modules/playwright-core/index.mjs')).href);
const server=spawn(process.execPath,[join(root,'tools/serve.mjs')],{cwd:root,env:{...process.env,PORT:String(port)},stdio:'ignore',windowsHide:true});
let browser;
try{
 await new Promise(r=>setTimeout(r,600));
 browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.exposeFunction('__acidStill',(name,url)=>writeFileSync(join(out,'playback',name+'.png'),Buffer.from(url.split(',')[1],'base64')));
 await page.goto(`http://localhost:${port}/?video=clean&art=high&scale=4&capture=1`);await page.waitForFunction(()=>window.rotline?.capture,null,{timeout:60000});
 const result=await page.evaluate(async()=>{
  const [{Director},{Enemy}]=await Promise.all([import('/tools/capture/director.js'),import('/src/game/entities.js')]);
  const d=new Director(window.rotline,{still:(name,url)=>window.__acidStill(name,url)});await d.level('z1_main_street',{at:[3.5,12.5,0]});
  const w=d.world,enemy=new Enemy({type:'enm_spitter',x:6,y:12.5},w.assets);w.enemyAttack(enemy,enemy.def.attack);
  const p=w.things.find(t=>t.type==='fx_acid_spit');if(!p)throw Error('No real spitter projectile was created');
  const start={x:p.x,y:p.y},frames=[];
  for(let phase=0;phase<2;phase++){
   const target=phase?3:1;while(d.t<target/30-1e-6)await d.frame();
   const sprite=p.sprite(w),tex=sprite.tex,index=p.anim.frameIndex(w.assets);
   if(index!==phase||tex.placeholder||tex.w!==16||tex.h!==16||!tex.detail||tex.detail[0].w!==64||!sprite.fullbright||p.removed)throw Error('Projectile frame/detail check failed');
   await d.still('acid-phase-'+(phase+1));frames.push({frameIndex:index,age:p.age,x:p.x,y:p.y,native:[tex.w,tex.h],hd:[tex.detail[0].w,tex.detail[0].h],emissiveTexels:tex.bright.reduce((s,v)=>s+v,0),placeholder:tex.placeholder,fullbright:sprite.fullbright});
  }
  if(!(frames[1].x<frames[0].x&&frames[0].x<start.x))throw Error('Projectile did not advance through the real game update');
  return {sourceEnemy:'enm_spitter',projectile:'fx_acid_spit',animationFps:p.anim.fps,start,frames};
 });
 if(errors.length)throw Error(errors.join('\n'));
 const report={captureBase:'66dca61ad508675751e070ce130669aa65ede3d6',kind:'controlled gameplay validation, not a press capture',...result,pageErrors:errors};
 writeFileSync('art-source/batch-111-playback.json',JSON.stringify(report,null,2)+'\n');writeFileSync(join(out,'playback-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{if(browser)await browser.close();server.kill();}

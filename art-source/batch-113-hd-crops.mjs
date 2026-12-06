// Lock exact source bounds after the automatic matches; no HD image edits.
import {readFileSync,writeFileSync} from 'node:fs';
import {RawImage,readPng,opaqueBox} from '../tools/hd-lib.mjs';
const map=JSON.parse(readFileSync('art-source/hd-map.json','utf8')),proc=JSON.parse(readFileSync('art-source/batch-113-processing.json','utf8'));
function score(raw,box,frame,fb){
 const s=raw.sample(...box,fb.w,fb.h);let err=0,n=0;
 for(let j=0;j<fb.h;j++)for(let i=0;i<fb.w;i++){
  const p=((fb.y+j)*frame.w+fb.x+i)*4,fo=frame.data[p+3]>=128,so=s.cov[j*fb.w+i]>=.5;if(!fo&&!so)continue;n++;let e=1;
  for(let dj=-1;dj<=1&&e>0;dj++)for(let di=-1;di<=1;di++){const y=j+dj,x=i+di;if(x<0||y<0||x>=fb.w||y>=fb.h)continue;const k=y*fb.w+x;if((s.cov[k]>=.5)!==fo)continue;if(!fo){e=0;break;}const dr=s.rgb[k*3]-frame.data[p],dg=s.rgb[k*3+1]-frame.data[p+1],db=s.rgb[k*3+2]-frame.data[p+2];e=Math.min(e,Math.sqrt(dr*dr+dg*dg+db*db)/160);}
  err+=Math.min(1,e);
 }return n?err/n:1;
}
for(const r of proc){
 const rawPath=r.raw,frame=readPng(r.file),fb=opaqueBox(frame),value=score(new RawImage(rawPath),r.sourceBox,frame,fb);
 if(value>.3)throw Error('Fixed source crop requires review: '+r.file);
 map[r.file]={raw:rawPath,box:r.sourceBox,at:[fb.x,fb.y,fb.w,fb.h],score:Math.round(value*1000)/1000,status:'ok',locked:true,note:r.variantOf?'Raised grip and contact sparks on the exact off-state breaker HD base.':'Reviewed non-emissive cloud crop retaining fixed scale and center origin.',...(r.variantOf?{variantOf:r.variantOf}:{}),...(r.normalPalette?{normalPalette:r.normalPalette}:{}),...(r.glowPalette?{glowPalette:r.glowPalette}:{})};
}
writeFileSync('art-source/hd-map.json',JSON.stringify(map,null,1)+'\n');console.log(JSON.stringify(proc.map(r=>({file:r.file,...map[r.file]})),null,2));













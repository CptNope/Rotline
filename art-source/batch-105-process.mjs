// Run from repository root: node art-source/batch-105-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
import {RawImage} from '../tools/hd-lib.mjs';
import {tileBox} from '../tools/hd-match.mjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
function nearest(rgb){let best=0,err=Infinity;for(let k=0;k<(Math.max(...rgb)-Math.min(...rgb)<35?8:35);k++){if(k>=18&&k<=22)continue;const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<err){err=e;best=k;}}return pal[best];}
const rawPath='art-source/int_switch_button/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),tile=tileBox(new RawImage(rawPath),[0,0,raw.width,raw.height]),box=tile.box;
const off=new PNG({width:64,height:64}),on=new PNG({width:64,height:64}),cap=[];
for(let y=0;y<64;y++)for(let x=0;x<64;x++){
 const p=(Math.min(raw.height-1,Math.floor(box[1]+(y+.5)*(box[3]-box[1])/64))*raw.width+Math.min(raw.width-1,Math.floor(box[0]+(x+.5)*(box[2]-box[0])/64)))*4,rgb=[...raw.data.subarray(p,p+3)];
 const red=rgb[0]>35&&rgb[0]>rgb[1]*2&&rgb[0]>rgb[2]*2&&x>15&&x<49&&y>15&&y<49;
 off.data.set([...(red?pal[rgb[0]>80?24:23]:nearest(rgb)),255],(y*64+x)*4);if(red)cap.push([x,y]);
}
off.data.copy(on.data);const minX=Math.min(...cap.map(p=>p[0])),maxX=Math.max(...cap.map(p=>p[0])),minY=Math.min(...cap.map(p=>p[1])),maxY=Math.max(...cap.map(p=>p[1])),cx=(minX+maxX)/2,cy=(minY+maxY)/2,rx=(maxX-minX+1)/2,ry=(maxY-minY+1)/2,changed=[],glow=[];
for(const [x,y] of cap){const radial=((x-cx)/rx)**2+((y-cy)/ry)**2;let index=radial>.80?25:26;
 // A short warm incandescent highlight, inside the red cap, uses fullbright x0.
 if(x>=Math.round(cx)-5&&x<=Math.round(cx)-2&&y===Math.round(cy)-5||x===Math.round(cx)-6&&y>=Math.round(cy)-4&&y<=Math.round(cy)-2)index=35;
 on.data.set([...pal[index],255],(y*64+x)*4);changed.push([x,y]);if(index===35)glow.push([x,y]);
}
if(cap.length<150||cap.length>1024||glow.length<3)throw Error('Button mask requires review');
const files=[1,2].map(i=>`assets/sprites/doors/int_switch_button_f${i}.png`);writeFileSync(files[0],PNG.sync.write(off));writeFileSync(files[1],PNG.sync.write(on));
const report=files.map((file,i)=>({id:'int_switch_button',file,raw:rawPath,canvas:[64,64],sourceBox:box,sourceSeamScore:tile.seam,state:i?'lit red':'dark',fullbrightPixels:i?glow.length:0,...(i?{variantOf:files[0],capBox:[minX,minY,maxX+1,maxY+1],changedPixels:changed,glowPixels:glow,unchangedOutsideButton:true}:{})}));
writeFileSync('art-source/batch-105-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({files,capPixels:cap.length,glowPixels:glow.length,sourceBox:box,seam:tile.seam}));

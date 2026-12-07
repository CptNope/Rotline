// Run from repository root: node art-source/batch-127-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function load(id){const path='art-source/'+id+'/raw.png',raw=PNG.sync.read(readFileSync(path));let x0=raw.width,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=0;x<raw.width;x++){const p=(y*raw.width+x)*4;if(raw.data[p+3]<128||key(raw.data.subarray(p,p+3)))continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 return {path,raw,box:[x0,y0,x1+1,y1+1]};}
function quant(rgb,ramp){let best=0,error=Infinity;for(const k of ramp){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<error){error=e;best=k;}}return best;}
function save(file,indices,w,h){const png=new PNG({width:w,height:h});for(let i=0;i<indices.length;i++)png.data.set([...pal[indices[i]],255],i*4);writeFileSync(file,PNG.sync.write(png));}
function mode(values){const count=new Map();for(const v of values)count.set(v,(count.get(v)||0)+1);return [...count].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];}
const track=load('ui_slider'),W=32,H=8,B=3,[x0,y0,x1,y1]=track.box,cut=Math.round((y1-y0)*3/8),sx=[x0,x0+cut,x1-cut,x1],sy=[y0,y0+cut,y1-cut,y1],ti=new Uint8Array(W*H);
function axis(v,n,cuts){const k=v<B?0:v>=n-B?2:1,start=k===0?0:k===1?B:n-B,size=k===1?n-2*B:B;return Math.floor(cuts[k]+(v-start+.5)*(cuts[k+1]-cuts[k])/size);}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=(axis(y,H,sy)*track.raw.width+axis(x,W,sx))*4;ti[y*W+x]=quant(track.raw.data.subarray(p,p+3),[0,1,2,3,4,5]);}
for(const y of [0,1,2,5,6,7]){const k=mode(Array.from({length:26},(_,i)=>ti[y*W+3+i]));for(let x=3;x<29;x++)ti[y*W+x]=k;}
for(const x of [0,1,2,29,30,31]){const k=mode([ti[3*W+x],ti[4*W+x]]);ti[3*W+x]=ti[4*W+x]=k;}
for(let y=3;y<5;y++)for(let x=3;x<29;x++)ti[y*W+x]=0;
save('assets/ui/ui_slider.png',ti,W,H);
const knob=load('ui_slider_knob'),[kx0,ky0,kx1,ky1]=knob.box,ki=new Uint8Array(8*12);
for(let y=0;y<12;y++)for(let x=0;x<8;x++){const rx=Math.floor(kx0+(x+.5)*(kx1-kx0)/8),ry=Math.floor(ky0+(y+.5)*(ky1-ky0)/12),p=(ry*knob.raw.width+rx)*4,rgb=knob.raw.data.subarray(p,p+3);
 ki[y*8+x]=key(rgb)?0:rgb[0]>190&&rgb[1]>130&&rgb[0]>rgb[2]*1.2?36:quant(rgb,[0,1,2,3,4,5]);}
const gripRows=[];for(let y=0;y<12;y++){const xs=Array.from({length:8},(_,x)=>x).filter(x=>ki[y*8+x]===36);if(xs.length){if(xs.at(-1)-xs[0]+1!==xs.length)throw Error('Broken grip');gripRows.push({y,xs});}}
if(gripRows.length!==3||gripRows.some((r,i)=>i&&r.y<=gripRows[i-1].y+1))throw Error('Missing or merged grip stripe');
save('assets/ui/ui_slider_knob.png',ki,8,12);
const report={method:'nearest-neighbour crop and palette quantization without dithering; nine-slice modal edge cleanup and flat Night groove; amber grip classification',frames:[
 {id:'ui_slider',file:'assets/ui/ui_slider.png',raw:track.path,rawCanvas:[track.raw.width,track.raw.height],canvas:[32,8],sourceBox:track.box,sourceCutsX:sx,sourceCutsY:sy,border:3,grooveCanvas:[26,2],groovePalette:0,paletteIndices:[...new Set(ti)].sort((a,b)=>a-b)},
 {id:'ui_slider_knob',file:'assets/ui/ui_slider_knob.png',raw:knob.path,rawCanvas:[knob.raw.width,knob.raw.height],canvas:[8,12],sourceBox:knob.box,gripRows,paletteIndices:[...new Set(ki)].sort((a,b)=>a-b)}],hd:'native UI by the art bible'};
writeFileSync('art-source/batch-127-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


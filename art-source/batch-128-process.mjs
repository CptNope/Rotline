// Run from repository root: node art-source/batch-128-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_checkbox/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),W=12,cell=raw.width/2;
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8,boxes=[];
for(let f=0;f<2;f++){let x0=raw.width,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=f*cell;x<(f+1)*cell;x++){const p=(y*raw.width+x)*4;if(raw.data[p+3]<128||key(raw.data.subarray(p,p+3)))continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 boxes.push([x0,y0,x1+1,y1+1]);}
function sample(f,x,y){const [x0,y0,x1,y1]=boxes[f],rx=Math.floor(x0+(x+.5)*(x1-x0)/W),ry=Math.floor(y0+(y+.5)*(y1-y0)/W);return raw.data.subarray((ry*raw.width+rx)*4,(ry*raw.width+rx)*4+3);}
function quant(rgb){let best=0,error=Infinity;for(const k of [0,1,2,3,4,5,9,10]){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<error){error=e;best=k;}}return best;}
const off=new Uint8Array(W*W);
for(let y=0;y<W;y++)for(let x=0;x<W;x++)off[y*W+x]=quant(sample(0,x,y));
for(let y=3;y<9;y++)for(let x=3;x<9;x++)off[y*W+x]=1;
const on=off.slice(),lamp=[];
for(let y=3;y<9;y++)for(let x=3;x<9;x++){const [r,g,b]=sample(1,x,y);if(r>190&&g>130&&r>b*1.2){on[y*W+x]=36;lamp.push([x,y]);}}
if(lamp.length!==16||lamp.some(([x,y])=>x<4||x>7||y<4||y>7))throw Error('Lamp must survive as a complete 4x4 square');
const frames=[];
for(const [f,indices] of [off,on].entries()){
 const png=new PNG({width:W,height:W});for(let i=0;i<indices.length;i++)png.data.set([...pal[indices[i]],255],i*4);
 const file='assets/ui/ui_checkbox_f'+(f+1)+'.png';writeFileSync(file,PNG.sync.write(png));
 frames.push({file,state:f?'on':'off',canvas:[W,W],opaquePixels:W*W,paletteIndices:[...new Set(indices)].sort((a,b)=>a-b),amberPixels:f?16:0});
}
const report={id:'ui_checkbox',raw:rawPath,rawCanvas:[raw.width,raw.height],sourceBoxes:boxes,method:'nearest-neighbour crop; palette quantization without dithering; first-cell housing reused unchanged, second-cell amber lamp mask applied in the recessed centre',emptyRecess:[3,3,9,9],lampBox:[4,4,8,8],changedPixels:16,identicalHousing:true,frames,hd:'native UI under the art bible'};
writeFileSync('art-source/batch-128-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


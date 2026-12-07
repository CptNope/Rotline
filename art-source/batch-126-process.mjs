// Run from repository root: node art-source/batch-126-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_button/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),W=48,H=16,B=4;
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const specs=[{state:'idle',face:1,ramp:[0,1,2,3,4,5,9,10]},{state:'chosen',face:36,ramp:[0,1,2,3,4,5,9,10,35,36,37]},{state:'on',face:10,ramp:[0,1,2,3,4,5,9,10,11,35,36,37]}];
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function mode(values){const count=new Map();for(const v of values)count.set(v,(count.get(v)||0)+1);return [...count].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];}
function sample(v,size,cuts){const section=v<B?0:v>=size-B?2:1,start=section===0?0:section===1?B:size-B,n=section===1?size-2*B:B;return Math.floor(cuts[section]+(v-start+.5)*(cuts[section+1]-cuts[section])/n);}
const report=[];
for(let f=0;f<3;f++){
 const cell=raw.width/3,left=Math.floor(f*cell),right=Math.floor((f+1)*cell);let x0=right,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=left;x<right;x++){const p=(y*raw.width+x)*4;if(raw.data[p+3]<128||key(raw.data.subarray(p,p+3)))continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 if(x1-x0<100||y1-y0<80)throw Error('Bad button source box '+f);
 const cutsX=[x0,x0+40,x1+1-40,x1+1],cutsY=[y0,y0+40,y1+1-40,y1+1],indices=new Uint8Array(W*H),spec=specs[f];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const p=(sample(y,H,cutsY)*raw.width+sample(x,W,cutsX))*4;let best=0,error=Infinity;
  for(const k of spec.ramp){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
  indices[y*W+x]=best;
 }
 let cleaned=0;
 for(const y of [0,1,2,3,12,13,14,15]){const k=mode(Array.from({length:40},(_,i)=>indices[y*W+B+i]));for(let x=B;x<W-B;x++){if(indices[y*W+x]!==k)cleaned++;indices[y*W+x]=k;}}
 for(const x of [0,1,2,3,44,45,46,47]){const k=mode(Array.from({length:8},(_,i)=>indices[(B+i)*W+x]));for(let y=B;y<H-B;y++){if(indices[y*W+x]!==k)cleaned++;indices[y*W+x]=k;}}
 for(let y=B;y<H-B;y++)for(let x=B;x<W-B;x++)indices[y*W+x]=spec.face;
 const out=new PNG({width:W,height:H});for(let i=0;i<indices.length;i++)out.data.set([...pal[indices[i]],255],i*4);
 const file='assets/ui/ui_button_f'+(f+1)+'.png';writeFileSync(file,PNG.sync.write(out));
 report.push({file,state:spec.state,canvas:[W,H],raw:rawPath,sourceBox:[x0,y0,x1+1,y1+1],sourceCutsX:cutsX,sourceCutsY:cutsY,nativeCutsX:[0,4,44,48],nativeCutsY:[0,4,12,16],border:B,facePaletteIndex:spec.face,flatFacePixels:320,edgePixelsCleaned:cleaned,opaquePixels:W*H,paletteIndices:[...new Set(indices)].sort((a,b)=>a-b)});
}
const metadata={id:'ui_button',rawCanvas:[raw.width,raw.height],method:'crop each source state; nine-slice nearest-neighbour sampling; palette quantization without dithering; uniform edge bands and flat prescribed state faces',hd:'native UI by the art bible',frames:report};
writeFileSync('art-source/batch-126-processing.json',JSON.stringify(metadata,null,2)+'\n');console.log(JSON.stringify(metadata));


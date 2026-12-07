// Run from repository root: node art-source/batch-129-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_icons_touch/raw.png',raw=PNG.sync.read(readFileSync(rawPath)),W=24,FIT=18,cell=raw.width/6,names=['fire','use','reload','next','map','pause'];
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const key=([r,g,b])=>r>100&&b>100&&r>g*1.8&&b>g*1.8;
function face(x,y,f){if(x<0||x>=cell||y<0||y>=raw.height)return false;const p=(y*raw.width+x+f*cell)*4,rgb=raw.data.subarray(p,p+3);return raw.data[p+3]>=128&&!key(rgb)&&Math.max(...rgb)>=60;}
function quant(rgb){let best=3,error=Infinity;for(const k of [3,4,5,6,7]){const e=pal[k].reduce((s,c,j)=>s+(c-rgb[j])**2,0);if(e<error){error=e;best=k;}}return best;}
const frames=[];
for(let f=0;f<6;f++){
 let x0=cell,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=0;x<cell;x++)if(face(x,y,f)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 const cx=(x0+x1)/2,cy=(y0+y1)/2,scale=Math.max(x1-x0,y1-y0)/(FIT-1),body=new Map();
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  const rx=Math.round(cx+(x-11.5)*scale),ry=Math.round(cy+(y-11.5)*scale);if(!face(rx,ry,f))continue;
  const p=(ry*raw.width+rx+f*cell)*4;body.set(y*W+x,quant(raw.data.subarray(p,p+3)));
 }
 const outline=new Set();for(const i of body.keys()){const x=i%W,y=Math.floor(i/W);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<W)outline.add((y+dy)*W+x+dx);}
 const out=new PNG({width:W,height:W});let bx0=W,by0=W,bx1=-1,by1=-1;
 for(const i of outline){out.data.set([...pal[0],255],i*4);bx0=Math.min(bx0,i%W);bx1=Math.max(bx1,i%W);by0=Math.min(by0,Math.floor(i/W));by1=Math.max(by1,Math.floor(i/W));}
 for(const [i,k] of body)out.data.set([...pal[k],255],i*4);
 if(bx0<2||by0<2||bx1>21||by1>21||body.size<35)throw Error('Bad icon footprint '+names[f]);
 const file='assets/ui/ui_icons_touch_f'+(f+1)+'.png';writeFileSync(file,PNG.sync.write(out));
 frames.push({file,control:names[f],sourceCell:f+1,sourceFaceBox:[f*cell+x0,y0,f*cell+x1+1,y1+1],canvas:[W,W],bodyPixels:body.size,opaquePixels:outline.size,bounds:[bx0,by0,bx1+1,by1+1],paletteIndices:[...new Set([0,...body.values()])].sort((a,b)=>a-b)});
}
const report={id:'ui_icons_touch',raw:rawPath,rawCanvas:[raw.width,raw.height],method:'source light-grey face masks; nearest-neighbour fit between extreme pixel centres; neutral palette quantization without dithering; consistent one-pixel Night outline',bodyFit:FIT,canvasCentre:[11.5,11.5],maximumFootprint:[20,20],frames,hd:'native UI by the art bible'};
writeFileSync('art-source/batch-129-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


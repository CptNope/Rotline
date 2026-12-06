// Run from repository root: node art-source/batch-123-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_menu_cursor/raw-v2.png',raw=PNG.sync.read(readFileSync(rawPath)),W=16,cell=raw.width/2;
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
function amber(x,y,f=0){if(x<0||x>=cell||y<0||y>=raw.height)return false;const i=(y*raw.width+x+f*cell)*4,[r,g,b,a]=raw.data.subarray(i,i+4);return a>=200&&r>160&&g>110&&b<190&&r>g*.9;}
const boxes=[];
for(let f=0;f<2;f++){
 let x0=cell,y0=raw.height,x1=-1,y1=-1;
 for(let y=0;y<raw.height;y++)for(let x=0;x<cell;x++)if(amber(x,y,f)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 boxes.push([x0,y0,x1+1,y1+1]);
}
// The repaired second source cell supplies the turned pose. Both source cells
// use one scale, measured between extreme pixel centres to retain edge tips.
const scale=Math.max(...boxes.map(([x0,y0,x1,y1])=>Math.max(x1-x0-1,y1-y0-1)))/11;
const masks=boxes.map(([x0,y0,x1,y1],f)=>{
 const cx=(x0+x1-1)/2,cy=(y0+y1-1)/2,mask=new Set();
 for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(amber(Math.round(cx+(x-7.5)*scale),Math.round(cy+(y-7.5)*scale),f))mask.add(y*W+x);
 return mask;
});
const [base,turn]=masks;
const frames=[];
for(const [f,mask] of [base,turn].entries()){
 const out=new PNG({width:W,height:W}),border=new Set();let bx0=W,by0=W,bx1=-1,by1=-1;
 for(const i of mask){const x=i%W,y=Math.floor(i/W);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<W)border.add((y+dy)*W+x+dx);}
 for(const i of border){out.data.set([...pal[0],255],i*4);bx0=Math.min(bx0,i%W);bx1=Math.max(bx1,i%W);by0=Math.min(by0,Math.floor(i/W));by1=Math.max(by1,Math.floor(i/W));}
 for(const i of mask)out.data.set([...pal[36],255],i*4);
 if(bx0<1||by0<1||bx1>14||by1>14||mask.size<25)throw Error('Bad icon margin or body '+f);
 const file='assets/ui/ui_menu_cursor_f'+(f+1)+'.png';writeFileSync(file,PNG.sync.write(out));
 const grid=Array.from({length:W},(_,y)=>Array.from({length:W},(_,x)=>mask.has(y*W+x)?'A':border.has(y*W+x)?'#':'.').join('')).join('\n')+'\n';
 writeFileSync('art-source/ui_menu_cursor/frame-'+(f+1)+'-grid.txt',grid);
 frames.push({file,canvas:[W,W],rotationDegrees:f*60,opaquePixels:border.size,amberPixels:mask.size,bounds:[bx0,by0,bx1+1,by1+1],amberCentroid:[...['x','y'].map((_,axis)=>Array.from(mask).reduce((s,i)=>s+(axis?Math.floor(i/W):i%W),0)/mask.size)]});
}
let changed=0;for(let i=0;i<W*W;i++)if(base.has(i)!==turn.has(i))changed++;
if(changed<20||Math.abs(base.size-turn.size)>base.size*.3)throw Error('Poor turn distinction or unstable size');
const report={id:'ui_menu_cursor',raw:rawPath,rawCanvas:[raw.width,raw.height],sourceCells:[1,2],amberBoxes:boxes,bodyFit:11,sharedSourceScale:scale,palette:{'#':0,A:36,'.':'transparent'},method:'nearest-neighbour sampling of BOTH repaired source cells at one shared scale, measured between pixel centres; uniform hazard amber and a one-pixel Night outline',generatedSecondCell:'repaired turned pose, now used directly for frame 2',changedAmberPixels:changed,frames,hd:'native UI by the art bible'};
writeFileSync('art-source/batch-123-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


// Run from repository root: node art-source/batch-114-process.mjs
// Editable hand-authored 16x16 grids are the source, with '.' meaning transparency.
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const palette=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const symbols={'0':0,'2':2,'3':3,'4':4,'5':5,a:35,b:36,c:37},report=[];
for(const id of ['fx_nail','fx_tracer']){
 const source=`art-source/${id}/source-grid.txt`,grid=readFileSync(source,'utf8').trim().split(/\r?\n/),out=new PNG({width:16,height:16});let opaque=0,emissive=0;
 if(grid.length!==16||grid.some(row=>row.length!==16))throw Error('Expected 16x16 source grid: '+id);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const symbol=grid[y][x];if(symbol==='.')continue;const index=symbols[symbol];if(index===undefined)throw Error('Unknown source symbol');
  out.data.set([...palette[index],255],(y*16+x)*4);opaque++;if(index>=35)emissive++;
 }
 if(id==='fx_nail'?emissive!==0:emissive!==opaque)throw Error('Bad hand-art emission');
 const file=`assets/sprites/fx/${id}.png`;writeFileSync(file,PNG.sync.write(out));report.push({id,file,source,canvas:[16,16],method:'hand-authored native pixel grid',opaquePixels:opaque,fullbrightPixels:emissive,hd:'intentionally native: manifest hand job'});
}
writeFileSync('art-source/batch-114-processing.json',JSON.stringify({symbols,frames:report},null,2)+'\n');console.log(JSON.stringify(report));

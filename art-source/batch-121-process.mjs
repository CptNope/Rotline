// Run from repository root: node art-source/batch-121-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/ui_title_beam/raw-v2.png',file='assets/ui/ui_title_beam.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=96,h=216,out=new PNG({width:w,height:h});
const box=[9,8,854,1815],bw=box[2]-box[0],bh=box[3]-box[1],cx=(box[0]+box[2])/2;
const pal=readFileSync('assets/palette/rotline.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
const glow=[36,37],used=new Set(),rowWidths=[];let opaque=0;
for(let y=0;y<h;y++){
 const row=[];
 for(let x=0;x<w;x++){
  // Centre-align the sample to the engine's integer pivot x=48, rather than the gap between columns 47 and 48.
  const sx=Math.floor(cx+(x-w/2)*bw/w),sy=Math.floor(box[1]+(y+.5)*bh/h),p=(sy*raw.width+sx)*4;
  const [r,g,b,a]=raw.data.subarray(p,p+4);if(a<128||(r>100&&b>100&&r>g*1.8&&b>g*1.8))continue;
  let best=glow[0],error=Infinity;for(const k of glow){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
  out.data.set([...pal[best],255],(y*w+x)*4);row.push(x);used.add(best);opaque++;
 }
 if(!row.length||row.at(-1)-row[0]+1!==row.length)throw Error('Empty or hollow beam row '+y);
 if(row[0]>48||row.at(-1)<48)throw Error('Beam does not contain central axis '+y);
 rowWidths.push(row.length);
}
if(out.data[((h-1)*w+w/2)*4+3]!==255||rowWidths.at(-1)>3)throw Error('Bottom pivot is not a narrow opaque point');
writeFileSync(file,PNG.sync.write(out));
const report={id:'ui_title_beam',file,raw:rawPath,rawCanvas:[raw.width,raw.height],sourceBox:box,canvas:[w,h],method:'nearest-neighbour crop with centre-axis alignment, alpha threshold 128, warm fullbright-only palette quantization',glowPalette:glow,paletteIndices:[...used].sort(),opaquePixels:opaque,fullbrightPixels:opaque,rowWidths,enginePivot:[48,215],hollowRows:0,hd:'UI stays native by the art bible and HD category policy'};
writeFileSync('art-source/batch-121-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,rowWidths:[rowWidths[0],rowWidths[108],rowWidths.at(-1)]}));


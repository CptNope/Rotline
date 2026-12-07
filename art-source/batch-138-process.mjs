// Run from repository root: node art-source/batch-138-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/prp_rubble/raw-v2.png',file='assets/sprites/props/prp_rubble.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=128,h=64,out=new PNG({width:w,height:h});
const pal=readFileSync('assets/palette/wallrot.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
let opaque=0,box=[w,h,-1,-1];
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const sx=Math.floor((x+.5)*raw.width/w),sy=Math.floor((y+.5)*raw.height/h),p=(sy*raw.width+sx)*4;
 const [r,g,b]=raw.data.subarray(p,p+3);
 if(r>180&&b>180&&g<80){out.data.set([0,0,0,0],(y*w+x)*4);continue;}
 let best=0,error=Infinity;
 for(let k=0;k<35;k++){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 out.data.set([...pal[best],255],(y*w+x)*4);opaque++;
 box=[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x),Math.max(box[3],y)];
}
writeFileSync(file,PNG.sync.write(out));
const report={id:'prp_rubble',raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[w,h],file,pipeline:'whole-canvas nearest-neighbour; magenta key before quantisation; normal palette0-34; no dithering; binary alpha',opaquePixels:opaque,fullbrightPixels:0,opaqueBoundsInclusive:box,sourceRevision:'v2 repairs the cropped lower-left/right ends; v1 preserved',hd:'current category levels excluded by HD tools; native fallback'};
writeFileSync('art-source/batch-138-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));


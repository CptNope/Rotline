// Run from repository root: node art-source/batch-137-process.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
const rawPath='art-source/prp_radio/raw-v1.png',file='assets/sprites/props/prp_radio.png';
const raw=PNG.sync.read(readFileSync(rawPath)),w=64,h=64,out=new PNG({width:w,height:h});
const pal=readFileSync('assets/palette/wallrot.hex','utf8').trim().split(/\s+/).map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)));
let opaque=0,bright=0,box=[64,64,-1,-1];const glowPoints=[];
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const sx=Math.floor((x+.5)*raw.width/w),sy=Math.floor((y+.5)*raw.height/h),p=(sy*raw.width+sx)*4;
 const [r,g,b]=raw.data.subarray(p,p+3);
 // Key the original magenta before nearest-neighbour palette mapping.
 if(r>180&&b>180&&g<80){out.data.set([0,0,0,0],(y*w+x)*4);continue;}
 const green=g>150&&g>r*1.6&&g>b*1.4;
 let best=0,error=Infinity;const allowed=Array.from({length:35},(_,i)=>i);if(green)allowed.push(38);
 for(const k of allowed){const e=pal[k].reduce((s,c,j)=>s+(c-raw.data[p+j])**2,0);if(e<error){error=e;best=k;}}
 out.data.set([...pal[best],255],(y*w+x)*4);opaque++;
 box=[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x),Math.max(box[3],y)];
 if(best===38){bright++;glowPoints.push([x,y]);}
}
writeFileSync(file,PNG.sync.write(out));
const report={id:'prp_radio',raw:rawPath,rawCanvas:[raw.width,raw.height],canvas:[w,h],file,pipeline:'whole-canvas nearest-neighbour, magenta key before quantisation, normal palette0-34 plus green38 only for bright green dial, no dithering, binary alpha',opaquePixels:opaque,fullbrightPixels:bright,opaqueBoundsInclusive:box,glowPoints,hd:'current category levels excluded by HD tools; native fallback'};
writeFileSync('art-source/batch-137-processing.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,glowPoints:glowPoints.length}));


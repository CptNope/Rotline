# Run from repository root: python art-source/batch-150-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z3_monitor/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
normal=[k for k in range(35) if k not in range(18,23)]
def near(rgb):return min(normal,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
def is_trace(p):return p[1]>140 and p[1]>p[0]*1.5 and p[1]>p[2]*1.4
im.putdata([pal[38] if is_trace(p) else pal[near(p)] for p in im.getdata()])
# Preserve the thin source trace when a nearest-neighbour sample falls between it.
trace_texels=[]
for y in range(32):
 for x in range(32,64):
  box=(round(x*raw.width/64),round(y*raw.height/64),round((x+1)*raw.width/64),round((y+1)*raw.height/64))
  samples=list(raw.crop(box).getdata())
  if sum(is_trace(p) for p in samples)>=len(samples)*0.025:
   im.putpixel((x,y),pal[38]);trace_texels.append([x,y])
edits=[]
for y in range(64):
 im.putpixel((63,y),im.getpixel((0,y)));edits.append({'x':63,'y':y,'palette':pal.index(im.getpixel((63,y)))})
for x in range(64):
 im.putpixel((x,63),im.getpixel((x,0)));edits.append({'x':x,'y':63,'palette':pal.index(im.getpixel((x,63)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z3_monitor_f1.png')
f2=im.copy();flicker=[]
for y in range(64):
 for x in range(64):
  if im.getpixel((x,y))==pal[38] and x%4 in (0,1):
   f2.putpixel((x,y),pal[1]);flicker.append({'x':x,'y':y,'from':38,'to':1})
assert flicker
f2.convert('RGBA').save(r/'assets/textures/walls/tex_z3_monitor_f2.png')
(r/'art-source/tex_z3_monitor/edge-cleanup.json').write_text(json.dumps({'method':'right copied from left; bottom copied from top','pixels':edits},indent=2)+'\n')
(r/'art-source/tex_z3_monitor/flicker-edit.json').write_text(json.dumps({'method':'interrupt only existing green trace columns; keep all other texels fixed','pixels':flicker},indent=2)+'\n')
report={'id':'tex_z3_monitor','raw':'art-source/tex_z3_monitor/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; exact normal palette except green wall ramp; source green trace coverage cleanup to fullbright38; no dithering; native opposing edges matched','traceCoverageThreshold':0.025,'traceTexels':trace_texels,'edgeAssignments':len(edits),'frame2ChangedTexels':len(flicker),'frame2OnlyExistingTraceChanges':True,'opaque':True}
(r/'art-source/batch-150-processing.json').write_text(json.dumps(report,indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-150/previews'
for n,t in [(1,im),(2,f2)]:
 t.resize((512,512),Image.Resampling.NEAREST).save(out/f'monitor-f{n}-native-enlarged.png')
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(t,(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'monitor-f{n}-native-tiled.png')
print(json.dumps(report))

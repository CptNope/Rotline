# Run from repository root: python art-source/batch-152-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z5_furnace/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
normal=[k for k in range(35) if k not in range(18,23)]
def near(rgb):return min(normal,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
def is_ember(p):return p[0]>=210 and p[1]>=85 and p[0]>p[1]*1.05 and p[2]<150
im.putdata([pal[near(p)] for p in im.getdata()])
# Coverage cleanup preserves thin generated seam leaks that fall between NN samples.
glow=[]
for y in range(4,60):
 for x in range(4,60):
  box=(round(x*raw.width/64),round(y*raw.height/64),round((x+1)*raw.width/64),round((y+1)*raw.height/64))
  samples=list(raw.crop(box).getdata());hot=[p for p in samples if is_ember(p)]
  if len(hot)>=len(samples)*0.025:
   k=36 if sum(p[1] for p in hot)/len(hot)>=185 else 35
   im.putpixel((x,y),pal[k]);glow.append({'x':x,'y':y,'palette':k})
assert glow
edits=[]
for y in range(64):
 im.putpixel((63,y),im.getpixel((0,y)));edits.append({'x':63,'y':y,'palette':pal.index(im.getpixel((63,y)))})
for x in range(64):
 im.putpixel((x,63),im.getpixel((x,0)));edits.append({'x':x,'y':63,'palette':pal.index(im.getpixel((x,63)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z5_furnace_f1.png')
f2=im.copy();pulse=[]
for p in glow:
 x,y,k=p['x'],p['y'],p['palette']
 if (x+y)%3!=0:
  other=36 if k==35 else 35
  f2.putpixel((x,y),pal[other]);pulse.append({'x':x,'y':y,'from':k,'to':other})
assert pulse
f2.convert('RGBA').save(r/'assets/textures/walls/tex_z5_furnace_f2.png')
(r/'art-source/tex_z5_furnace/edge-cleanup.json').write_text(json.dumps({'method':'right copied from left; bottom copied from top','pixels':edits},indent=2)+'\n')
(r/'art-source/tex_z5_furnace/glow-edit.json').write_text(json.dumps({'method':'swap orange and amber only on existing seam-glow texels','pixels':pulse},indent=2)+'\n')
report={'id':'tex_z5_furnace','raw':'art-source/tex_z5_furnace/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; exact non-emissive palette excluding rot-green walls; source-coverage cleanup for thin orange/amber seam leaks; no dithering; matched opposing edges','glowCoverageThreshold':0.025,'glowTexels':len(glow),'frame2ChangedTexels':len(pulse),'frame2OnlyExistingGlowChanges':True,'edgeAssignments':len(edits),'opaque':True}
(r/'art-source/batch-152-processing.json').write_text(json.dumps(report,indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-152/previews'
for n,t in [(1,im),(2,f2)]:
 t.resize((512,512),Image.Resampling.NEAREST).save(out/f'furnace-f{n}-native-enlarged.png')
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(t,(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'furnace-f{n}-native-tiled.png')
print(json.dumps(report))

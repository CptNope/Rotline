# Run from repository root: python art-source/batch-153-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z6_consoles/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
normal=[k for k in range(35) if k not in range(18,23)]
def near(rgb):return min(normal,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
def phosphor(p):return p[1]>140 and p[1]>p[0]*1.5 and p[1]>p[2]*1.4
im.putdata([pal[near(p)] for p in im.getdata()])
glow=[]
for y in range(2,62):
 for x in range(2,62):
  box=(round(x*raw.width/64),round(y*raw.height/64),round((x+1)*raw.width/64),round((y+1)*raw.height/64))
  samples=list(raw.crop(box).getdata())
  if sum(phosphor(p) for p in samples)>=len(samples)*0.025:
   im.putpixel((x,y),pal[38]);glow.append({'x':x,'y':y,'palette':38})
assert glow
edits=[]
for y in range(64):
 im.putpixel((63,y),im.getpixel((0,y)));edits.append({'x':63,'y':y,'palette':pal.index(im.getpixel((63,y)))})
for x in range(64):
 im.putpixel((x,63),im.getpixel((x,0)));edits.append({'x':x,'y':63,'palette':pal.index(im.getpixel((x,63)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z6_consoles_f1.png')
f2=im.copy();pulse=[]
for p in glow:
 x,y=p['x'],p['y']
 if (x,y) in {(12,8),(21,14),(51,29),(41,35)}:
  f2.putpixel((x,y),pal[39]);pulse.append({'x':x,'y':y,'from':38,'to':39})
assert pulse
f2.convert('RGBA').save(r/'assets/textures/walls/tex_z6_consoles_f2.png')
(r/'art-source/tex_z6_consoles/edge-cleanup.json').write_text(json.dumps({'method':'right copied from left; bottom copied from top','pixels':edits},indent=2)+'\n')
(r/'art-source/tex_z6_consoles/glow-edit.json').write_text(json.dumps({'method':'lime pulse only on four existing green blip-tip texels; scan bars remain steady','pixels':pulse},indent=2)+'\n')
report={'id':'tex_z6_consoles','raw':'art-source/tex_z6_consoles/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; exact non-emissive palette excluding rot-green walls; source-coverage cleanup for thin green phosphor; no dithering; matched opposing edges','glowCoverageThreshold':0.025,'glowTexels':len(glow),'frame2ChangedTexels':len(pulse),'frame2OnlyExistingGlowChanges':True,'edgeAssignments':len(edits),'opaque':True}
(r/'art-source/batch-153-processing.json').write_text(json.dumps(report,indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-153/previews'
for n,t in [(1,im),(2,f2)]:
 t.resize((512,512),Image.Resampling.NEAREST).save(out/f'consoles-f{n}-native-enlarged.png')
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(t,(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'consoles-f{n}-native-tiled.png')
print(json.dumps(report))

# Run from repository root: python art-source/batch-141-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z2_retaining_b/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
base=Image.open(r/'assets/textures/walls/tex_z2_retaining.png').convert('RGB')
# Native edge/joint cleanup preserves the established slab grid and A/B transitions.
edits=[]
for y in range(64):
 for x in range(64):
  if x in (0,63) or y in (0,32,63):
   im.putpixel((x,y),base.getpixel((x,y)));edits.append({'x':x,'y':y,'palette':pal.index(base.getpixel((x,y)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z2_retaining_b.png')
(r/'art-source/tex_z2_retaining_b/edge-and-joint-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z2_retaining.png','pixels':edits},indent=2)+'\n')
(r/'art-source/batch-141-processing.json').write_text(json.dumps({'id':'tex_z2_retaining_b','raw':'art-source/tex_z2_retaining_b/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; normal palette0-34, no dithering; native perimeter and horizontal slab-joint pixels matched to existing retaining tile','copiedEdgeAndJointPixels':len(edits),'base':'assets/textures/walls/tex_z2_retaining.png','fullbrightPixels':0},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-141/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'retaining-b-enlarged.png')
for name,fn in [('retaining-b-tiled',lambda x,y:im),('retaining-a-b-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'copiedEdgeAndJointPixels':len(edits),'meanIntensity':sum(sum(p)/3 for p in im.getdata())/4096}))


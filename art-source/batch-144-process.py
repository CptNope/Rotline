# Run from repository root: python art-source/batch-144-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z5_brick_ind_b/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
base=Image.open(r/'assets/textures/walls/tex_z5_brick_ind.png').convert('RGB')
allowed=[0,1,2,3,4,8,9,10]
def near(rgb):return min(allowed,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
# Retain the existing course phase, vertical joint lattice and perimeter.
edits=[]
for y in range(64):
 for x in range(64):
  offset=8 if ((y-1)//8)%2 else 0
  if x in (0,63) or y in (0,63) or y%8==1 or (x-offset)%16==0:
   im.putpixel((x,y),base.getpixel((x,y)));edits.append({'x':x,'y':y,'palette':pal.index(base.getpixel((x,y)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z5_brick_ind_b.png')
(r/'art-source/tex_z5_brick_ind_b/mortar-and-edge-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z5_brick_ind.png','pixels':edits},indent=2)+'\n')
(r/'art-source/batch-144-processing.json').write_text(json.dumps({'id':'tex_z5_brick_ind_b','raw':'art-source/tex_z5_brick_ind_b/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; dark industrial palette0-4/8-10, no dithering; native perimeter and existing course/joint lattice matched to original','copiedMortarAndEdgePixels':len(edits),'base':'assets/textures/walls/tex_z5_brick_ind.png','fullbrightPixels':0},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-144/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'industrial-b-enlarged.png')
for name,fn in [('industrial-b-tiled',lambda x,y:im),('industrial-original-b-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'copiedMortarAndEdgePixels':len(edits),'meanIntensityOriginalAndB':[sum(sum(p)/3 for p in v.getdata())/4096 for v in [base,im]]}))


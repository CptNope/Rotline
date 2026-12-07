# Run from repository root: python art-source/batch-145-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z6_sandbag_b/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
base=Image.open(r/'assets/textures/walls/tex_z6_sandbag.png').convert('RGB')
allowed=sorted({pal.index(p) for p in base.getdata()})
def near(rgb):return min(allowed,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
# Retain two native edge texels of the established bag contours and packed gaps.
# Interior tears and falling grains remain from the generated source.
edits=[]
for y in range(64):
 for x in range(64):
  if x<2 or x>=62 or y<2 or y>=62:
   im.putpixel((x,y),base.getpixel((x,y)));edits.append({'x':x,'y':y,'palette':pal.index(base.getpixel((x,y)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z6_sandbag_b.png')
(r/'art-source/tex_z6_sandbag_b/edge-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z6_sandbag.png','borderWidth':2,'pixels':edits},indent=2)+'\n')
(r/'art-source/batch-145-processing.json').write_text(json.dumps({'id':'tex_z6_sandbag_b','raw':'art-source/tex_z6_sandbag_b/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; original sandbag palette, no dithering; native2px perimeter matched to existing bag contours','copiedEdgePixels':len(edits),'base':'assets/textures/walls/tex_z6_sandbag.png','fullbrightPixels':0},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-145/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'sandbag-b-enlarged.png')
for name,fn in [('sandbag-b-tiled',lambda x,y:im),('sandbag-original-b-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'copiedEdgePixels':len(edits),'meanIntensityOriginalAndB':[sum(sum(p)/3 for p in v.getdata())/4096 for v in [base,im]]}))


# Run from repository root: python art-source/batch-143-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z4_subway_c/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
base=Image.open(r/'assets/textures/walls/tex_z4_subway_a.png').convert('RGB')
allowed=sorted({pal.index(p) for p in base.getdata()})
def near(rgb):return min(allowed,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
# Match existing two-texel vertical grout, one-texel course lines and perimeter.
edits=[]
for y in range(64):
 for x in range(64):
  offset=16 if (y//16)%2 else 0
  if x in (0,63) or y in (0,63) or y%16==0 or (x-offset)%32 in (31,0):
   im.putpixel((x,y),base.getpixel((x,y)));edits.append({'x':x,'y':y,'palette':pal.index(base.getpixel((x,y)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z4_subway_c.png')
(r/'art-source/tex_z4_subway_c/grout-and-edge-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z4_subway_a.png','pixels':edits},indent=2)+'\n')
(r/'art-source/batch-143-processing.json').write_text(json.dumps({'id':'tex_z4_subway_c','raw':'art-source/tex_z4_subway_c/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; existing subway tile normal palette, no dithering; native perimeter and running-bond grout matched to original','copiedGroutAndEdgePixels':len(edits),'base':'assets/textures/walls/tex_z4_subway_a.png','fullbrightPixels':0,'maroonBandRowsInclusive':[16,31]},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-143/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'subway-c-enlarged.png')
for name,fn in [('subway-c-tiled',lambda x,y:im),('subway-a-c-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'copiedGroutAndEdgePixels':len(edits),'meanIntensityOriginalAndC':[sum(sum(p)/3 for p in v.getdata())/4096 for v in [base,im]]}))


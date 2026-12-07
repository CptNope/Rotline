# Run from repository root: python art-source/batch-142-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z3_tile_c/raw-v1.png').convert('RGB')
small=raw.resize((64,64),Image.Resampling.NEAREST);im=Image.new('RGB',(64,64))
base=Image.open(r/'assets/textures/walls/tex_z3_tile.png').convert('RGB')
allowed=sorted({pal.index(p) for p in base.getdata()})
for y in range(64):
 for x in range(64):
  ramp=[15,16,17] if 16<y<32 else allowed
  rgb=small.getpixel((x,y));k=min(ramp,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
  im.putpixel((x,y),pal[k])
# Native grout/perimeter cleanup preserves existing tile scale and stripe boundaries.
edits=[]
for y in range(64):
 for x in range(64):
  if x%16==0 or y%16==0 or x==63 or y==63:
   im.putpixel((x,y),base.getpixel((x,y)));edits.append({'x':x,'y':y,'palette':pal.index(base.getpixel((x,y)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z3_tile_c.png')
(r/'art-source/tex_z3_tile_c/grout-and-edge-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z3_tile.png','pixels':edits},indent=2)+'\n')
(r/'art-source/batch-142-processing.json').write_text(json.dumps({'id':'tex_z3_tile_c','raw':'art-source/tex_z3_tile_c/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; existing tile normal palette, matte stripe15-17 on rows17-31; no dithering; native perimeter and16px grout lattice matched to existing tile','copiedGroutAndEdgePixels':len(edits),'base':'assets/textures/walls/tex_z3_tile.png','fullbrightPixels':0,'stripeRowsInclusive':[16,31]},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-142/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'hospital-c-enlarged.png')
for name,fn in [('hospital-c-tiled',lambda x,y:im),('hospital-original-c-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'copiedGroutAndEdgePixels':len(edits),'meanIntensityOriginalAndC':[sum(sum(p)/3 for p in v.getdata())/4096 for v in [base,im]]}))


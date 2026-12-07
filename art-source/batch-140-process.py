# Run from repository root: python art-source/batch-140-process.py
from pathlib import Path
from PIL import Image
import json,statistics
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z1_brick_c/raw-v2.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
base=Image.open(r/'assets/textures/walls/tex_z1_brick_a.png').convert('RGB')
allowed=sorted({pal.index(p) for p in base.getdata()})
def mortar(x,y):return x in (0,63) or y in (0,63) or y%8==0 or (x-(8 if (y//8)%2 else 0))%16==0
face=[(x,y) for y in range(64) for x in range(64) if not mortar(x,y)]
sm=[statistics.mean(im.getpixel(p)[k] for p in face) for k in range(3)]
ss=[statistics.pstdev(im.getpixel(p)[k] for p in face) for k in range(3)]
bm=[statistics.mean(base.getpixel(p)[k] for p in face) for k in range(3)]
bs=[statistics.pstdev(base.getpixel(p)[k] for p in face) for k in range(3)]
def near(rgb):return min(allowed,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
# Match the source face colour moments to the established material before palette locking.
def match(rgb):return tuple(max(0,min(255,round(bm[k]+(rgb[k]-sm[k])*bs[k]/ss[k]))) for k in range(3))
im.putdata([pal[near(match(p))] for p in im.getdata()])
# Native seam/grid cleanup: retain the established mortar and edge texels from brick A.
mask=set()
for y in range(64):
 for x in range(64):
  if x in (0,63) or y in (0,63) or y%8==0 or (x-(8 if (y//8)%2 else 0))%16==0:
   mask.add((x,y));im.putpixel((x,y),base.getpixel((x,y)))
im.convert('RGBA').save(r/'assets/textures/walls/tex_z1_brick_c.png')
changes=[{'x':x,'y':y,'palette':pal.index(im.getpixel((x,y)))} for x,y in sorted(mask,key=lambda p:(p[1],p[0]))]
(r/'art-source/tex_z1_brick_c/mortar-and-edge-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z1_brick_a.png','pixels':changes},indent=2)+'\n')
(r/'art-source/batch-140-processing.json').write_text(json.dumps({'id':'tex_z1_brick_c','raw':'art-source/tex_z1_brick_c/raw-v2.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; brick-A colour-moment matching and its existing normal palette, no dithering; established brick-A mortar lattice and perimeter copied for adjacency compatibility','copiedMortarAndEdgePixels':len(mask),'base':'assets/textures/walls/tex_z1_brick_a.png','fullbrightPixels':0},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-140/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'brick-c-enlarged.png')
for name,fn in [('brick-c-tiled',lambda x,y:im),('brick-a-c-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(64*x,64*y))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'copiedMortarAndEdgePixels':len(mask),'allFourEdgesMatchBrickA':True}))



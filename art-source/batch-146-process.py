# Run from repository root: python art-source/batch-146-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z7_fungus_b/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
base=Image.open(r/'assets/textures/walls/tex_z7_fungus.png').convert('RGB')
allowed=sorted({pal.index(p) for p in base.getdata()})
def near(rgb):return min(allowed,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
# Native seam cleanup: minimum-colour-error irregular cuts in a6px margin,
# avoiding a straight copied frame through the organic shelf shapes.
copied=set();cuts={}
for side in ['left','right','top','bottom']:
 def xy(t,d):
  return (d,t) if side=='left' else (63-d,t) if side=='right' else (t,d) if side=='top' else (t,63-d)
 costs=[];backs=[]
 for t in range(64):
  row=[];back=[]
  for d in range(1,7):
   p=xy(t,d);a=im.getpixel(p);b=base.getpixel(p);err=sum((a[k]-b[k])**2 for k in range(3))
   if t==0:row.append(err);back.append(-1)
   else:
    prev=min(range(max(1,d-1),min(6,d+1)+1),key=lambda q:costs[t-1][q-1])
    row.append(err+costs[t-1][prev-1]);back.append(prev)
  costs.append(row);backs.append(back)
 d=min(range(1,7),key=lambda q:costs[-1][q-1]);path=[0]*64
 for t in range(63,-1,-1):path[t]=d;d=backs[t][d-1] if t else d
 cuts[side]=path
 for t,bound in enumerate(path):
  for d in range(bound+1):
   p=xy(t,d);im.putpixel(p,base.getpixel(p));copied.add(p)
# Explicit perimeter guarantee after all cuts.
for y in range(64):
 for x in range(64):
  if x in (0,63) or y in (0,63):im.putpixel((x,y),base.getpixel((x,y)));copied.add((x,y))
im.convert('RGBA').save(r/'assets/textures/walls/tex_z7_fungus_b.png')
(r/'art-source/tex_z7_fungus_b/edge-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z7_fungus.png','method':'minimum colour-error irregular cuts within6px margins; copied exact palette pixels','cuts':cuts,'pixels':[{'x':x,'y':y,'palette':pal.index(im.getpixel((x,y)))} for x,y in sorted(copied,key=lambda p:(p[1],p[0]))]},indent=2)+'\n')
(r/'art-source/batch-146-processing.json').write_text(json.dumps({'id':'tex_z7_fungus_b','raw':'art-source/tex_z7_fungus_b/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; original fungus normal palette, no dithering; native irregular6px-margin seam cleanup against original','copiedEdgePixels':len(copied),'base':'assets/textures/walls/tex_z7_fungus.png','fullbrightPixels':0},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-146/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'fungus-b-enlarged.png')
for name,fn in [('fungus-b-tiled',lambda x,y:im),('fungus-original-b-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'copiedEdgePixels':len(copied),'meanIntensityOriginalAndB':[sum(sum(p)/3 for p in v.getdata())/4096 for v in [base,im]]}))


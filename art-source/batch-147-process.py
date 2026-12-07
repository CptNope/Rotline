# Run from repository root: python art-source/batch-147-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z2_billboard/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
# Native opposite-edge rail cleanup, without adding a border or smoothing.
src=im.copy();edits={}
for y in range(1,63):
 a=src.getpixel((0,y));b=src.getpixel((63,y));c=pal[near(tuple((a[k]+b[k])//2 for k in range(3)))]
 for x in [0,63]:im.putpixel((x,y),c);edits[(x,y)]=pal.index(c)
for x in range(1,63):
 a=src.getpixel((x,0));b=src.getpixel((x,63));c=pal[near(tuple((a[k]+b[k])//2 for k in range(3)))]
 for y in [0,63]:im.putpixel((x,y),c);edits[(x,y)]=pal.index(c)
corners=[src.getpixel(p) for p in [(0,0),(63,0),(0,63),(63,63)]]
c=pal[near(tuple(sum(p[k] for p in corners)//4 for k in range(3)))]
for p in [(0,0),(63,0),(0,63),(63,63)]:im.putpixel(p,c);edits[p]=pal.index(c)
im.convert('RGBA').save(r/'assets/textures/walls/tex_z2_billboard.png')
(r/'art-source/tex_z2_billboard/edge-cleanup.json').write_text(json.dumps({'pixels':[{'x':x,'y':y,'palette':k} for (x,y),k in sorted(edits.items(),key=lambda p:(p[0][1],p[0][0]))]},indent=2)+'\n')
(r/'art-source/batch-147-processing.json').write_text(json.dumps({'id':'tex_z2_billboard','raw':'art-source/tex_z2_billboard/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; normal palette0-34, no dithering; native paired-edge rail cleanup','edgeAssignments':len(edits),'fullbrightPixels':0},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-147/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'billboard-native-enlarged.png')
tiled=Image.new('RGB',(192,192))
for y in range(3):
 for x in range(3):tiled.paste(im,(x*64,y*64))
tiled.resize((768,768),Image.Resampling.NEAREST).save(out/'billboard-native-tiled.png')
print(json.dumps({'edgeAssignments':len(edits),'opaque':True}))


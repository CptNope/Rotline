# Run from repository root: python art-source/batch-148-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z3_window/raw-v2.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
base=Image.open(r/'assets/textures/walls/tex_z3_tile.png').convert('RGB');edits=[]
for y in range(64):
 for x in range(64):
  if x in (0,63) or y in (0,63):
   im.putpixel((x,y),base.getpixel((x,y)));edits.append({'x':x,'y':y,'palette':pal.index(im.getpixel((x,y)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z3_window.png')
(r/'art-source/tex_z3_window/edge-cleanup.json').write_text(json.dumps({'reference':'assets/textures/walls/tex_z3_tile.png','pixels':edits},indent=2)+'\n')
(r/'art-source/batch-148-processing.json').write_text(json.dumps({'id':'tex_z3_window','raw':'art-source/tex_z3_window/raw-v2.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; normal palette0-34, no dithering; perimeter matched to existing hospital wall tile','edgeAssignments':len(edits),'fullbrightPixels':0,'opaqueGlass':True,'sourceRevision':'v2 fixes surrounding4x4 tile grid and green band while preserving window/ward'},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-148/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'window-native-enlarged.png')
for name,fn in [('window-native-tiled',lambda x,y:im),('hospital-window-mixed',lambda x,y:base if (x+y)%2==0 else im)]:
 tiled=Image.new('RGB',(192,192))
 for y in range(3):
  for x in range(3):tiled.paste(fn(x,y),(x*64,y*64))
 tiled.resize((768,768),Image.Resampling.NEAREST).save(out/f'{name}.png')
print(json.dumps({'edgeAssignments':len(edits),'opaque':True}))


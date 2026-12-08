# Run from repository root: python art-source/batch-156-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/tex_z7_trans_conc/raw-v1.png').convert('RGB')
im=raw.resize((64,64),Image.Resampling.NEAREST)
normal=list(range(35))
def near(rgb):return min(normal,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
edits=[]
for y in range(64):
 im.putpixel((63,y),im.getpixel((0,y)));edits.append({'x':63,'y':y,'palette':pal.index(im.getpixel((63,y)))})
for x in range(64):
 im.putpixel((x,63),im.getpixel((x,0)));edits.append({'x':x,'y':63,'palette':pal.index(im.getpixel((x,63)))})
im.convert('RGBA').save(r/'assets/textures/walls/tex_z7_trans_conc.png')
(r/'art-source/tex_z7_trans_conc/edge-cleanup.json').write_text(json.dumps({'method':'right copied from left; bottom copied from top','pixels':edits},indent=2)+'\n')
(r/'art-source/batch-156-processing.json').write_text(json.dumps({'id':'tex_z7_trans_conc','raw':'art-source/tex_z7_trans_conc/raw-v1.png','rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'whole-image nearest-neighbour; exact non-emissive palette indices0-34; no dithering; opposing perimeter texels matched','edgeAssignments':len(edits),'uniqueEditedCoordinates':127,'fullbrightPixels':0,'opaque':True},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-156/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'overgrown-concrete-native-enlarged.png')
tiled=Image.new('RGB',(192,192))
for y in range(3):
 for x in range(3):tiled.paste(im,(x*64,y*64))
tiled.resize((768,768),Image.Resampling.NEAREST).save(out/'overgrown-concrete-native-tiled.png')
print(json.dumps({'canvas':list(im.size),'opaque':True,'edgeAssignments':len(edits)}))

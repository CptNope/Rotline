# Run from repository root: python art-source/batch-157-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/flr_mud/raw-v2.png').convert('RGB')
# Deterministic seam finishing, preserving both generated raws unmodified.
# Mirror-average the outer 12 source pixels; fade to original over the next36.
# At1254px this changes less than2.5 native texels along each edge.
original=raw.copy();px=raw.load();band=48;hold=12
for axis in (0,1):
 for d in range(band):
  t=0 if d<hold else (d-hold+1)/(band-hold)
  for k in range(raw.height if axis==0 else raw.width):
   a=(d,k) if axis==0 else (k,d)
   b=(raw.width-1-d,k) if axis==0 else (k,raw.height-1-d)
   left,right=px[a],px[b];mid=[(u+v)/2 for u,v in zip(left,right)]
   px[a]=tuple(round(m*(1-t)+u*t) for m,u in zip(mid,left))
   px[b]=tuple(round(m*(1-t)+u*t) for m,u in zip(mid,right))
raw.save(r/'art-source/flr_mud/processed-seam-source-v1.png')
im=raw.resize((64,64),Image.Resampling.NEAREST)
normal=list(range(35))
def near(rgb):return min(normal,key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
im.putdata([pal[near(p)] for p in im.getdata()])
edits=[]
for y in range(64):
 im.putpixel((63,y),im.getpixel((0,y)));edits.append({'x':63,'y':y,'palette':pal.index(im.getpixel((63,y)))})
for x in range(64):
 im.putpixel((x,63),im.getpixel((x,0)));edits.append({'x':x,'y':63,'palette':pal.index(im.getpixel((x,63)))})
im.convert('RGBA').save(r/'assets/textures/flats/flr_mud.png')
(r/'art-source/flr_mud/edge-cleanup.json').write_text(json.dumps({'method':'right copied from left; bottom copied from top','pixels':edits},indent=2)+'\n')
(r/'art-source/batch-157-processing.json').write_text(json.dumps({'id':'flr_mud','raw':'art-source/flr_mud/raw-v2.png','processedHdSource':'art-source/flr_mud/processed-seam-source-v1.png','sourceSeamCleanup':{'band':band,'hold':hold,'method':'opposite-edge mirror average with linear fade back to original','generatedRawsUnmodified':True},'rawCanvas':list(raw.size),'canvas':[64,64],'pipeline':'source seam cleanup; whole-image nearest-neighbour; exact non-emissive palette indices0-34; no dithering; opposing native perimeter texels matched','edgeAssignments':len(edits),'uniqueEditedCoordinates':127,'fullbrightPixels':0,'opaque':True},indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-157/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'mud-native-enlarged.png')
tiled=Image.new('RGB',(192,192))
for y in range(3):
 for x in range(3):tiled.paste(im,(x*64,y*64))
tiled.resize((768,768),Image.Resampling.NEAREST).save(out/'mud-native-tiled.png')
print(json.dumps({'canvas':list(im.size),'opaque':True,'edgeAssignments':len(edits)}))

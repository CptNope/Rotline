# Run from repository root: python art-source/batch-158-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/pkp_nightvision/raw-v1.png').convert('RGBA')
mask=raw.getchannel('A').point(lambda a:255 if a>=128 else 0);box=mask.getbbox();assert box
crop=raw.crop(box);scale=min(30/crop.width,24/crop.height)
w,h=round(crop.width*scale),round(crop.height*scale);at=((32-w)//2,32-h)
small=crop.resize((w,h),Image.Resampling.NEAREST);im=Image.new('RGBA',(32,32),(0,0,0,0))
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
small.putdata([(*pal[near(p[:3])],255) if p[3]>=128 else (0,0,0,0) for p in small.getdata()]);im.paste(small,at)
# Preserve a single native fullbright glint from the generated bright lens highlight.
hot=[]
for y in range(box[1],box[3]):
 for x in range(box[0],box[2]):
  rr,g,b,a=raw.getpixel((x,y))
  if a>=128 and g>150 and g>rr*1.4 and g>b*1.2:hot.append((x,y))
assert hot,'Generated lens highlight is missing'
cx=sum(x for x,y in hot)/len(hot);cy=sum(y for x,y in hot)/len(hot)
gx=min(31,at[0]+int((cx-box[0])*w/crop.width));gy=min(31,at[1]+int((cy-box[1])*h/crop.height))
assert im.getpixel((gx,gy))[3]==255
im.putpixel((gx,gy),(*pal[38],255));im.save(r/'assets/sprites/pickups/pkp_nightvision.png')
report={'id':'pkp_nightvision','raw':'art-source/pkp_nightvision/raw-v1.png','rawCanvas':list(raw.size),'sourceBox':list(box),'nativeCanvas':[32,32],'destination':[at[0],at[1],w,h],'pipeline':'preserve generated alpha; alpha128 cutoff; tight crop; NN fit; normal palette0-34 without dithering; one native green fullbright glint','glint':[gx,gy],'glintPalette':38,'nativeFullbrightPixels':1,'bottomAnchored':any(im.getpixel((x,31))[3]==255 for x in range(32))}
assert report['bottomAnchored']
(r/'art-source/batch-158-processing.json').write_text(json.dumps(report,indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-158/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'nightvision-native-enlarged.png')
print(json.dumps(report))

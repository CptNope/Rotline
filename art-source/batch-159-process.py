# Run from repository root: python art-source/batch-159-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/pkp_map/raw-v1.png').convert('RGBA')
mask=raw.getchannel('A').point(lambda a:255 if a>=128 else 0);box=mask.getbbox();assert box
crop=raw.crop(box);scale=min(30/crop.width,24/crop.height)
w,h=round(crop.width*scale),round(crop.height*scale);at=((32-w)//2,32-h)
small=crop.resize((w,h),Image.Resampling.NEAREST);im=Image.new('RGBA',(32,32),(0,0,0,0))
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
small.putdata([(*pal[near(p[:3])],255) if p[3]>=128 else (0,0,0,0) for p in small.getdata()]);im.paste(small,at)
im.save(r/'assets/sprites/pickups/pkp_map.png')
report={'id':'pkp_map','raw':'art-source/pkp_map/raw-v1.png','rawCanvas':list(raw.size),'sourceBox':list(box),'nativeCanvas':[32,32],'destination':[at[0],at[1],w,h],'pipeline':'preserve generated alpha; alpha128 cutoff; tight crop; NN fit; exact non-emissive palette0-34 without dithering','nativeFullbrightPixels':0,'bottomAnchored':any(im.getpixel((x,31))[3]==255 for x in range(32))}
assert report['bottomAnchored']
(r/'art-source/batch-159-processing.json').write_text(json.dumps(report,indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-159/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'map-native-enlarged.png')
print(json.dumps(report))

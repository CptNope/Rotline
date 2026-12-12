# Run from repository root: python art-source/batch-162-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/prp_wheelchair/raw-v1.png').convert('RGBA')
mask=raw.getchannel('A').point(lambda a:255 if a>=128 else 0);box=mask.getbbox();assert box
crop=raw.crop(box);scale=min(56/crop.width,62/crop.height)
w,h=round(crop.width*scale),round(crop.height*scale);at=((64-w)//2,64-h)
small=crop.resize((w,h),Image.Resampling.NEAREST);im=Image.new('RGBA',(64,64),(0,0,0,0))
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
small.putdata([(*pal[near(p[:3])],255) if p[3]>=128 else (0,0,0,0) for p in small.getdata()]);im.paste(small,at)
im.save(r/'assets/sprites/props/prp_wheelchair.png')
report={'id':'prp_wheelchair','raw':'art-source/prp_wheelchair/raw-v1.png','rawCanvas':list(raw.size),'sourceBox':list(box),'nativeCanvas':[64,64],'destination':[at[0],at[1],w,h],'pipeline':'preserve generated alpha; alpha128 cutoff; tight crop; NN fit; exact non-emissive palette0-34 without dithering','nativeFullbrightPixels':0,'bottomAnchored':any(im.getpixel((x,63))[3]==255 for x in range(64))}
assert report['bottomAnchored']
(r/'art-source/batch-162-processing.json').write_text(json.dumps(report,indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-162/previews'
im.resize((512,512),Image.Resampling.NEAREST).save(out/'wheelchair-native-enlarged.png')
print(json.dumps(report))

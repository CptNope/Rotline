# Run from repository root: python art-source/batch-167-process.py
from pathlib import Path
from PIL import Image
import json
r=Path(__file__).resolve().parents[1]
pal=[tuple(bytes.fromhex(x)) for x in (r/'assets/palette/wallrot.hex').read_text().split()]
raw=Image.open(r/'art-source/prp_generator/raw-v1.png').convert('RGBA')
mask=raw.getchannel('A').point(lambda a:255 if a>=128 else 0);box=mask.getbbox();assert box
crop=raw.crop(box);scale=min(60/crop.width,62/crop.height)
w,h=round(crop.width*scale),round(crop.height*scale);at=((64-w)//2,64-h)
small=crop.resize((w,h),Image.Resampling.NEAREST);im=Image.new('RGBA',(64,64),(0,0,0,0))
def near(rgb):return min(range(35),key=lambda k:sum((a-b)**2 for a,b in zip(rgb,pal[k])))
small.putdata([(*pal[near(p[:3])],255) if p[3]>=128 else (0,0,0,0) for p in small.getdata()]);im.paste(small,at)
base=[x for x in range(64) if im.getpixel((x,63))[3]==255]
anchor_shift=0
at=(at[0]+anchor_shift,at[1]);assert at[0]>=1 and at[0]+w<=63
im=Image.new('RGBA',(64,64),(0,0,0,0));im.paste(small,at)
im.save(r/'assets/sprites/props/prp_generator.png')
report={'id':'prp_generator','raw':'art-source/prp_generator/raw-v1.png','rawCanvas':list(raw.size),'sourceBox':list(box),'nativeCanvas':[64,64],'destination':[at[0],at[1],w,h],'pipeline':'preserve generated alpha; alpha128 cutoff; tight crop; NN fit; exact non-emissive palette0-34 without dithering; complete silhouette centred and bottom anchored','anchorShiftX':anchor_shift,'nativeFullbrightPixels':0,'bottomAnchored':any(im.getpixel((x,63))[3]==255 for x in range(64))}
assert report['bottomAnchored']
(r/'art-source/batch-167-processing.json').write_text(json.dumps(report,indent=2)+'\n')
out=r.parent.parent/'outputs/wallrot-art-batch-167/previews'
im.resize((256,256),Image.Resampling.NEAREST).save(out/'generator-native-enlarged.png')
print(json.dumps(report))
